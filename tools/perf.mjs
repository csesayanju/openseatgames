// How fast the site is on a mid-range phone with a slow connection (Lighthouse's "slow 4G" and a 4x slower processor),
// through a local game server and a local copy of the site. Prints one line per measurement.
// Usage: node tools/perf.mjs [--game id[,id]] [--look desi|bangla] [--fast]   (--fast: no slowing down)
//   home: first paint, largest paint, page usable (the home page is drawn by the scripts), layout shift, main-thread
//   blocking (time over 50 ms in long tasks), download size and number of files
//   game: from tapping Play in the bots dialog to the board on screen, and the longest single redraw while playing
import { devServer } from './devserver.mjs';
import { serveWeb, browser } from './browser.mjs';

const args = process.argv.slice(2), opt = (f, d) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : d; };
const GAMES = opt('--game', 'hopnight').split(',').filter(x => x !== 'none'), LOOK = opt('--look', ''), SLOW = !args.includes('--fast');
const srv = await devServer(), web = await serveWeb({ gzip: true, cache: true }), SITE = `http://localhost:${web.address().port}/`;
const PROBE = `(() => { const P = window.__perf = { lcp: 0, cls: 0, tbt: 0, long: [] };
  const on = (type, f) => { try { new PerformanceObserver(l => l.getEntries().forEach(f)).observe({ type, buffered: true }); } catch {} };
  on('largest-contentful-paint', e => { P.lcp = e.startTime; }); on('layout-shift', e => { if (!e.hadRecentInput) P.cls += e.value; });
  on('longtask', e => { P.tbt += Math.max(0, e.duration - 50); P.long.push([Math.round(e.startTime), Math.round(e.duration)]); });
  try { localStorage.setItem('osg.look', '${LOOK}'); localStorage.setItem('osg-tour-done', '1'); localStorage.setItem('osg-name', 'Tester'); localStorage.setItem('osg-hints', '1'); localStorage.setItem('osg.lookHint', '1');
    ${JSON.stringify(GAMES)}.forEach(g => localStorage.setItem('osg-howto-' + g, '1')); } catch {} })()`;
const ms = x => `${Math.round(x)} ms`, kb = x => `${Math.round(x / 1024)} KB`;
async function open() {
  const b = await browser(); await b.init(PROBE);
  await b.send('Network.enable'); await b.send('Emulation.setDeviceMetricsOverride', { width: 360, height: 760, deviceScaleFactor: 2, mobile: true });
  if (SLOW) { await b.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 }); await b.send('Emulation.setCPUThrottlingRate', { rate: 4 }); }
  return b;
}
const size = b => { const ids = new Map(); for (const e of b.events) { if (e.method === 'Network.responseReceived') ids.set(e.params.requestId, { url: e.params.response.url }); if (e.method === 'Network.loadingFinished' && ids.has(e.params.requestId)) ids.get(e.params.requestId).n = e.params.encodedDataLength; }
  const mine = [...ids.values()].filter(x => x.url.startsWith(SITE)); return { files: mine.length, bytes: mine.reduce((a, x) => a + (x.n || 0), 0) }; };
try {
  await Promise.all([(async () => {
    const b = await open();
    try {
      await b.send('Page.navigate', { url: SITE });
      const usable = await b.evaluate(`new Promise(r => { const go = () => (document.querySelector('[data-act="quickstart"]') ? r(performance.now()) : setTimeout(go, 20)); go(); })`);
      await b.evaluate('new Promise(r => setTimeout(r, 3500))');
      const p = await b.evaluate(`({ ...window.__perf, fcp: (performance.getEntriesByName('first-contentful-paint')[0] || {}).startTime, dom: document.querySelectorAll('*').length })`), s = size(b);
      console.log(`home        first paint ${ms(p.fcp)} · largest ${ms(p.lcp)} · usable ${ms(usable)} · shift ${p.cls.toFixed(3)} · blocking ${ms(p.tbt)} · ${s.files} files, ${kb(s.bytes)} · ${p.dom} elements`);
    } finally { await b.close(); }
  })(), ...GAMES.map(async id => {
    const b = await open();
    try {
      await b.send('Page.navigate', { url: `${SITE}?bots=${id}` });
      const r = await b.evaluate(`(async () => { const w = t => new Promise(r => setTimeout(r, t)); let q; while (!(q = document.querySelector('#pf-ask .pf-btn.primary'))) await w(30);
        await w(2500); const t0 = performance.now(); q.click();
        while (!(document.querySelector('#pf-game') && document.querySelector('#pf-game').innerText.length > 60)) await w(20);
        const board = performance.now() - t0; await w(1500); const P = window.__perf; P.long = []; P.cls = 0; const from = performance.now(); let n = 0, last = null, at = 0;
        while (performance.now() - from < 15000) { const rs = document.querySelector('#pf-results'); if (rs && !rs.hidden) break;
          const g = document.querySelector('#pf-reveal button'); if (g) g.click();
          const h = document.querySelector('[data-hint="0"]:not([disabled])'); if (h && (h !== last || performance.now() - at > 2500)) { last = h; at = performance.now(); h.click(); n++; }
          await w(350); }
        const d = P.long.map(x => x[1]).sort((a, b) => b - a);
        return { board, n, max: d[0] || 0, mid: d[Math.floor(d.length / 2)] || 0, count: d.length, cls: P.cls, dom: document.querySelectorAll('#pf-game *').length }; })()`), s = size(b);
      console.log(`${id.padEnd(11)} tap Play to board ${ms(r.board)} · ${r.n} moves: ${r.count} slow redraws, typical ${ms(r.mid)}, worst ${ms(r.max)} · shift ${r.cls.toFixed(3)} · ${s.files} files, ${kb(s.bytes)} · ${r.dom} elements`);
    } finally { await b.close(); }
  })]);
} finally { web.close(); srv.stop(); }
process.exit(0);
