const CACHE = 'confinhkg-v2-r1';
const ASSETS = [
  './', './index.html', './before-you-fly.html', './arrive.html',
  './get-around.html', './currency.html', './stay.html',
  './around-venue.html', './eat.html', './attractions.html',
  './online.html', './practical.html', './conference.html',
  './confinhkg-offline.html', './css/site.css', './js/nav.js'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
});
self.addEventListener('fetch', e => {
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
