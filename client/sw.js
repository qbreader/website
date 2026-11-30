// Pages, scripts, styles, and API responses are not cached, to avoid stale copies after redeploys.

/* global self */

const CACHE_NAME = 'qbreader-offline-v1';
const OFFLINE_URL = '/offline.html';

self.addEventListener('install', event => {
  event.waitUntil(
    self.caches.open(CACHE_NAME)
      .then(cache => cache.add(OFFLINE_URL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    self.caches.keys()
      .then(names => Promise.all(names.filter(name => name !== CACHE_NAME).map(name => self.caches.delete(name))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.mode !== 'navigate') { return; }

  event.respondWith(
    fetch(event.request).catch(() => self.caches.match(OFFLINE_URL))
  );
});
