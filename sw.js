/* Lavola Service Worker v1.5.3 */
const CACHE_PREFIX = 'lavola-shell-';
const CACHE_NAME = `${CACHE_PREFIX}v1.5.3`;

const CORE_ASSETS = [
  './',
  './index.html'
];

const OPTIONAL_ASSETS = [
  './manifest.json',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png'
];

const OFFLINE_HTML = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Lavola</title>
</head>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#09050F;color:#fff;font-family:system-ui,sans-serif;text-align:center;padding:24px">
  <div>
    <h1 style="font-size:1.35rem;margin:0 0 8px">لا يوجد اتصال بالإنترنت</h1>
    <p style="margin:0;opacity:.75;font-size:.95rem">تحقق من الاتصال ثم أعد تحميل الصفحة.</p>
  </div>
</body>
</html>`;

async function cacheFreshAsset(cache, asset) {
  const res = await fetch(new Request(asset, { cache: 'reload' }));
  if (!res || res.status !== 200 || res.type !== 'basic' || res.redirected) {
    throw new Error(`Failed to cache ${asset}: ${res ? res.status : 'no response'}`);
  }
  await cache.put(asset, res);
}

function isFreshNetworkFirst(req, url) {
  if (req.mode === 'navigate') return true;
  const p = url.pathname;
  return p.endsWith('/') || p.endsWith('.html') || p.endsWith('/manifest.json');
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      // Core shell assets must succeed so activate never wipes a working offline cache
      await Promise.all(CORE_ASSETS.map((asset) => cacheFreshAsset(cache, asset)));
      // Optional assets must not block the update if one fails transiently
      await Promise.allSettled(OPTIONAL_ASSETS.map((asset) => cacheFreshAsset(cache, asset)));
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Skip cross-origin API/poster requests and the service worker script itself
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/sw.js')) return;

  // Network-first with no-store only for HTML navigation and manifest.json
  if (isFreshNetworkFirst(req, url)) {
    event.respondWith(
      fetch(req, { cache: 'no-store' })
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic' && !res.redirected) {
            const clone = res.clone();
            caches.open(CACHE_NAME)
              .then((cache) => cache.put(req, clone))
              .catch(() => {});
          }
          return res;
        })
        .catch(async () => {
          const hit = await caches.match(req);
          if (hit) return hit;

          if (req.mode === 'navigate') {
            const shell =
              (await caches.match('./index.html', { ignoreSearch: true })) ||
              (await caches.match('./', { ignoreSearch: true }));
            if (shell) return shell;
            return new Response(OFFLINE_HTML, {
              status: 503,
              headers: { 'Content-Type': 'text/html; charset=utf-8' }
            });
          }

          return Response.error();
        })
    );
    return;
  }

  // Stale-while-revalidate using normal HTTP cache for icons and static same-origin assets
  const cachedPromise = caches.match(req);
  const networkPromise = fetch(req)
    .then((res) => {
      if (res && res.status === 200 && res.type === 'basic' && !res.redirected) {
        const clone = res.clone();
        return caches.open(CACHE_NAME)
          .then((cache) => cache.put(req, clone))
          .catch(() => {})
          .then(() => res);
      }
      return res;
    })
    .catch(() => null);

  event.waitUntil(networkPromise);
  event.respondWith(
    cachedPromise.then((cached) => {
      if (cached) return cached;
      return networkPromise.then((res) => res || Response.error());
    })
  );
});
