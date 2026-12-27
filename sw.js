// Cache everything on first load so the app works fully offline.
const CACHE = "hanzi-v10";
const FILES = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png",
  "./hsk1a.js", "./hsk1b.js", "./energy.js", "./examples1.js", "./examples2.js", "./chars.js", "./phrases.js"];
// Cache each file separately, so one missing file doesn't stop the rest being saved.
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {}))))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  const r = e.request;
  // Only handle our own files. Claude API calls and anything else go straight to the network.
  if (r.method !== "GET" || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(resp => {
    if (resp.ok) { const copy = resp.clone(); caches.open(CACHE).then(c => c.put(r, copy)); }
    return resp;
  })));
});
