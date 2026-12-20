/* Horgony & Audit v0.4 — service worker (csak HTTPS/localhost alatt regisztrálódik; file:// alatt nem kell).
   Kizárólag a saját statikus fájlokat gyorsítótárazza; adatot nem küld és nem fogad. */
var CACHE = 'horgony-audit-v0.4.0';
var FILES = ['./horgony-audit-v0.4.html', './manifest.webmanifest', './icon.svg'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) { return Promise.all(keys.filter(function (k) { return k.indexOf('horgony-audit-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (hit) { return hit || fetch(e.request); }));
});
