// Builds a preview copy of web/ for trying a design at its own address:  node tools/preview.mjs <empty folder> [style]
// A style is a folder in design/styles: its .js files go over the copy's own (covers.js: other art) and its style.css goes
// at the end of platform.css. The drawings it replaces stay importable as covers-base.js. web/ itself never changes.
// The copy is hidden from search engines, counts no visits, has no admin pages, and says what it is in a corner.
// It talks to the same game server as the live site, so its tables are real ones.
import fs from 'node:fs';
import path from 'node:path';
const WEB = path.join(import.meta.dirname, '..', 'web'), OUT = process.argv[2], LIVE = 'https://csesayanju.github.io/openseatgames/';
const STYLE = process.argv[3] || '', STYLES = path.join(import.meta.dirname, '..', 'design', 'styles'), HOME = 'https://csesayanju.github.io/openseatgames-preview/';
if (!OUT || (STYLE && !fs.existsSync(path.join(STYLES, STYLE)))) { console.log('Usage: node tools/preview.mjs <folder> [' + fs.readdirSync(STYLES).filter(s => s !== 'shared').join('|') + ']'); process.exit(1); }
const skip = /^(admin|sitemap\.xml|robots\.txt|google[a-z0-9]+\.html)$/;
for (const f of fs.readdirSync(WEB)) if (!skip.test(f)) fs.cpSync(path.join(WEB, f), path.join(OUT, f), { recursive: true });
if (STYLE) {
  const base = fs.readFileSync(path.join(WEB, 'covers.js'), 'utf8');
  fs.writeFileSync(path.join(OUT, 'covers-base.js'), base + '\nexport { P, L, C, E, R, G, T, rep, sky, stars, house, pawn, COVERS, FRAME };\n');
  fs.copyFileSync(path.join(STYLES, 'shared', 'still.js'), path.join(OUT, 'still.js'));
  if (fs.existsSync(path.join(STYLES, STYLE, 'art'))) fs.cpSync(path.join(STYLES, STYLE, 'art'), path.join(OUT, 'art'), { recursive: true });
  for (const f of fs.readdirSync(path.join(STYLES, STYLE))) if (f.endsWith('.js')) fs.copyFileSync(path.join(STYLES, STYLE, f), path.join(OUT, f));
  fs.appendFileSync(path.join(OUT, 'platform.css'), '\n' + fs.readFileSync(path.join(STYLES, STYLE, 'style.css'), 'utf8'));
}
// the corner tag: which design this is, and the way to the others
const ALL = [['', 'Poster'], ['mixed', 'Mixed art'], ['anime', 'Anime'], ['paper', 'Paper']];
const TAG = `<nav id="osg-preview" aria-label="Design previews">${ALL.map(([id, name]) => `<a href="${HOME}${id ? id + '/' : ''}"${id === STYLE ? ' aria-current="page"' : ''}>${name}</a>`).join('')}<a href="${LIVE}">Live site</a></nav><style>#osg-preview{position:fixed;left:8px;bottom:8px;z-index:35;display:flex;padding:3px;border-radius:999px;background:#111;font:600 12px/1.3 system-ui,sans-serif;opacity:.94}#osg-preview a{color:#fff;text-decoration:none;padding:7px 10px;border-radius:999px;white-space:nowrap}#osg-preview a[aria-current]{background:#fff;color:#111}:root:has(.pf-ingame) #osg-preview,.pf-tv #osg-preview{display:none}</style>`;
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
{ const p = path.join(OUT, '404.html'); fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replaceAll('"/openseatgames/', `"/openseatgames-preview/${STYLE ? STYLE + '/' : ''}`)); }
// its own offline cache: all these sites share one address, and must not clear each other's or the live site's
{ const p = path.join(OUT, 'sw.js'), t = fs.readFileSync(p, 'utf8'), name = `prv-${STYLE || 'poster'}`; if (!t.includes("'osg-2'") || !t.includes("startsWith('osg-')")) throw new Error('sw.js looks different'); fs.writeFileSync(p, t.replace("'osg-2'", `'${name}'`).replace("startsWith('osg-')", `startsWith('${name}')`)); }
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
fs.writeFileSync(path.join(OUT, 'README.md'), `A design preview of Open Seat Games. The live site is ${LIVE}\n`);
console.log(`preview built${STYLE ? ' (' + STYLE + ')' : ''}: ${n} pages, v=${V}, in ${OUT}`);
