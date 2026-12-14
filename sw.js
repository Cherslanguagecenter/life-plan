// Life Plan offline engine. Every file the app needs is saved on the phone when it is
// installed, and the app always opens from that saved copy, so it starts instantly
// with or without signal. When there is signal, it quietly checks for a newer version.
const CACHE = "lifeplan-offline-v2";
const SHELL = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("lifeplan-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  const key = req.mode === "navigate" ? "index.html" : req;
  const update = fetch(req).then(res => {
    if (res.ok && res.type === "basic") { const copy = res.clone(); caches.open(CACHE).then(c => c.put(key, copy)); }
    return res;
  }).catch(() => null);
  e.respondWith(caches.match(key, { ignoreSearch: true }).then(hit => hit || update.then(r => r || caches.match("index.html"))));
  e.waitUntil(update);
});
