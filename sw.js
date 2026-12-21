const CACHE_NAME = 'kl-command-center-v4.5';
const CDN_CACHE_NAME = 'kl-command-center-cdn-v4.5';
const SHELL_ASSETS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './KL-Horizontal.png'];
const ALLOWED_CDN_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.sheetjs.com'];

self.addEventListener('install', function(e) {
  e.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return Promise.allSettled(
        SHELL_ASSETS.map(function(url) {
          return cache.add(url).catch(function() {});
        })
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener('message', function(e) {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', function(e) {
  e.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(
        keys.filter(function(k) { return k !== CACHE_NAME && k !== CDN_CACHE_NAME; }).map(function(k) { return caches.delete(k); })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', function(e) {
  if (e.request.method !== 'GET') return;
  var reqUrl;
  try {
    reqUrl = new URL(e.request.url);
  } catch (err) {
    return;
  }

  // Cache-first for static CDN assets (Google Fonts & SheetJS) for offline support
  if (ALLOWED_CDN_HOSTS.indexOf(reqUrl.hostname) !== -1) {
    e.respondWith(
      caches.open(CDN_CACHE_NAME).then(function(cache) {
        return cache.match(e.request).then(function(cached) {
          if (cached) return cached;
          return fetch(e.request).then(function(res) {
            if (res && (res.ok || res.type === 'opaque')) {
              cache.put(e.request, res.clone()).catch(function() {});
            }
            return res;
          });
        });
      })
    );
    return;
  }

  if (reqUrl.origin !== self.location.origin) return;

  // Stale-While-Revalidate for instant app startup + background cache refresh
  e.respondWith(
    caches.match(e.request).then(function(cached) {
      var networkFetch = fetch(e.request).then(function(res) {
        if (res && res.ok && res.type === 'basic') {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function(cache) {
            cache.put(e.request, copy).catch(function() {});
          });
        }
        return res;
      }).catch(function() {
        if (cached) return cached;
        if (e.request.mode === 'navigate') return caches.match('./index.html');
        return cached;
      });
      return cached || networkFetch;
    })
  );
});
