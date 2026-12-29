// Makes design/styles/mixed/pixels.js: some covers as small grids of a few colours (pixel art and cross-stitch).
//   node tools/pixelcovers.mjs
import fs from 'node:fs';
import path from 'node:path';
import { browser } from './browser.mjs';
import { cover } from '../web/covers.js';
const JOBS = { tilewick: [64, 80, 14], emberdeep: [64, 80, 14], loomhall: [50, 62, 10], deedham: [64, 80, 14] };
const b = await browser(), out = {};
for (const [id, [w, h, n]] of Object.entries(JOBS)) {
  const svg = cover(id).replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${w * 4}" height="${h * 4}" `);
  const px = JSON.parse(await b.evaluate(`new Promise((ok,no)=>{const i=new Image;i.onerror=()=>no('image');i.onload=()=>{const c=document.createElement('canvas');c.width=${w * 4};c.height=${h * 4};const x=c.getContext('2d');x.drawImage(i,0,0,${w * 4},${h * 4});const d=x.getImageData(0,0,c.width,c.height).data,o=[];
    for(let r=0;r<${h};r++)for(let q=0;q<${w};q++){const m={};for(let y=0;y<4;y++)for(let z=0;z<4;z++){const k=((r*4+y)*c.width+q*4+z)*4,v=[d[k],d[k+1],d[k+2]].map(t=>t>>3).join();m[v]=(m[v]||0)+1}o.push(Object.entries(m).sort((a,b)=>b[1]-a[1])[0][0])}ok(JSON.stringify(o))};i.src='data:image/svg+xml,'+encodeURIComponent(${JSON.stringify(svg)})})`)).map(s => s.split(',').map(v => +v * 8 + 4));
  // the n colours used most that are not close to one already taken; every cell takes the nearest
  const count = {}; px.forEach(c => { count[c] = (count[c] || 0) + 1; });
  const far = (a, c) => Math.hypot(a[0] - c[0], (a[1] - c[1]) * 1.3, a[2] - c[2]), pal = [];
  for (const [k] of Object.entries(count).sort((a, c) => c[1] - a[1])) { const c = k.split(',').map(Number); if (pal.length < n && pal.every(p => far(p, c) > 34)) pal.push(c); }
  const cell = px.map(c => pal.reduce((m, p, i) => (far(p, c) < far(pal[m], c) ? i : m), 0)), d = pal.map(() => '');
  for (let y = 0; y < h; y++) for (let x = 0; x < w;) { let e = x + 1; while (e < w && cell[y * w + e] === cell[y * w + x]) e++; d[cell[y * w + x]] += `M${x} ${y}h${e - x}v1h${x - e}z`; x = e; }
  out[id] = { w, h, c: pal.map((p, i) => ['#' + p.map(v => v.toString(16).padStart(2, '0')).join(''), d[i]]) };
  console.log(id, pal.length, 'colours', d.join('').length, 'bytes');
}
fs.writeFileSync(path.join(import.meta.dirname, '../design/styles/mixed/pixels.js'), `// Made by tools/pixelcovers.mjs: do not edit by hand.\nexport const PIXELS = ${JSON.stringify(out)};\n`);
await b.close(); process.exit(0);
