// Offline-Cache: Seite zuerst aus dem Netz (damit Updates sofort ankommen), sonst aus dem Cache.
const CACHE = 'bz-v6';
const CORE = ['./', './index.html', './jpeg444.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

function timeout(ms) { return new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms)); }

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Schriften: einmal laden, dann aus dem Cache
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(CACHE).then(async c => {
      const hit = await c.match(req);
      if (hit) return hit;
      try { const res = await fetch(req); c.put(req, res.clone()); return res; }
      catch (err) { return new Response('', { status: 504 }); }
    }));
    return;
  }
  if (url.origin !== location.origin) return;

  // Eigene Dateien: Netz zuerst (max. 4 s), Antwort in den Cache legen; offline aus dem Cache
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const res = await Promise.race([fetch(req, { cache: 'no-cache' }), timeout(4000)]);
      if (res && res.ok) c.put(req.mode === 'navigate' ? './' : req, res.clone());
      return res;
    } catch (err) {
      return (await c.match(req.mode === 'navigate' ? './' : req, { ignoreSearch: true })) ||
             (await c.match('./index.html')) || new Response('Offline', { status: 503 });
    }
  })());
});
