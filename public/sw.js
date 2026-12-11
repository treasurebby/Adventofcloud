// Small offline cache for the app shell. No library.
// Same-origin GET requests are served from cache when offline and refreshed when online.
// HEAD (time check) and cross-origin requests (Google Form, leaderboard CSV) are never touched.
const CACHE = "advent-of-cloud-v1";

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(["./", "./index.html"])).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  const isPage = req.mode === "navigate";
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(isPage ? "./index.html" : req);
      const network = fetch(req)
        .then((res) => {
          if (res.ok) cache.put(isPage ? "./index.html" : req, res.clone());
          return res;
        })
        .catch(() => cached);
      // Pages: network first so new versions arrive; assets: cache first (their names change on every build).
      return isPage ? network.then((r) => r || cached) : cached || network;
    }),
  );
});
