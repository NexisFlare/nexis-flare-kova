/* Horgony-Kapu v0.4.2 service worker: csak a saját fájljait tárolja, offline indításhoz. Adatot nem küld. */
const CACHE='horgony-kapu-v0.4.2-1';
const FILES=['horgony-kapu-v042.html','horgony-kapu-v041.html','horgony-kapu-v04.html','horgony-kapu.webmanifest','horgony-kapu-icon-192.png','horgony-kapu-icon-512.png','horgony-kapu-icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('horgony-kapu-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
const name=u.pathname.split('/').pop();if(!FILES.includes(name))return;
e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)));});
