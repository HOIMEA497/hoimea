var CACHE = 'hoi-safety-v54';
var ASSETS = [
  './',
  './index.html',
  './admin.html',
  './dashboard.html',
  './styles.css',
  './track.js',
  './sites.js',
  './lib/leaflet.js',
  './lib/leaflet.css',
  './app.js',
  './extras.js',
  './risk.js',
  './xlsx.js',
  './pdf.js',
  './data/matrix.js',
  './icons/hero.jpg',
  './icons/logo.png',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      // cache what exists; a missing optional file must not break the install
      return Promise.all(ASSETS.map(function (u) { return c.add(u).catch(function () {}); }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  // server calls (data + packages) always go to the network; the app keeps its
  // own offline copy in IndexedDB
  if (url.origin !== self.location.origin) return;

  // the admin page is network first, so a republished admin.html shows up
  // immediately even on a phone that has an old copy cached
  if (/\/(admin|dashboard)\.html$/.test(url.pathname)) {
    e.respondWith(
      fetch(e.request).then(function (resp) {
        var copy = resp.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        return resp;
      }).catch(function () { return caches.match(e.request); })
    );
    return;
  }

  e.respondWith(
    caches.match(e.request).then(function (hit) {
      if (hit) return hit;
      return fetch(e.request).then(function (resp) {
        var copy = resp.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        return resp;
      }).catch(function () { return caches.match('./index.html'); });
    })
  );
});
