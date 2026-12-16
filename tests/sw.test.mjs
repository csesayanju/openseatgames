// The service worker (web/sw.js): cache keys, cache size limit, and an app-shell list that matches the files.
// sw.js is a plain worker script, so it is run here in a small sandbox with a fake `self`.
import fs from 'node:fs';
import vm from 'node:vm';
const web = new URL('../web/', import.meta.url);
const src = fs.readFileSync(new URL('sw.js', web), 'utf8');
const BASE = 'https://example.test/openseatgames/';
const ctx = { URL, Set, Promise, self: { location: new URL(BASE + 'sw.js?v=x'), addEventListener() {} } };
vm.runInNewContext(src + '\n;this.SHELL = SHELL; this.KEEP = KEEP;', ctx);
let bad = 0;
const eq = (got, want, what) => { if (got !== want) { bad++; console.log(`FAIL ${what}: got ${got}, want ${want}`); } };

// pages share one entry whatever their query
const home = BASE;
for (const q of ['', '?s=AB12', '?create=glasshouse', '?beat=xyz&bots=2', '?look=bangla'])
  eq(ctx.cacheKey(BASE + q, 'navigate'), home, `page key for "${q}"`);
eq(ctx.cacheKey(BASE + 'glasshouse/?look=desi', 'navigate'), BASE + 'glasshouse/', 'game page key');
// stamped files keep their version; other versions are different keys
eq(ctx.cacheKey(BASE + 'core.js?v=abc', 'cors'), BASE + 'core.js?v=abc', 'asset key keeps ?v=');
eq(ctx.cacheKey(BASE + 'platform.css?v=abc', 'no-cors'), BASE + 'platform.css?v=abc', 'css key');
// never cached: the API, the game server (other origin), WebSockets, other file types
eq(ctx.cacheKey(BASE + 'api/rooms', 'cors'), null, 'same-origin /api/');
eq(ctx.cacheKey('https://osg-server.example.workers.dev/api/rooms', 'cors'), null, 'game server');
eq(ctx.cacheKey('https://osg-server.example.workers.dev/room.js', 'cors'), null, 'other origin file');
eq(ctx.cacheKey('wss://example.test/openseatgames/ws', 'websocket'), null, 'websocket');
eq(ctx.cacheKey(BASE + 'sitemap.xml', 'no-cors'), null, 'other file types');

// trim drops the oldest unpinned entries and keeps pinned ones
const keys = Array.from({ length: 8 }, (_, i) => ({ url: BASE + 'f' + i + '.js' }));
const cache = { keys: async () => keys.slice(), delete: async k => { keys.splice(keys.indexOf(k), 1); } };
await ctx.trim(cache, 5, new Set([BASE + 'f0.js', BASE + 'f2.js']));
eq(keys.map(k => k.url.slice(BASE.length)).join(' '), 'f0.js f2.js f5.js f6.js f7.js', 'trim keeps pinned, drops oldest');

// every shell file exists, and every stamp matches the release (the one app.js registers this worker with)
const v = fs.readFileSync(new URL('app.js', web), 'utf8').match(/sw\.js\?v=(\w+)/)[1];
for (const u of [...ctx.SHELL, ...ctx.KEEP]) {
  const [p, q] = u.split('?');
  if (!fs.existsSync(new URL(p === './' ? 'index.html' : p, web))) { bad++; console.log('FAIL shell file missing:', p); }
  if (/\.(js|css)$/.test(p) && q !== 'v=' + v) { bad++; console.log(`FAIL shell file ${p} has stamp ${q}, release is v=${v}`); }
}
console.log(bad ? `${bad} service worker check(s) failed` : `ok   service worker keys, size limit and ${ctx.SHELL.length}-file shell`);
process.exit(bad ? 1 : 0);
