// Share pictures (1200x630): each game's paper box standing beside its name, and the home page's fan of five boxes.
// Usage: node tools/ogimages.mjs [id,id]   Writes web/<page>/og-<page>.jpg and web/og-image.jpg; the pages already point at them.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './devserver.mjs';
import { browser } from './browser.mjs';
import { pageOf } from '../web/games/pages.js';
import { META } from '../web/games/meta.js';
import { liveCover, SHEET } from '../web/covers-live.js';
const WEB = path.join(ROOT, 'web');
const TAG = { ironvale: 'An industry building game: canals, then railways', dawnchalk: 'A mirror puzzle race: same strokes, your own doorstep', hopnight: 'A party game: pick a stall in secret, dodge the crowd',
  shoalhold: 'An area control game on river islands that drift', masterhall: 'A worker placement game in an old guild town',
  farholm: 'Trade, build and settle a windy island', railspan: 'A train route game across a mountain country', tilewick: 'A tile-laying game: build one map together',
  marchmoor: 'Dice, banners and a windy moor to conquer', deedham: 'Buy, bid and trade your way round town', pollbury: 'A funny small-town election game',
  glasshouse: 'Gather light and rain, grow plants, win over naturalists', tidemark: 'A market trading game: buy low, sell high at the pier', fogbound: 'One hidden smuggler against the whole harbour patrol', emberdeep: 'A push-your-luck mining game', kitefall: 'A trick-taking card game at a kite festival',
  steamreach: 'Lay track, haul goods, earn on every ride', nightfeast: 'A quick food-market card game', loomhall: 'Draft threads and weave your own cloth', footlight: 'Lead a touring theatre company', floodward: 'Hold the river together: a co-op game of lamps and secrets', glimpse: 'Bid on locked trunks. You saw only one corner' };
const FONT = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,800&family=Fraunces:opsz,wght@9..144,700&display=swap">`;
const GRAIN = `<svg style="position:absolute;inset:0;width:100%;height:100%"><filter id="gr"><feTurbulence type="fractalNoise" baseFrequency=".5 .7" numOctaves="3"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .5 0 0 0 -.2"/></filter><rect width="1200" height="630" filter="url(#gr)" opacity=".6"/></svg>`;
const CSS = `body{margin:0;width:1200px;height:630px;overflow:hidden;position:relative;color:#FFF8E8;font-family:'Segoe UI',system-ui,sans-serif}.box{position:absolute;overflow:hidden;border-radius:8px;box-shadow:0 2px 0 rgb(255 255 255/.25),0 34px 60px rgb(0 0 0/.55)}.box>svg{display:block;width:100%;height:100%}.box b{position:absolute;left:8%;top:5.500%;font-family:Fraunces,Georgia,serif}h1{position:absolute;margin:0;text-shadow:0 -2px 0 rgb(0 0 0/.4)}p{position:absolute;margin:0}`;
const box = (id, x, y, w, r) => `<div class="box" style="left:${x}px;top:${y}px;width:${w}px;height:${w * 1.25}px;transform:rotate(${r}deg)">${liveCover(id)}<b style="font-size:${w * .125}px">${META[id].name}</b></div>`;
const ids = process.argv[2] ? process.argv[2].split(',') : [...Object.keys(TAG), 'home'], b = await browser(), none = Object.keys(META).filter(id => !TAG[id]); let most = 0;
if (none.length) throw new Error(`no tagline for ${none}`);
const shot = async (html, file) => {
  await b.evaluate(`document.open();document.write(${JSON.stringify(`<!doctype html>${FONT}<style>${CSS}</style>${html}`)});document.close();document.fonts.ready.then(()=>new Promise(r=>setTimeout(r,450)))`);
  const d = Buffer.from((await b.send('Page.captureScreenshot', { format: 'jpeg', quality: 82 })).result.data, 'base64'); most = Math.max(most, d.length); fs.writeFileSync(path.join(WEB, file), d);
};
try {
  await b.send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
  for (const id of ids) {
    if (id === 'home') { await shot(`<body style="background:#1F5A4E">${GRAIN}<h1 style="left:70px;top:150px;font:800 84px/1.02 'Bricolage Grotesque',sans-serif;letter-spacing:-.02em;width:560px">Free online board games with friends</h1><p style="left:72px;top:440px;font-size:32px">Open Seat Games · no sign-up</p>${box('shoalhold', 610, 170, 230, -13)}${box('footlight', 930, 170, 230, 13)}${box('nightfeast', 680, 140, 260, -6)}${box('fogbound', 850, 140, 260, 7)}${box('glimpse', 748, 105, 300, 0)}`, 'og-image.jpg'); continue; }
    const m = META[id], n = pageOf(id);
    await shot(`<body style="background:${SHEET[id]}">${GRAIN}<h1 style="left:76px;top:150px;font:700 ${m.name.length > 9 ? 112 : 128}px/1 Fraunces,Georgia,serif">${m.name}</h1><p style="left:80px;top:306px;font-size:40px;line-height:1.25;width:590px">${TAG[id]}</p><p style="left:80px;top:470px;font-size:29px;opacity:.9">${m.minPlayers}–${m.maxPlayers} players · Play free online</p><p style="left:80px;top:514px;font-size:29px;opacity:.9">Open Seat Games</p>${box(id, 740, 62, 400, 4)}`, `${n}/og-${n}.jpg`);
  }
} finally { await b.close(); }
console.log(`${ids.length} pictures, the largest ${Math.round(most / 1024)} KB`); process.exit(0);
