const CACHE = 'confinhkg-v13';
const ASSETS = [
  './',
  './before-you-fly',
  './arrive',
  './get-around',
  './currency',
  './around-venue',
  './eat',
  './attractions',
  './online',
  './practical',
  './conference',
  './feedback',
  './confinhkg-offline',
  './css/site.css',
  './js/nav.js',
  './js/feedback.js'
];

function cleanPath(pathname) {
  if (pathname === '/index.html' || pathname === '/index') return '/';
  if (pathname.endsWith('.html')) return pathname.replace(/\.html$/, '') || '/';
  return pathname;
}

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
    const url = new URL(e.request.url);
    if (url.origin === self.location.origin) {
      const cleaned = cleanPath(url.pathname);
      if (cleaned !== url.pathname) {
        const cleanUrl = url.origin + cleaned + url.search;
        const cleanCached = await caches.match(cleanUrl);
        if (cleanCached) return cleanCached;
        return fetch(cleanUrl, { redirect: 'follow' });
      }
    }
    const cached = await caches.match(e.request);
    if (cached) return cached;
    return fetch(new Request(e.request, { redirect: 'follow' }));
  })());
});
