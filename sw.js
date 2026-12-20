/* Offline-first: the whole app is a handful of files, so cache them and serve from the cache. */
const CACHE = 'naattunanma-v3-5';
const FILES = ['./', './index.html', './styles.css', './app.js', './parse.js', './phone.js', './db.js',
  './people.json', './farmers.json', './market-data.json',
  './vendor/sql-wasm.js', './vendor/sql-wasm.wasm', './manifest.webmanifest', './icon.svg',
  './assets/kerala-farm-hero.jpg', './assets/kerala-farm-wide.jpg', './assets/kerala-leaf-bg.jpg',
  './lang/en.json', './lang/ml.json', './lang/ta.json', './lang/te.json', './lang/kn.json', './lang/hi.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      if (res && res.ok && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
