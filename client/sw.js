// Pages, scripts, styles, and API responses are not cached, to avoid stale copies after redeploys.

const CACHE_NAME = 'qbreader-offline-v1';
const OFFLINE_URL = '/offline.html';

globalThis.addEventListener('install', event => {
  event.waitUntil(
    globalThis.caches.open(CACHE_NAME)
      .then(cache => cache.add(OFFLINE_URL))
      .then(() => globalThis.skipWaiting())
  );
});

globalThis.addEventListener('activate', event => {
  event.waitUntil(
    globalThis.caches.keys()
      .then(names => Promise.all(names.filter(name => name !== CACHE_NAME).map(name => globalThis.caches.delete(name))))
      .then(() => globalThis.clients.claim())
  );
});

globalThis.addEventListener('fetch', event => {
  if (event.request.mode !== 'navigate') { return; }

  event.respondWith(
    fetch(event.request).catch(() => globalThis.caches.match(OFFLINE_URL))
  );
});
