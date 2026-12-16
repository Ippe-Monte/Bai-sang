// Service worker for ใบสั่ง. Network-first for the app's own files (so a new release is picked up
// as soon as the device is online), cache as an offline fallback. Cross-origin calls (Neon Auth,
// Data API, fonts) are never cached.
const CACHE = 'baisang-shell-v1';
const SHELL = ['./', 'index.html', 'app.js', 'biz.js', 'config.js', 'assets/biz.css', 'assets/bg.jpg', 'assets/logo.jpg', 'manifest.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        if (res.ok) caches.open(CACHE).then(c => c.put(e.request, res.clone()));
        return res;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
