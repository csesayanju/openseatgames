// Open Seat Games service worker: makes the site installable and shows a friendly page when offline.
// Pages: network first (so a new version shows at once), the cached copy if offline, else offline.html.
// Scripts, styles and pictures: their URLs carry ?v=<version>, so a cached copy is always right; older
// versions of the same file are dropped as new ones arrive. The game server (another site) is never cached.
const CACHE = 'osg-1';
const KEEP = ['offline.html', 'icon-192.png', 'favicon.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(KEEP)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

async function page(req) {
  const c = await caches.open(CACHE);
  try {
    const res = await fetch(req);
    if (res.ok) c.put(req, res.clone());
    return res;
  } catch {
    return (await c.match(req, { ignoreSearch: true })) || (await c.match('offline.html'));
  }
}

async function file(req) {
  const c = await caches.open(CACHE);
  const hit = await c.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) {
    const url = new URL(req.url);
    // forget other versions of this same file
    for (const k of await c.keys()) { const u = new URL(k.url); if (u.pathname === url.pathname && u.search !== url.search) c.delete(k); }
    c.put(req, res.clone());
  }
  return res;
}

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (req.mode === 'navigate') { e.respondWith(page(req)); return; }
  if (/\.(js|css|png|svg|webmanifest)$/.test(url.pathname)) e.respondWith(file(req));
});
