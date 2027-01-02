/* ============================================================================
 * KAHHAL LOOMS Command Center — Service Worker (v5.3.13)
 * Strategy:
 *  - Cache name: kl-command-center-v5.3.13 (auto-purges all older caches on activate)
 *  - Immediate activation & control via skipWaiting() + clients.claim()
 *  - Strict cache & interception bypass (never cached, handled natively by browser):
 *      * Non-GET requests (all POST mutations, logins & offline queue flushes)
 *      * Google Apps Script (script.google.com, *.script.google.com)
 *      * Google Apps Script Redirects (script.googleusercontent.com, *.script.googleusercontent.com)
 *      * Gemini API (generativelanguage.googleapis.com, aiplatform.googleapis.com, ai.google.dev, etc.)
 *      * Live Google Drive / Docs / Usercontent endpoints & sw.js itself
 *  - Network-First (with HTTP cache revalidation + offline cache fallback) for index.html & navigations
 *  - Network-First (with JSON-only cache fallback) for manifest.json
 *  - Stale-While-Revalidate for local brand assets (logos/icons) & static CDNs (Google Fonts)
 * ============================================================================ */

const APP_VERSION = 'v5.3.13';
const CACHE_NAME = 'kl-command-center-' + APP_VERSION;

const SCOPE_ROOT_URL = new URL('./', self.location.href).href;
const INDEX_HTML_URL = new URL('./index.html', self.location.href).href;
const STYLES_CSS_URL = new URL('./styles.css?v=' + APP_VERSION, self.location.href).href;

const OPTIONAL_STATIC_ASSETS = [
  './manifest.json',
  './KL-Horizontal.png',
  './KL-Monogram.png',
  './KL-Stacked-Gold.png',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png'
];

/**
 * Returns true if the request must completely bypass the Service Worker and Cache Storage.
 */
function shouldBypassCache(req, url) {
  if (!req || req.method !== 'GET') return true;
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return true;

  // Guard against browser-internal only-if-cached cross-origin probes
  if (req.cache === 'only-if-cached' && req.mode !== 'same-origin') return true;

  const host = url.hostname.toLowerCase();
  const path = url.pathname.toLowerCase();

  // Never intercept or cache the Service Worker script itself
  if (url.origin === self.location.origin && /\/sw\.js$/i.test(path)) {
    return true;
  }

  // 1. Strictly exclude Google Apps Script Web App & echo redirect domains
  if (
    host === 'script.google.com' ||
    host.endsWith('.script.google.com') ||
    host === 'script.googleusercontent.com' ||
    host.endsWith('.script.googleusercontent.com')
  ) {
    return true;
  }

  // 2. Strictly exclude Gemini API / Google AI endpoints
  if (
    host === 'generativelanguage.googleapis.com' ||
    host.endsWith('.generativelanguage.googleapis.com') ||
    host === 'aiplatform.googleapis.com' ||
    host.endsWith('.aiplatform.googleapis.com') ||
    host === 'ai.google.dev' ||
    host.endsWith('.ai.google.dev') ||
    host === 'aistudio.google.com' ||
    host.endsWith('.aistudio.google.com') ||
    host === 'makersuite.google.com' ||
    host.endsWith('.makersuite.google.com') ||
    host.includes('generativelanguage') ||
    (host.endsWith('.googleapis.com') && /\/(v1|v1beta)\/models\b/i.test(path))
  ) {
    return true;
  }

  // 3. Exclude live Google Drive / Docs / Usercontent media & APIs
  if (
    host === 'drive.google.com' ||
    host.endsWith('.drive.google.com') ||
    host === 'docs.google.com' ||
    host.endsWith('.docs.google.com') ||
    host === 'googleusercontent.com' ||
    host.endsWith('.googleusercontent.com') ||
    host === 'usercontent.google.com' ||
    host.endsWith('.usercontent.google.com')
  ) {
    return true;
  }

  return false;
}

/**
 * Returns true for same-origin navigations and index.html requests.
 */
function isIndexHtmlRequest(req, url) {
  if (url.origin !== self.location.origin) return false;
  if (req.mode === 'navigate' || req.destination === 'document') return true;

  const accept = (req.headers && req.headers.get('accept')) || '';
  if (accept.includes('text/html')) return true;

  const p = url.pathname.toLowerCase();
  return p.endsWith('/') || p.endsWith('/index.html') || p.endsWith('.html');
}

/**
 * Returns true for same-origin manifest.json requests.
 */
function isManifestRequest(url) {
  return (
    url.origin === self.location.origin &&
    /\/manifest\.json$/i.test(url.pathname)
  );
}

/**
 * Fetch helper with optional abort timeout so dead Wi-Fi falls back cleanly to cache.
 */
async function fetchWithOptionalTimeout(input, init, timeoutMs) {
  if (!timeoutMs || typeof AbortController === 'undefined') {
    return fetch(input, init);
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, Object.assign({}, init, { signal: controller.signal }));
  } finally {
    clearTimeout(timer);
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);

    // Fetch a fresh copy of current index.html bypassing browser HTTP cache
    let shellRes = null;
    try {
      const res = await fetch(INDEX_HTML_URL, {
        cache: 'reload',
        credentials: 'same-origin',
        redirect: 'follow'
      });
      if (res && res.ok) shellRes = res;
    } catch (_) {}

    if (!shellRes) {
      try {
        const rootRes = await fetch(SCOPE_ROOT_URL, {
          cache: 'reload',
          credentials: 'same-origin',
          redirect: 'follow'
        });
        if (rootRes && rootRes.ok) shellRes = rootRes;
      } catch (_) {}
    }

    if (!shellRes) {
      throw new Error(`[SW ${APP_VERSION}] Could not precache index.html`);
    }

    // Fetch a fresh copy of versioned styles.css as a core required asset so offline upgrades never render unstyled
    let cssRes = null;
    try {
      const res = await fetch(STYLES_CSS_URL, {
        cache: 'reload',
        credentials: 'same-origin',
        redirect: 'follow'
      });
      if (res && res.ok) cssRes = res;
    } catch (_) {}

    if (!cssRes) {
      throw new Error(`[SW ${APP_VERSION}] Could not precache styles.css?v=${APP_VERSION}`);
    }

    await Promise.all([
      cache.put(INDEX_HTML_URL, shellRes.clone()),
      cache.put(SCOPE_ROOT_URL, shellRes.clone()),
      cache.put(STYLES_CSS_URL, cssRes.clone())
    ]);

    // Precache optional static icons/logos/manifest individually so missing optional files never abort install
    await Promise.allSettled(
      OPTIONAL_STATIC_ASSETS.map(async (relPath) => {
        const assetUrl = new URL(relPath, self.location.href).href;
        const res = await fetch(assetUrl, {
          cache: 'reload',
          credentials: 'same-origin',
          redirect: 'follow'
        });
        if (res && res.ok) {
          await cache.put(assetUrl, res.clone());
        }
      })
    );

    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter((key) => key !== CACHE_NAME)
        .map((oldKey) => caches.delete(oldKey))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (!event || !event.source) return;
  try {
    if (!event.source.url || new URL(event.source.url).origin !== self.location.origin) return;
  } catch (_) { return; }
  const data = event.data;
  if (data === 'SKIP_WAITING' || (data && data.type === 'SKIP_WAITING')) {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  let url;
  try {
    url = new URL(req.url);
  } catch (_) {
    return;
  }

  // Strictly exclude Google Apps Script, Gemini API, non-GET, and live Drive endpoints
  if (shouldBypassCache(req, url)) {
    return;
  }

  // 1. Network-First for index.html and page navigations
  if (isIndexHtmlRequest(req, url)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cachedFallback =
        (await cache.match(req, { ignoreSearch: true })) ||
        (await cache.match(INDEX_HTML_URL)) ||
        (await cache.match(SCOPE_ROOT_URL));

      try {
        // Use URL string (not Request with mode:'navigate') to safely apply cache:'no-cache' across all browsers
        const networkRes = await fetchWithOptionalTimeout(
          url.href,
          {
            cache: 'no-cache',
            credentials: 'same-origin',
            redirect: 'follow'
          },
          cachedFallback ? 8000 : 0
        );

        // Preserve canonical trailing-slash redirects on static hosts (e.g., GitHub Pages)
        if (networkRes && networkRes.redirected && req.mode === 'navigate' && networkRes.url && networkRes.url !== req.url) {
          return Response.redirect(networkRes.url, 302);
        }

        if (networkRes && networkRes.ok) {
          const cleanRes = networkRes.redirected
            ? new Response(await networkRes.clone().blob(), {
                status: networkRes.status,
                statusText: networkRes.statusText,
                headers: networkRes.headers
              })
            : networkRes;

          const writes = [cache.put(req, cleanRes.clone())];
          const isRootOrIndex =
            url.pathname.endsWith('/') || /\/index\.html$/i.test(url.pathname);
          if (req.mode === 'navigate' || isRootOrIndex) {
            writes.push(cache.put(INDEX_HTML_URL, cleanRes.clone()));
            writes.push(cache.put(SCOPE_ROOT_URL, cleanRes.clone()));
          }
          await Promise.allSettled(writes);

          return cleanRes;
        }

        return cachedFallback || networkRes;
      } catch (err) {
        if (cachedFallback) return cachedFallback;
        throw err;
      }
    })());
    return;
  }

  // 2. Network-First for manifest.json (never falls back to HTML)
  if (isManifestRequest(url)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const networkRes = await fetch(url.href, {
          cache: 'no-cache',
          credentials: 'same-origin',
          redirect: 'follow'
        });
        if (networkRes && networkRes.ok) {
          await cache.put(req, networkRes.clone());
          return networkRes;
        }
        const cached = await cache.match(req, { ignoreSearch: true });
        return cached || networkRes;
      } catch (_) {
        const cached = await cache.match(req, { ignoreSearch: true });
        return cached || new Response('{}', {
          status: 200,
          headers: { 'Content-Type': 'application/manifest+json' }
        });
      }
    })());
    return;
  }

  // 3. Stale-While-Revalidate for local static assets (logos/icons) & static CDNs (Google Fonts)
  const isGoogleFonts =
    url.hostname === 'fonts.googleapis.com' ||
    url.hostname === 'fonts.gstatic.com';
  const isAllowedStaticAsset =
    url.origin === self.location.origin ||
    isGoogleFonts;

  if (!isAllowedStaticAsset) {
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(req);

    const networkPromise = fetch(req)
      .then((networkRes) => {
        if (networkRes) {
          const isValidCorsOrBasic =
            networkRes.status === 200 &&
            (networkRes.type === 'basic' || networkRes.type === 'cors');
          const isValidOpaqueFont =
            isGoogleFonts && networkRes.type === 'opaque';
          if (isValidCorsOrBasic || isValidOpaqueFont) {
            cache.put(req, networkRes.clone()).catch(() => {});
          }
        }
        return networkRes;
      })
      .catch(() => null);

    if (cached) {
      event.waitUntil(networkPromise);
      return cached;
    }

    const liveRes = await networkPromise;
    if (liveRes) return liveRes;

    return new Response('', { status: 504, statusText: 'Offline' });
  })());
});
