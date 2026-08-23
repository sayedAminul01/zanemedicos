/* =============================================================
   Zane Medicos & Dental Clinic — service worker
   Gives the site a fast repeat load and keeps the clinic's
   address, hours and phone number reachable with no signal.

   Bump CACHE_VERSION whenever you change site files, so
   returning visitors pick the new version up.
   ============================================================= */

var CACHE_VERSION = 'v1';
var SHELL_CACHE   = 'zane-shell-' + CACHE_VERSION;
var RUNTIME_CACHE = 'zane-runtime-' + CACHE_VERSION;

var SHELL = [
  '/',
  '/index.html',
  '/404.html',
  '/assets/css/styles.css',
  '/assets/js/config.js',
  '/assets/js/app.js',
  '/assets/img/logo-256.png',
  '/assets/img/logo-512.png',
  '/assets/img/favicon-32.png',
  '/assets/img/apple-touch-icon.png',
  '/manifest.webmanifest'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(SHELL_CACHE).then(function (cache) {
      // addAll is all-or-nothing; add individually so one 404 can't
      // stop the whole worker installing.
      return Promise.all(SHELL.map(function (url) {
        return cache.add(new Request(url, { cache: 'reload' })).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key !== SHELL_CACHE && key !== RUNTIME_CACHE) return caches.delete(key);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  var sameOrigin = url.origin === self.location.origin;
  var isFont = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';

  // Never touch the embedded map or anything else third-party.
  if (!sameOrigin && !isFont) return;

  // Pages: network first so content stays fresh, cache as the safety net.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(SHELL_CACHE).then(function (c) { c.put('/index.html', copy); });
        return res;
      }).catch(function () {
        return caches.match(req)
          .then(function (hit) { return hit || caches.match('/index.html'); })
          .then(function (hit) { return hit || caches.match('/404.html'); });
      })
    );
    return;
  }

  // Fonts: cache first, they never change under the same URL.
  if (isFont) {
    event.respondWith(
      caches.match(req).then(function (hit) {
        return hit || fetch(req).then(function (res) {
          var copy = res.clone();
          caches.open(RUNTIME_CACHE).then(function (c) { c.put(req, copy); });
          return res;
        }).catch(function () { return hit; });
      })
    );
    return;
  }

  // Our own CSS / JS / images: network first, cache only as the offline
  // fallback. A stale phone number or a stale opening time is worse than
  // a few milliseconds of load speed, and it means the clinic can edit
  // config.js and see the change immediately with nothing to bump.
  event.respondWith(
    fetch(req).then(function (res) {
      if (res && res.status === 200 && res.type === 'basic') {
        var copy = res.clone();
        caches.open(RUNTIME_CACHE).then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req);
    })
  );
});
