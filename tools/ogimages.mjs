// Share pictures (1200x630) for game pages that don't have one: the game's colours, name, a tagline and its card art.
// Usage: node tools/ogimages.mjs [id,id]   Writes web/<id>/og-<id>.png and points the page at it.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT } from './devserver.mjs';
import { browser } from './browser.mjs';
import { pageOf } from '../web/games/pages.js';

const WEB = path.join(ROOT, 'web'), SITE = 'https://csesayanju.github.io/openseatgames/';
const TAG = { ironvale: 'An industry building game: canals, then railways', dawnchalk: 'A mirror puzzle race: same strokes, your own doorstep', hopnight: 'A party game: pick a stall in secret, dodge the crowd',
  shoalhold: 'An area control game on river islands that drift', masterhall: 'A worker placement game in an old guild town',
  farholm: 'Trade, build and settle a windy island', railspan: 'A train route game across a mountain country', tilewick: 'A tile-laying game: build one map together',
  marchmoor: 'Dice, banners and a windy moor to conquer', deedham: 'Buy, bid and trade your way round town', pollbury: 'A funny small-town election game' };
const { ART } = await import(pathToFileURL(path.join(WEB, 'art.js')).href), { META } = await import(pathToFileURL(path.join(WEB, 'games/meta.js')).href);
const core = fs.readFileSync(path.join(WEB, 'core.js'), 'utf8');
const ids = (process.argv[2] || Object.keys(TAG).join(',')).split(',');
const b = await browser();
try {
  await b.send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
  for (const id of ids) {
    const m = META[id], bg = core.match(new RegExp(`${id}: \\{ meta: META\\.${id}, engine: null, art: '([^']+)'`))[1];
    const html = `<body style="margin:0;width:1200px;height:630px;overflow:hidden;position:relative;background:${bg};color:#fff;font-family:'Segoe UI',system-ui,sans-serif">
      <style>svg{position:absolute;right:0;bottom:0;height:315px;width:auto}h1{position:absolute;left:84px;top:64px;margin:0;font:700 128px/1 Georgia,serif;text-shadow:0 3px 24px rgb(0 0 0/.35)}p{position:absolute;left:84px;margin:0;text-shadow:0 2px 12px rgb(0 0 0/.5)}</style>
      ${ART[id]}<h1>${m.name}</h1><p style="top:214px;font-size:38px">${TAG[id]}</p><p style="top:272px;font-size:29px;opacity:.95">${m.minPlayers}–${m.maxPlayers} players · Play free online · Open Seat Games</p></body>`;
    await b.evaluate(`document.open();document.write(${JSON.stringify('<!doctype html>' + html)});document.close();new Promise(r=>setTimeout(r,250))`);
    const r = await b.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(WEB, pageOf(id), `og-${pageOf(id)}.png`), Buffer.from(r.result.data, 'base64'));
    const f = path.join(WEB, pageOf(id), 'index.html'), url = `${SITE}${pageOf(id)}/og-${pageOf(id)}.png`;
    fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replaceAll(`${SITE}og-image.png`, url).replace(/(<meta property="og:image:alt" content=")[^"]*/, `$1${m.name}: ${TAG[id]}`));
    console.log(id);
  }
} finally { await b.close(); }
process.exit(0);
