/* Offline support when the app is served over http(s). Network first, so a new version is never hidden by the cache. */
const CACHE = "ccna-v1";
self.addEventListener("install", (e) => e.waitUntil((async () => {
  const html = await (await fetch("./index.html", { cache: "no-cache" })).text(), c = await caches.open(CACHE);
  await c.addAll(["./", "./index.html", "css/style.css", "manifest.webmanifest", "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png", ...[...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1])]);
  self.skipWaiting();
})()));
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
// The page decides for all its files: if index.html is slow or offline, everything comes from the cache, so old and new files are never mixed.
let useCache = false;
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), hit = await c.match(e.request, { ignoreSearch: true }), page = e.request.mode === "navigate";
    if (hit && useCache && !page) return hit;
    const net = fetch(e.request.url, { cache: "no-cache" }).then((r) => { if (r.ok) e.waitUntil(c.put(e.request, r.clone())); return r.ok || !hit ? r : hit; });
    if (!hit) return net;
    if (!page) return net.catch(() => hit);
    const r = await Promise.race([net.catch(() => null), new Promise((res) => setTimeout(res, 2500))]);
    useCache = !r; return r || hit;
  })());
});
