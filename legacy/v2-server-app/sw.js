const CACHE = 'naattunanma-pwa-v7';
const FILES = [
  './',
  './index.html',
  './styles.css',
  './i18n.js',
  './app.js',
  './config.js',
  './phone.js',
  './localdb.js',
  './api.js',
  './vendor/sql-wasm.js',
  './vendor/sql-wasm.wasm',
  './manifest.webmanifest',
  './icon.svg',
  './assets/kerala-farm-hero.jpg',
  './assets/kerala-leaf-bg.jpg'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/config.js')) { // deployment settings must never be stale
    e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
    return;
  }
  e.respondWith(
    caches.match(e.request).then(hit => {
      if (hit) return hit;
      return fetch(e.request).then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
