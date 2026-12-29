// Makes web/boxes/<id>.webp, the ready pictures of the game boxes, from the drawings in web/covers-live.js.
// Usage: node tools/boxes.mjs [id,id]
import fs from 'node:fs';
import path from 'node:path';
import { browser } from './browser.mjs';
import { liveCover, COVER_IDS } from '../web/covers-live.js';
const out = path.join(import.meta.dirname, '../web/boxes'), ids = process.argv[2] ? process.argv[2].split(',') : COVER_IDS, b = await browser(); let sum = 0;
fs.mkdirSync(out, { recursive: true });
try {
  await b.send('Emulation.setDeviceMetricsOverride', { width: 200, height: 250, deviceScaleFactor: 2, mobile: false });
  for (const id of ids) {
    await b.evaluate(`document.open();document.write(${JSON.stringify(`<!doctype html><body style="margin:0;overflow:hidden"><style>svg{display:block;width:200px;height:250px}</style>${liveCover(id)}`)});document.close();new Promise(r=>setTimeout(r,220))`);
    const d = Buffer.from((await b.send('Page.captureScreenshot', { format: 'webp', quality: 80 })).result.data, 'base64'); sum += d.length; fs.writeFileSync(path.join(out, `${id}.webp`), d);
  }
} finally { await b.close(); }
console.log(`${ids.length} boxes, ${Math.round(sum / 1024)} KB`); process.exit(0);
