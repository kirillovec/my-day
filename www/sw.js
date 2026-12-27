const CACHE = "my-day-v27";
const FILES = [
  "./",
  "./index.html",
  "./app.js?v=27",
  "./logo-data.js",
  "./manifest.webmanifest",
  "./cloud.js",
  "./supabase-config.js",
  "./icon.svg"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith("my-day-") && key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  const url = new URL(request.url);
  const isPage = request.mode === "navigate" || /\\.(?:html)$/.test(url.pathname) || url.pathname.endsWith("/");
  const isAppAsset = /\\.(?:js|mjs|css|json|webmanifest|svg)$/.test(url.pathname);
  const networkFirst = isPage || isAppAsset;
  event.respondWith(
    networkFirst
      ? fetch(request, { cache: "no-store" }).then(response => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then(cache => cache.put(request, copy));
          }
          return response;
        }).catch(() => caches.match(request).then(cached => cached || (isPage ? caches.match("./index.html") : Promise.reject(new Error("Offline asset unavailable")))))
      : caches.match(request).then(cached => cached || fetch(request).then(response => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then(cache => cache.put(request, copy));
          }
          return response;
        }))
  );
});
