import { precacheAndRoute, cleanupOutdatedCaches, matchPrecache } from 'workbox-precaching';

// Alle Build-Artefakte (JS-Chunks, CSS, Assets) werden von Workbox automatisch
// versioniert und precached. self.__WB_MANIFEST wird vom vite-plugin-pwa injiziert.
precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();

const CACHE_VERSION = 'v7-workbox';
const API_CACHE = `kfz-api-${CACHE_VERSION}`;
const OFFLINE_DATA_CACHE = `kfz-offline-data-${CACHE_VERSION}`;
const IMAGE_CACHE = 'kfz-item-images-v1';
const DEFAULT_FETCH_TIMEOUT = 2500;
// A phone that just woke up from the background often needs several seconds for the first
// request (radio, TLS). Falling back to the cached copy after 3s showed outdated stock
// until the user reloaded. Must stay well below the axios timeout in utils/api.ts:
// otherwise the app aborts the request before this fallback can answer from the cache.
const API_DATA_TIMEOUT = 5000;
const NAVIGATION_TIMEOUT = 3000;
// Real files served next to the app (certificate download, icons) keep normal navigation.
const FILE_PATH_PATTERN = /\/[^/]+\.[a-z0-9]+$/i;

const CACHEABLE_APIS = [
  '/api/items',
  '/api/auth/profile',
  '/api/vehicles',
  '/api/stock/vehicle/',
  '/api/stock/',
  '/api/inventory/sessions',
];

// Restock state is only usable online (pickup needs the server), so a cached copy can only
// be wrong: it showed articles as "provided" long after the technician had collected them.
const LIVE_ONLY_API = /^\/api\/stock\/(fleet|shortages|vehicle\/[^/]+\/shortages)$/;

self.addEventListener('install', () => {
  // Workbox precaching übernimmt das App-Shell-Caching (App-Chunks, CSS, Icons).
  // skipWaiting sorgt dafür, dass neue SW-Version sofort aktiv wird sobald der
  // Nutzer eine Aktualisierung bestätigt (via SKIP_WAITING Nachricht).
  // NICHT automatisch skipWaiting hier, damit kein unkontrollierter Reload stattfindet.
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) =>
      Promise.all(
        cacheNames
          .filter(
            (name) =>
              name !== API_CACHE &&
              name !== OFFLINE_DATA_CACHE &&
              name !== IMAGE_CACHE &&
              !name.startsWith('workbox-')
          )
          .map((name) => caches.delete(name))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('message', async (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }

  if (event.data?.type === 'PRECACHE_IMAGES') {
    event.waitUntil(precacheImages(event.data.itemIds ?? []));
    return;
  }

  // PROCESS_QUEUE: intentionally not handled here.
  // The React app manages the offline queue via useOfflineQueue.syncNow() which
  // uses the correct IDB name ("lagerverwaltung-offline"), data structure, and
  // auth headers. A redundant SW-side handler would use a stale DB name and
  // have no access to the auth token — so we simply acknowledge and let React drive.
  if (event.data?.type === 'PROCESS_QUEUE') {
    event.ports?.[0]?.postMessage({ type: 'QUEUE_PROCESSED' });
  }
});

const OFFLINE_FALLBACK_HTML = `<!DOCTYPE html>
<html lang="de">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Offline – KFZ Lagerverwaltung</title>
<style>body{font-family:sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;margin:0;background:#f5f5f5;color:#333;padding:2rem;text-align:center}
.icon{font-size:4rem;margin-bottom:1rem}.title{font-size:1.5rem;font-weight:bold;margin-bottom:.5rem}
.msg{color:#666;margin-bottom:1.5rem}.btn{padding:.75rem 1.5rem;background:#e65100;color:#fff;border:none;border-radius:8px;font-size:1rem;cursor:pointer}</style>
</head>
<body>
<div class="icon">📵</div>
<div class="title">Kein Netzwerk</div>
<div class="msg">Die App ist außerhalb des Firmennetzwerks nicht erreichbar.<br>Bitte verbinden Sie sich mit dem WLAN und versuchen Sie es erneut.</div>
<button class="btn" onclick="location.reload()">Erneut versuchen</button>
</body></html>`;

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') {
    return;
  }

  const url = new URL(request.url);

  if (url.pathname.startsWith('/api')) {
    // Artikel-Bilder: network-first, offline-Fallback aus IMAGE_CACHE
    if (/^\/api\/items\/[^/]+\/image$/.test(url.pathname)) {
      event.respondWith(
        fetchWithTimeout(request, { timeout: 4000 })
          .then((response) => {
            if (response.ok) {
              const cacheCopy = response.clone();
              caches.open(IMAGE_CACHE).then((cache) => cache.put(request, cacheCopy));
            }
            return response;
          })
          .catch(() =>
            caches.open(IMAGE_CACHE).then((cache) => cache.match(request)).then((cached) => {
              if (cached) return cached;
              return new Response('', { status: 503 });
            })
          )
      );
      return;
    }

    if (url.pathname === '/api/auth/login') {
      event.respondWith(
        fetchWithTimeout(request, { timeout: 4000 })
          .then((response) => ensureUtf8Headers(response))
          .catch(
            () =>
              new Response(JSON.stringify({ error: 'OFFLINE_LOGIN_REQUIRED' }), {
                status: 503,
                headers: { 'Content-Type': 'application/json; charset=utf-8' },
              })
          )
      );
      return;
    }

    const shouldCache =
      !LIVE_ONLY_API.test(url.pathname) && CACHEABLE_APIS.some((apiPath) => url.pathname.startsWith(apiPath));
    if (shouldCache) {
      event.respondWith(
        caches.open(OFFLINE_DATA_CACHE).then((cache) =>
          cache.match(request).then((cached) => {
            // Network-first statt stale-while-revalidate (Vorfall 22.09.2026):
            // Buero-PCs mit stabiler LAN-Verbindung zeigten dadurch praktisch
            // immer den Stand von "vorletztem Aufruf" an, weil die sofort
            // zurueckgegebene Cache-Antwort erst beim NAECHSTEN Laden aktuell
            // wurde - Nutzer mussten staendig F5/Strg+F5 druecken, damit
            // Daten stimmten. Betraf auch /api/auth/profile: ein morgens
            // laengst abgelaufener Token lieferte trotzdem noch den alten
            // (damals gueltigen) gecachten Profil-Stand zurueck, was den
            // "sieht angemeldet aus, aber offline"-Effekt erklaert.
            //
            // Ein echter Techniker ohne Route zum Server bekommt einen
            // DNS-/Verbindungsfehler i.d.R. sehr schnell (deutlich unter der
            // 3s-Grenze) - der Cache-Fallback greift dann fast genauso
            // schnell wie zuvor, aber PCs mit funktionierender Verbindung
            // sehen jetzt immer den echten aktuellen Stand.
            const networkFetch = fetchWithTimeout(request, { timeout: API_DATA_TIMEOUT }).then((response) => {
              if (response.ok) {
                const responseWithUtf8 = ensureUtf8Headers(response);
                cache.put(request, responseWithUtf8.clone());
                return responseWithUtf8;
              }
              return ensureUtf8Headers(response);
            });

            return networkFetch.catch(() => {
              if (cached) return ensureUtf8Headers(cached);
              if (url.pathname.includes('/auth/profile')) {
                return new Response(JSON.stringify({ error: 'OFFLINE_MODE' }), {
                  status: 503,
                  headers: { 'Content-Type': 'application/json; charset=utf-8' },
                });
              }
              return new Response(JSON.stringify({ error: 'NETWORK_ERROR' }), {
                status: 503,
                headers: { 'Content-Type': 'application/json; charset=utf-8' },
              });
            });
          })
        )
      );
    }
    return;
  }

  // Navigation (reload, pull-to-refresh, Android restoring /my-vehicle, deep link): serve the
  // precached app shell first. Technicians on mobile data report navigator.onLine=true while the
  // LAN-only server is unreachable; requests then hang instead of failing, so the former
  // network-first navigation left sub pages blank for minutes (incident 07.–09.12.2026).
  // New versions still arrive through the service worker update (SKIP_WAITING + reload).
  if (request.mode === 'navigate' && isAppShellNavigation(url)) {
    event.respondWith(
      matchPrecache('/index.html').then(
        (cached) =>
          cached ||
          fetchWithTimeout(request, { timeout: NAVIGATION_TIMEOUT }).catch(
            () => new Response(OFFLINE_FALLBACK_HTML, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
          )
      )
    );
    return;
  }
});

// --- Push-Benachrichtigungen ---

self.addEventListener('push', (event) => {
  if (!event.data) return;
  let payload = {};
  try {
    payload = event.data.json();
  } catch {
    payload = { title: 'Benachrichtigung', body: event.data.text() };
  }

  const title = payload.title || 'Benachrichtigung';
  const options = {
    body: payload.body || '',
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    data: { url: payload.url || '/' },
    tag: payload.tag || 'default',
    renotify: payload.renotify || false,
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || '/';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.navigate(targetUrl);
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
      return null;
    })
  );
});

// --- Hilfsfunktionen ---

function isAppShellNavigation(url) {
  return (
    url.origin === self.location.origin &&
    !url.pathname.startsWith('/socket.io') &&
    !FILE_PATH_PATTERN.test(url.pathname)
  );
}

function ensureUtf8Headers(response) {
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('charset=utf-8')) return response;

  const headers = new Headers(response.headers);
  if (contentType.includes('application/json')) {
    headers.set('Content-Type', 'application/json; charset=utf-8');
  } else if (contentType.includes('text/html')) {
    headers.set('Content-Type', 'text/html; charset=utf-8');
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function fetchWithTimeout(request, options = {}) {
  const { timeout = DEFAULT_FETCH_TIMEOUT, ...rest } = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  return fetch(request, { ...rest, signal: controller.signal }).finally(() => clearTimeout(timer));
}

async function precacheImages(itemIds) {
  if (!itemIds?.length) return;
  const cache = await caches.open(IMAGE_CACHE);
  for (const id of itemIds) {
    const url = `/api/items/${id}/image`;
    try {
      const existing = await cache.match(url);
      if (existing) continue;
      const response = await fetchWithTimeout(url, { timeout: 6000 });
      if (response.ok) {
        await cache.put(url, response);
      }
    } catch {
      // Netzwerkfehler – dieses Bild beim nächsten Mal cachen
    }
  }
}
