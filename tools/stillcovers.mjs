// Makes design/styles/<style>/art/*.webp, the ready pictures of a style's covers:  node tools/stillcovers.mjs <built preview folder> <style>
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { browser } from './browser.mjs';
const [, , from, style] = process.argv, out = path.join(import.meta.dirname, '../design/styles', style, 'art');
const { cover, COVER_IDS } = await import(pathToFileURL(path.join(path.resolve(from), 'covers.js')).href);
fs.mkdirSync(out, { recursive: true }); let sum = 0; const b = await browser();
await b.send('Emulation.setDeviceMetricsOverride', { width: 200, height: 250, deviceScaleFactor: 2, mobile: false });
for (const id of COVER_IDS) {
  await b.evaluate(`document.open();document.write(${JSON.stringify(`<!doctype html><body style="margin:0;overflow:hidden"><style>svg{display:block;width:200px;height:250px}</style>${cover(id, '', 'play')}`)});document.close();new Promise(r=>setTimeout(r,220))`);
  const r = await b.send('Page.captureScreenshot', { format: 'webp', quality: 80 }), d = Buffer.from(r.result.data, 'base64'); sum += d.length; fs.writeFileSync(path.join(out, `${id}.webp`), d);
}
console.log(style, COVER_IDS.length, 'pictures', Math.round(sum / 1024), 'KB'); await b.close(); process.exit(0);
