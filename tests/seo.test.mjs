// Every public page has what search engines and link previews need: title and description that fit, a canonical
// address, language versions, structured data, a share picture that exists, live links, and a place in the sitemap.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAGE, pageOf } from '../web/games/pages.js';
const WEB = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'web'), SITE = 'https://csesayanju.github.io/openseatgames/';
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(path.join(d, e.name)) : e.name === 'index.html' ? [path.join(d, e.name)] : []));
const chars = s => [...new Intl.Segmenter('bn', { granularity: 'grapheme' }).segment(s.replace(/&amp;/g, '&'))].length;
const sitemap = [...fs.readFileSync(path.join(WEB, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const GAMES = fs.readdirSync(path.join(WEB, 'games'), { withFileTypes: true }).filter(e => e.isDirectory()).map(e => pageOf(e.name));
const local = u => (u.startsWith(SITE) ? path.join(WEB, u.slice(SITE.length).split(/[?#]/)[0], u.endsWith('/') ? 'index.html' : '') : null);
let bad = 0, pages = 0, moved = 0; const titles = new Map(), descs = new Map(), urls = new Set();
for (const f of walk(WEB)) {
  const s = fs.readFileSync(f, 'utf8'), rel = path.relative(WEB, f).replace(/\\/g, '/').replace(/index\.html$/, ''), url = SITE + rel, no = [];
  const get = re => (s.match(re) || [])[1] || '', need = (ok, why) => { if (!ok) no.push(why); };
  if (/name="robots" content="[^"]*noindex/.test(s)) { if (sitemap.includes(url)) { bad++; console.log(`FAIL ${rel}: hidden from search but in the sitemap`); } continue; }
  if (/http-equiv="refresh"/.test(s)) { // a renamed game's old address: sends people on, and is not in the sitemap
    const was = rel.split('/').at(-2), to = url.replace(`/${was}/`, `/${PAGE[was]}/`);
    if (!PAGE[was] || sitemap.includes(url) || !s.includes(`<link rel="canonical" href="${to}">`) || !fs.existsSync(local(to)) || !s.includes(`location.replace('../${PAGE[was]}/' + location.search + location.hash)`)) { bad++; console.log(`FAIL ${rel}: the old address doesn't lead to the new page`); }
    moved++; continue;
  }
  pages++; urls.add(url);
  const title = get(/<title>([^<]*)<\/title>/), desc = get(/<meta name="description" content="([^"]*)"/), plain = rel === 'privacy/';
  need(title && chars(title) <= 62, `title is ${chars(title)} characters (62 at most)`); need(chars(desc) >= 50 && chars(desc) <= 160, `description is ${chars(desc)} characters (50 to 160)`);
  need(!titles.has(title), `same title as ${titles.get(title)}`); need(!descs.has(desc), `same description as ${descs.get(desc)}`); titles.set(title, rel); descs.set(desc, rel);
  need(get(/<link rel="canonical" href="([^"]*)"/) === url, 'canonical address'); need(/<html[^>]* lang="/.test(s), 'language'); need((s.match(/<h1[ >]/g) || []).length === 1, 'exactly one h1');
  need(sitemap.includes(url), 'missing from the sitemap');
  if (!plain) {
    for (const l of ['en', 'bn', 'hi', 'x-default']) { const h = get(new RegExp(`hreflang="${l}" href="([^"]*)"`)); need(h && fs.existsSync(local(h)), `language version ${l}`); }
    const og = get(/<meta property="og:image" content="([^"]*)"/); need(og && fs.existsSync(local(og)), 'share picture');
    const id = GAMES.find(g => rel.endsWith(`${g}/`)); if (id) need(og.endsWith(`/${id}/og-${id}.jpg`), 'its own share picture (node tools/ogimages.mjs)');
    let types = []; try { types = JSON.parse(get(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/))['@graph'].map(x => x['@type']); } catch { /* reported below */ }
    need(types.includes(id ? 'Game' : 'ItemList'), 'structured data');
    if (id) for (const g of GAMES) if (g !== id) need(s.includes(`/${g}/">`), `link to ${g}`);
  }
  for (const [, h] of s.matchAll(/<a [^>]*href="([^"#?]+)/g)) { if (/^(https?:|mailto:)/.test(h)) continue; const t = path.join(path.dirname(f), h, h.endsWith('/') ? 'index.html' : ''); need(fs.existsSync(t), `dead link ${h}`); }
  for (const [img] of s.matchAll(/<img[^>]*>/g)) need(/ alt=/.test(img), 'picture without alt text');
  if (no.length) { bad++; console.log(`FAIL ${rel || 'home'}: ${no.join('; ')}`); }
}
for (const u of sitemap) if (!urls.has(u)) { bad++; console.log(`FAIL sitemap lists a page that isn't there: ${u}`); }
if (moved !== Object.keys(PAGE).length * 3) { bad++; console.log('FAIL a renamed game needs its old address in all three languages (node tools/langpages.mjs)'); }
console.log(bad ? `${bad} page(s) need work` : `ok   ${pages} pages: titles, descriptions, language versions, share pictures, structured data and links`);
process.exit(bad ? 1 : 0);
