// Takes a picture of every game's board partway through a real game with bots, for the sheet a game box opens.
// Usage: node tools/boards.mjs [id,id|all] [look,look: classic,desi,bangla]   Needs the game server on :8787 (cd server; npx wrangler dev).
// Writes web/boards/<id>.webp, <id>-desi.webp and <id>-bangla.webp, and their shapes into BOARD_SHAPE in web/home.js.
import fs from 'node:fs';
import path from 'node:path';
import { serveWeb, browser } from './browser.mjs';
/** What to photograph ([data-r] parts or .classes, joined), how many of our own moves to play first, what else to wait for, and the page width. */
const SHOTS = {
  deedham: ['town', 9], pollbury: ['map', 8], farholm: ['map', 9], railspan: ['map', 14], tilewick: ['map', 9], marchmoor: ['map', 9], glasshouse: ['market', 5], tidemark: ['prices news riverlabel river', 5], fogbound: ['map', 4], emberdeep: ['tunnellabel tunnel act cave', 1, `document.querySelectorAll('.ed-tunnel>*').length>4`], kitefall: ['gust trick handlabel hand', 3],
  ironvale: ['map', 9], steamreach: ['map', 9], nightfeast: ['marketlabel market markethint cravings', 4], loomhall: ['mypane', 9], footlight: ['.fl-map', 6, 'true', 1600], dawnchalk: ['strokepane mypane', 6], floodward: ['.fw-map', 4], glimpse: ['stage glimpses', 2], hopnight: ['.hn-map', 3], shoalhold: ['river', 7], masterhall: ['.mh-map', 8, 'true', 1600],
};
const ids = !process.argv[2] || process.argv[2] === 'all' ? Object.keys(SHOTS) : process.argv[2].split(','), looks = (process.argv[3] || 'classic,desi,bangla').split(','), WEB = path.join(import.meta.dirname, '../web');
const web = await serveWeb(), SITE = `http://localhost:${web.address().port}/`, nap = ms => new Promise(r => setTimeout(r, ms)), jobs = ids.flatMap(id => looks.map(look => [id, look])), bad = [];
fs.mkdirSync(path.join(WEB, 'boards'), { recursive: true });
async function shoot(id, look) {
  const b = await browser(), ev = x => b.evaluate(x), until = async (x, ms = 15000) => { for (const t = Date.now(); Date.now() - t < ms; await nap(100)) if (await ev(x).catch(() => 0)) return true; return false; };
  try {
    await b.init(`try{localStorage.setItem('osg-tour-done','1');localStorage.setItem('osg.lookHint','1');localStorage.setItem('osg-name','Asha');localStorage.setItem('osg-hints','1');localStorage.setItem('osg.look','${look === 'classic' ? '' : look}');localStorage.setItem('osg-howto-${id}','1')}catch{}`);
    await b.send('Emulation.setDeviceMetricsOverride', { width: 1180, height: 1000, deviceScaleFactor: 1, mobile: false });
    await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }, { name: 'prefers-reduced-motion', value: 'reduce' }] });
    await b.send('Page.navigate', { url: `${SITE}?bots=${id}` });
    if (!await until(`!!document.querySelector('#pf-ask .pf-btn.primary')`)) throw new Error('no question');
    await ev(`document.querySelector('#pf-ask .pf-btn.primary').click()`);
    const [parts, moves, more = 'true', wide = 1180] = SHOTS[id]; let n = 0;
    for (const t = Date.now(); (n < moves || !await ev(more)) && Date.now() - t < 45000; await nap(150)) n += await ev(`(()=>{const g=document.querySelector('#pf-reveal button');if(g)g.click();const h=document.querySelector('[data-hint="0"]:not([disabled])');if(h){h.click();return 1}return 0})()`);
    // our own turn again (nothing half done), pop-ups closed, passing messages gone
    await until(`(document.querySelector('#pf-reveal button')?.click(),!!document.querySelector('[data-hint="0"]:not([disabled])'))`, 9000);
    await b.send('Emulation.setDeviceMetricsOverride', { width: wide, height: 2600, deviceScaleFactor: 1, mobile: false }); // tall, so that nothing sticks over the board
    await ev(`document.head.insertAdjacentHTML('beforeend','<style>.pf-top,.mm-act,#pf-game~*,.pf-toast,.pf-fly,.pf-cheer,#osg-preview{visibility:hidden!important}</style>');document.activeElement?.blur()`); await nap(1900); await ev(`document.querySelector('#pf-reveal button')?.click()`); await nap(300);
    const r = JSON.parse(await ev(`(()=>{const q=${JSON.stringify(parts.split(' '))}.map(k=>document.querySelector('#pf-game '+(k[0]==='.'?k:'[data-r='+k+']'))).filter(x=>x&&x.getBoundingClientRect().height>4).map(x=>x.getBoundingClientRect());if(!q.length)return 'null';const l=Math.min(...q.map(x=>x.left)),t=Math.min(...q.map(x=>x.top)),R=Math.max(...q.map(x=>x.right)),B=Math.max(...q.map(x=>x.bottom));return JSON.stringify({x:l-6,y:t+scrollY-6,width:R-l+12,height:B-t+12})})()`));
    if (!r) throw new Error('no board on the page');
    const s = await b.send('Page.captureScreenshot', { format: 'webp', quality: 74, captureBeyondViewport: r.y + r.height > 2600, clip: { ...r, scale: Math.min(1, 800 / r.width) } }), d = Buffer.from(s.result.data, 'base64');
    fs.writeFileSync(path.join(WEB, 'boards', `${id}${look === 'classic' ? '' : '-' + look}.webp`), d);
    console.log(id, look, `${n} moves, ${Math.round(r.width)} x ${Math.round(r.height)}, ${Math.round(d.length / 1024)} KB`);
  } catch (e) { bad.push(`${id} ${look}: ${e.message}`); } finally { await b.close(); }
}
await Promise.all([1, 2, 3, 4].map(async () => { for (let j; (j = jobs.shift());) await shoot(...j); }));
const shape = f => { const d = fs.readFileSync(path.join(WEB, 'boards', f)), x = d.toString('latin1', 12, 16) === 'VP8X'; return x ? (d.readUIntLE(24, 3) + 1) / (d.readUIntLE(27, 3) + 1) : (d.readUInt16LE(26) & 16383) / (d.readUInt16LE(28) & 16383); };
const all = Object.keys(SHOTS).filter(id => ['', '-desi', '-bangla'].every(s => fs.existsSync(path.join(WEB, 'boards', `${id}${s}.webp`)))), home = path.join(WEB, 'home.js');
fs.writeFileSync(home, fs.readFileSync(home, 'utf8').replace(/const BOARD_SHAPE = \{.*\};/, () => `const BOARD_SHAPE = { ${all.map(id => `${id}: [${['', '-desi', '-bangla'].map(s => +shape(`${id}${s}.webp`).toFixed(2))}]`).join(', ')} };`));
web.close(); if (bad.length) console.log('FAILED\n' + bad.join('\n')); process.exit(bad.length ? 1 : 0);
