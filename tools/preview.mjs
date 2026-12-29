// Builds a preview copy of web/ for trying a design at its own address:  node tools/preview.mjs <empty folder>
// The copy is hidden from search engines, counts no visits, has no admin pages, and says what it is in a corner.
// It talks to the same game server as the live site, so its tables are real ones.
import fs from 'node:fs';
import path from 'node:path';
const WEB = path.join(import.meta.dirname, '..', 'web'), OUT = process.argv[2], LIVE = 'https://csesayanju.github.io/openseatgames/';
if (!OUT) { console.log('Usage: node tools/preview.mjs <folder>'); process.exit(1); }
const skip = /^(admin|sitemap\.xml|robots\.txt|google[a-z0-9]+\.html)$/;
for (const f of fs.readdirSync(WEB)) if (!skip.test(f)) fs.cpSync(path.join(WEB, f), path.join(OUT, f), { recursive: true });
const TAG = `<a href="${LIVE}" style="position:fixed;left:10px;bottom:10px;z-index:35;padding:6px 12px;border-radius:999px;background:#111;color:#fff;font:600 12px/1.3 system-ui,sans-serif;text-decoration:none;opacity:.88" id="osg-preview">Design preview · go to the live site</a><style>:root:has(.pf-ingame) #osg-preview,.pf-tv #osg-preview{display:none}</style>`;
let n = 0;
(function walk(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) { walk(p); continue; }
    if (!f.name.endsWith('.html')) continue;
    let h = fs.readFileSync(p, 'utf8').replace(/<meta name="robots"[^>]*>\s*/g, '');
    h = h.replace(/<head>/, '<head>\n<meta name="robots" content="noindex, nofollow">').replace(/<\/body>/, TAG + '\n</body>');
    fs.writeFileSync(p, h); n++;
  }
})(OUT);
// its own version stamp, so a newer preview is never mixed with an older one in a browser's cache
const V = Date.now().toString(36);
for (const f of fs.readdirSync(OUT, { recursive: true })) if (/\.(js|html|css)$/.test(f)) { const p = path.join(OUT, f), t = fs.readFileSync(p, 'utf8'), u = t.replace(/\?v=[a-z0-9]{6,12}\b/g, '?v=' + V); if (u !== t) fs.writeFileSync(p, u); }
const cfg = path.join(OUT, 'config.js'), c = fs.readFileSync(cfg, 'utf8');
if (!/OSG_CONFIG = \{ /.test(c)) throw new Error('config.js looks different');
fs.writeFileSync(cfg, c.replace('OSG_CONFIG = { ', 'OSG_CONFIG = { preview: true, '));
const mf = path.join(OUT, 'manifest.webmanifest'), m = JSON.parse(fs.readFileSync(mf, 'utf8'));
m.name = 'Open Seat Games (preview)'; m.short_name = 'OSG preview'; fs.writeFileSync(mf, JSON.stringify(m, null, 2));
{ const p = path.join(OUT, '404.html'); fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replaceAll('"/openseatgames/', '"/openseatgames-preview/')); }
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
fs.writeFileSync(path.join(OUT, 'README.md'), `A design preview of Open Seat Games. The live site is ${LIVE}\n`);
console.log(`preview built: ${n} pages, v=${V}, in ${OUT}`);
