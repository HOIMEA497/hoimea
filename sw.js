var CACHE = 'hoi-safety-v117';
var ASSETS = [
  './',
  './index.html',
  './admin.html',
  './dashboard.html',
  './alerts.html',
  './styles.css',
  './track.js',
  './sites.js',
  './awareness.js',
  './awareness.json',
  './lib/leaflet.js',
  './lib/leaflet.css',
  './auth.js',
  './account.html',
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

  // قائمة فيديوهات التوعية بتتحدث من غير نسخة جديدة: شبكة الأول وبعدين الكاش
  if (/\/awareness\.json$/.test(url.pathname)) {
    e.respondWith(
      fetch(e.request).then(function (resp) {
        var copy = resp.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        return resp;
      }).catch(function () { return caches.match(e.request); })
    );
    return;
  }

  // the admin page is network first, so a republished admin.html shows up
  // immediately even on a phone that has an old copy cached
  if (/\/(admin|dashboard|alerts|account)\.html$/.test(url.pathname)) {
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

/* تنبيهات الأدمن: push بيوصل والتطبيق مقفول */
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (er) { d = { title: 'تنبيه موقع', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(
    self.registration.showNotification(d.title || 'تنبيه موقع', {
      body: d.body || '', tag: d.tag || 'alert', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png',
      data: { url: d.url || 'alerts.html' }, dir: 'rtl', lang: 'ar', renotify: true,
      actions: [{ action: 'open', title: 'فتح التنبيهات' }]
    }).then(function () {
      return self.clients.matchAll({ type: 'window' }).then(function (cs) { cs.forEach(function (c) { c.postMessage({ type: 'alert' }); }); });
    })
  );
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var u = new URL((e.notification.data && e.notification.data.url) || 'alerts.html', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) {
      if (cs[i].url.indexOf('alerts.html') >= 0 && 'focus' in cs[i]) { cs[i].postMessage({ type: 'alert' }); return cs[i].navigate(u).then(function (c) { return c && c.focus(); }).catch(function () { return cs[i].focus(); }); }
    }
    return self.clients.openWindow(u);
  }));
});
