const CACHE_NAME = "fonix-public-continuity-v3";
const PUBLIC_SHELL = ["/site.txt", "/ai/site.txt", "/llms.txt", "/ai-manifest.json", "/read/index.json", "/discovery-integrity.json", "/manifest.webmanifest", "/api/public/continuity.json"];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(async cache => {
    // One unavailable endpoint must not prevent all public offline reading.
    await Promise.allSettled(PUBLIC_SHELL.map(async path => {
      const response = await fetch(path, { credentials: "omit", cache: "no-cache" });
      if (response.ok) await cache.put(path, response);
    }));
  }).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("fonix-public-continuity-") && k !== CACHE_NAME).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || req.headers.has("Authorization") || url.origin !== self.location.origin || url.search) return;
  if (!PUBLIC_SHELL.includes(url.pathname) && !/^\/read\/page\/[a-z0-9-]+(?:\/[1-9][0-9]*)?\.txt$/.test(url.pathname)) return;
  // Network first: a stale build or withdrawn live letter must never masquerade as current content.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const response = await fetch(req, { credentials: "omit", cache: "no-cache" });
      if (response.ok) await cache.put(req, response.clone());
      return response;
    } catch {
      return await cache.match(req) || new Response("Offline: ehhez a publikus olvasási csomaghoz nincs helyi másolat.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    }
  })());
});
