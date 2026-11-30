const CACHE = 'confinhkg-v2-r2';
const ASSETS = [
  './',
  './before-you-fly',
  './arrive',
  './get-around',
  './currency',
  './stay',
  './around-venue',
  './eat',
  './attractions',
  './online',
  './practical',
  './conference',
  './confinhkg-offline',
  './css/site.css',
  './js/nav.js'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith((async () => {
    const cached = await caches.match(e.request);
    if (cached) return cached;
    const url = new URL(e.request.url);
    if (url.pathname.endsWith('.html')) {
      const cleanPath = url.pathname.replace(/\.html$/, '') || '/';
      const cleanCached = await caches.match(url.origin + cleanPath + url.search);
      if (cleanCached) return cleanCached;
    }
    return fetch(new Request(e.request, { redirect: 'follow' }));
  })());
});
