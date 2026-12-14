// Play every game to the end in a hidden real browser (Edge/Chrome, no installs), through a local
// game server and a local copy of the site. For each game: did it start and finish, does the shared
// results panel show a score line for every player, any page errors, and (for Bangla) any English
// left on screen. Prints a short report; exits 1 on any problem.
// Usage: node tools/check.mjs [--look bangla|desi|classic] [--game id[,id]] [--players 3] [--show]
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, execSync } from 'node:child_process';
import { ROOT, devServer } from './devserver.mjs';

const args = process.argv.slice(2), opt = (f, d) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : d; };
const LOOK = opt('--look', 'bangla') === 'classic' ? '' : opt('--look', 'bangla');
const PLAYERS = +opt('--players', 3);
const ALL = ['tidemark', 'fogbound', 'emberdeep', 'kitefall', 'nightfeast', 'glasshouse', 'ironvale', 'steamreach', 'loomhall', 'footlight'];
const GAMES = opt('--game', '') ? opt('--game').split(',') : ALL;
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ---- a tiny static server for web/
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.xml': 'application/xml', '.txt': 'text/plain' };
function serveWeb() {
  const web = path.join(ROOT, 'web');
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let f = path.join(web, p);
    if (!f.startsWith(web)) { res.writeHead(403).end(); return; }
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!fs.existsSync(f)) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r(srv)));
}

// ---- a hidden browser, driven over the DevTools protocol
function findBrowser() {
  const c = [process.env.CHROME, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    '/usr/bin/google-chrome', '/usr/bin/chromium-browser', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'];
  return c.find(p => p && fs.existsSync(p));
}
async function browser() {
  const exe = findBrowser(); if (!exe) throw new Error('No Edge or Chrome found (set CHROME=path).');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'osg-check-'));
  const show = args.includes('--show');
  const child = spawn(exe, [...(show ? [] : ['--headless=new']), '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--window-size=1100,900', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  let err = ''; child.stderr.on('data', d => { err += d; });
  const kill = () => { try { if (process.platform === 'win32') execSync(`taskkill /pid ${child.pid} /T /F`, { stdio: 'ignore' }); else child.kill('SIGKILL'); } catch {} };
  // the browser writes its debugging port to DevToolsActivePort in the profile folder
  let wsUrl = null; const t0 = Date.now();
  while (!wsUrl && Date.now() - t0 < 30000) {
    const m = err.match(/DevTools listening on (ws:\/\/\S+)/); if (m) wsUrl = m[1];
    const f = path.join(dir, 'DevToolsActivePort');
    if (!wsUrl && fs.existsSync(f)) { const [p, w] = fs.readFileSync(f, 'utf8').split(/\r?\n/); if (p && w) wsUrl = `ws://127.0.0.1:${p}${w}`; }
    if (!wsUrl) await sleep(300);
  }
  if (!wsUrl) { kill(); throw new Error('Browser did not start: ' + err.slice(-500)); }
  const ws = new WebSocket(wsUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0; const waiting = new Map(), events = [];
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); } else if (m.method) events.push(m); };
  const send = (method, params = {}, sessionId) => new Promise(r => { const i = ++id; waiting.set(i, r); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });
  const { result: { targetId } } = await send('Target.createTarget', { url: 'about:blank' });
  const { result: { sessionId } } = await send('Target.attachToTarget', { targetId, flatten: true });
  await send('Runtime.enable', {}, sessionId);
  const evaluate = async (expression, timeout = 600000) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, timeout }, sessionId);
    if (r.result && r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text);
    return r.result && r.result.result ? r.result.result.value : undefined;
  };
  const navigate = async url => { await send('Page.navigate', { url }, sessionId); await sleep(2500); };
  const pageErrors = () => events.splice(0).filter(e => e.method === 'Runtime.exceptionThrown' || (e.method === 'Runtime.consoleAPICalled' && e.params.type === 'error'))
    .map(e => e.method === 'Runtime.exceptionThrown' ? (e.params.exceptionDetails.exception?.description || e.params.exceptionDetails.text) : e.params.args.map(a => a.value || a.description).join(' '))
    .filter(t => !/ERR_CONNECTION_REFUSED|favicon|ServiceWorker|api\/hit/.test(t));
  // ask the browser to quit (Edge hands off to another process, so killing the first one isn't enough), then make sure
  const close = async () => {
    try { send('Browser.close'); } catch {}
    await sleep(1500); try { ws.close(); } catch {} kill();
    if (process.platform === 'win32') try { execSync(`powershell -NoProfile -Command "Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -match '${path.basename(dir)}' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }"`, { stdio: 'ignore' }); } catch {}
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch {}
  };
  return { evaluate, navigate, pageErrors, close };
}

// ---- what runs in the page: start a bots game, play the suggested move until the end, report
const DRIVER = (id, bots) => `(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms)), out = { english: [] };
  const scan = () => {
    const keep = new Set(), names = new Set([...document.querySelectorAll('[class$="-pln"], .pf-podium .nm')].map(e => e.firstChild && e.firstChild.textContent.trim()));
    const ok = s => /[A-Za-z]{3,}/.test(s.replace(/Open Seat Games|Tester|Bolt|Gizmo|Sprocket|Widget|Cog|Rivet|\\bEN\\b|QR|WhatsApp|\\b[A-Z]{4}\\b|\\b[IVX]+\\b|\\([^)]*\\)/g, ''));
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { const p = n.parentElement; if (!p || p.closest('script,style,noscript,footer,[hidden],small,.pf-lookpop,.pf-lookmenu')) continue;
      const t = n.textContent.trim(); if (t && ok(t) && !names.has(t) && p.getClientRects().length) keep.add(t.slice(0, 90)); }
    document.querySelectorAll('[aria-label],[title],[placeholder]').forEach(e => { if (e.closest('footer,[hidden],.pf-lookpop,.pf-lookmenu')) return;
      for (const a of ['aria-label', 'title', 'placeholder']) { const v = e.getAttribute(a); if (v && ok(v)) keep.add('@' + a + ': ' + v.slice(0, 70)); } });
    keep.forEach(x => { if (!out.english.includes(x)) out.english.push(x); });
  };
  location.hash = ''; await sleep(800);
  const q = document.querySelector('[data-quick="${id}"]'); if (!q) return { error: 'no Play vs bots button' };
  q.click(); await sleep(400);
  const ask = document.getElementById('pf-ask'); if (!ask) return { error: 'bot picker did not open' };
  const chip = ask.querySelector('[data-bots="${bots}"]'); if (chip) chip.click();
  ask.querySelector('.pf-btn.primary').click();
  const t0 = Date.now(); let moves = 0, started = false;
  while (Date.now() - t0 < 240000) {
    const rs = document.getElementById('pf-results');
    if (rs && !rs.hidden) { await sleep(600); scan();
      out.head = rs.querySelector('h2') && rs.querySelector('h2').textContent;
      out.note = (rs.querySelector('.pf-res-note') || {}).textContent || '';
      out.rows = [...rs.querySelectorAll('.pf-podium li')].map(li => ({ name: li.querySelector('.nm').firstChild.textContent.trim(), detail: (li.querySelector('.dt') || {}).textContent || '', score: li.querySelector('b').textContent }));
      out.moves = moves; out.secs = Math.round((Date.now() - t0) / 1000); out.code = location.hash; return out; }
    if (!started && document.querySelector('[data-r]')) { started = true; scan(); }
    const b = document.querySelector('button[data-hint="0"]'); if (b) { b.click(); moves++; if (moves % 4 === 1) scan(); }
    await sleep(250);
  }
  out.error = started ? 'did not finish in 4 minutes' : 'game did not start'; out.moves = moves; return out;
})()`;

const srv = await serveWeb(), port = srv.address().port, site = `http://localhost:${port}/`;
const server = await devServer();
let b = null, problems = 0;
try {
  b = await browser();
  await b.navigate(site);
  await b.evaluate(`(() => { const s = (k, v) => localStorage.setItem(k, v);
    s('osg.look', ${JSON.stringify(LOOK)}); s('osg.lookSeen', '1'); s('osg.lookHint', '1'); s('osg-tour-done', '1'); s('osg-name', 'Tester'); s('osg-hints', '1'); if (${args.includes('--english-text')}) s('osg.lookText', 'en');
    ${JSON.stringify(ALL)}.forEach(g => s('osg-howto-' + g, '1')); })()`);
  await b.navigate(site); b.pageErrors();
  console.log(`Checking ${GAMES.length} game(s), look: ${LOOK || 'classic'}, ${PLAYERS} players\n`);
  for (const id of GAMES) {
    const r = await b.evaluate(DRIVER(id, PLAYERS - 1));
    const errs = b.pageErrors(), eng = LOOK === 'bangla' ? (r.english || []) : [];
    const bad = [];
    if (r.error) bad.push(r.error);
    if (!r.error && (!r.rows || !r.rows.length)) bad.push('no results rows');
    if (r.rows && r.rows.some(x => !x.detail)) bad.push('a results row has no score line');
    if (errs.length) bad.push(`${errs.length} page error(s): ${errs.slice(0, 2).join(' | ').slice(0, 300)}`);
    if (eng.length) bad.push(`English at a Bangla table: ${eng.slice(0, 6).join(' / ')}`);
    problems += bad.length;
    console.log(`${bad.length ? 'FAIL' : 'ok  '}  ${id.padEnd(11)} ${r.secs ?? '-'}s, ${r.moves ?? 0} moves ${r.head ? '· ' + r.head : ''}`);
    if (r.rows) console.log(`        ${r.rows.map(x => `${x.name}: ${x.score}${x.detail ? ' (' + x.detail + ')' : ''}`).join(' · ')}`);
    bad.forEach(x => console.log('        - ' + x));
  }
} finally { if (b) await b.close(); server.stop(); srv.close(); }
console.log(problems ? `\n${problems} problem(s) found` : '\nall games played through cleanly');
process.exit(problems ? 1 : 0);
