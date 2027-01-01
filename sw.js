// Open Seat Games service worker: makes the site installable, opens fast on weak networks and shows a
// friendly page when offline.
// Pages: network first (so a new version shows at once), the cached copy if offline, else offline.html.
//   A page is kept once under its address without the ?query (?s=, ?create=, ?look= ... all share it).
// Scripts, styles and pictures: their URLs carry ?v=<version>, so a cached copy is always right; older
//   versions of the same file are dropped as new ones arrive.
// The app shell (SHELL) is fetched on install. tools/stamp.mjs rewrites every quoted '*.js' / '*.css' path in
//   web/, this file included, so the ?v= stamps below always match the release; tests/sw.test.mjs checks that
//   every SHELL file exists. The game server (another site), /api/ calls and WebSockets are never cached.
const CACHE = 'osg-2';
const MAX = 130; // entries; the oldest go first, the shell and offline page are never evicted
const KEEP = ['offline.html', 'icon-192.png', 'favicon.svg'];
const SHELL = ['./', 'manifest.webmanifest',
  'platform.css?v=mycvrs1n', 'config.js?v=mycvrs1n', 'app.js?v=mycvrs1n', 'core.js?v=mycvrs1n',
  'home.js?v=mycvrs1n', 'room.js?v=mycvrs1n', 'looks.js?v=mycvrs1n', 'stats.js?v=mycvrs1n',
  'sfx.js?v=mycvrs1n', 'covers.js?v=mycvrs1n', 'homeart.js?v=mycvrs1n', 'qr.js?v=mycvrs1n', 'music.js?v=mycvrs1n',
  'tour.js?v=mycvrs1n', 'games/meta.js?v=mycvrs1n',
  'busy.js?v=mycvrs1n', 'games/panes.js?v=mycvrs1n', 'games/keys.js?v=mycvrs1n', 'games/reword.js?v=mycvrs1n',
  'reviewwords.js?v=mycvrs1n', 'phone.js?v=mycvrs1n', 'night.js?v=mycvrs1n', 'tv.js?v=mycvrs1n', 'replay.js?v=mycvrs1n', 'games/motion.js?v=mycvrs1n', 'games/demos.js?v=mycvrs1n'];
const abs = u => new URL(u, self.location.href).href;
const pinned = () => new Set([...KEEP, ...SHELL].map(abs));

// What a request is stored under, or null when it must not be cached at all.
function cacheKey(url, mode, scope = self.location.origin) {
  const u = new URL(url);
  if (u.origin !== new URL(scope).origin || !/^https?:$/.test(u.protocol) || u.pathname.includes('/api/')) return null;
  if (mode === 'navigate') return u.origin + u.pathname;
  if (/\.(js|css|png|webp|svg|webmanifest)$/.test(u.pathname)) return u.origin + u.pathname + u.search;
  return null;
}

// Store a response, dropping other versions of the same file, then keep the cache under MAX.
async function store(c, key, res) {
  const path = new URL(key).pathname;
  for (const k of await c.keys()) { if (k.url !== key && new URL(k.url).pathname === path) await c.delete(k); }
  await c.put(key, res);
  await trim(c, MAX, pinned());
}

async function trim(c, max, keep) {
  const ks = await c.keys(); // oldest first
  let extra = ks.length - max;
  for (const k of ks) { if (extra <= 0) break; if (!keep.has(k.url)) { await c.delete(k); extra--; } }
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(KEEP);
    // the shell: fetch only what is not cached yet; one missing file must not stop the install
    await Promise.all(SHELL.map(async u => {
      const key = abs(u);
      if (u.includes('?v=') && await c.match(key)) return; // a stamped file never changes
      try { const res = await fetch(key, { cache: 'no-cache' }); if (res.ok && !res.redirected) await store(c, key, res); } catch {}
    }));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('osg-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

async function page(req, key) {
  const c = await caches.open(CACHE);
  try {
    const res = await fetch(req);
    if (res.ok && !res.redirected) store(c, key, res.clone());
    return res;
  } catch {
    return (await c.match(key)) || (await c.match(abs('offline.html')));
  }
}

async function file(req, key) {
  const c = await caches.open(CACHE);
  const hit = await c.match(key);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) store(c, key, res.clone());
  return res;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const key = cacheKey(req.url, req.mode);
  if (!key) return;
  e.respondWith(req.mode === 'navigate' ? page(req, key) : file(req, key));
});
