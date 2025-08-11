// A simple, no-op service worker that takes immediate control.
// In a real-world app, you would add caching strategies here.

const CACHE_NAME = 'video-portfolio-cache-v1';
const urlsToCache = [
  '/',
  '/index.html',
  // Note: Add other assets like CSS, JS bundles, and icons here if they are local
  // For ESM/CDN assets, caching is more complex and might require different strategies.
];

self.addEventListener('install', event => {
  // Perform install steps
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  console.log('Service worker activated.');
  event.waitUntil(self.clients.claim());
});


self.addEventListener('fetch', event => {
  // For navigation requests, try network first, then cache.
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => caches.match(event.request))
    );
    return;
  }

  // For other requests, use a cache-first strategy.
  event.respondWith(
    caches.match(event.request).then(response => {
      return response || fetch(event.request);
    })
  );
});
