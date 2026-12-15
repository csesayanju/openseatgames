// Stamp every local script and stylesheet link in web/ with ?v=<version>, so a deploy makes every
// browser (Chrome, Edge, Safari, Firefox) fetch the new files together instead of mixing new
// scripts with old cached styles. Run before publishing:  node tools/stamp.mjs
import fs from 'node:fs';
import path from 'node:path';
import { writeMeta } from './meta.mjs';
import { writeLangPages } from './langpages.mjs';

await writeMeta(); // the home page's game list, refreshed from the engines
await writeLangPages(); // the Bengali and Hindi game pages, rebuilt from tools/langpages.mjs

const root = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..', 'web');
const version = process.argv[2] || Date.now().toString(36);
// A quoted relative path ending in .js or .css (template placeholders allowed), with any old stamp.
const REF = /(['"`])((?:\.{1,2}\/)*(?:[\w${}.-]+\/)*[\w${}.-]+\.(?:js|css))(?:\?v=\w+)?\1/g;

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : /\.(js|html)$/.test(e.name) ? [p] : [];
  });
}

let files = 0, refs = 0;
for (const f of walk(root)) {
  const src = fs.readFileSync(f, 'utf8');
  const out = src.replace(REF, (m, q, p) => (refs++, `${q}${p}?v=${version}${q}`));
  if (out !== src) { fs.writeFileSync(f, out); files++; }
}
console.log(`stamped ${refs} links in ${files} files with v=${version}`);
