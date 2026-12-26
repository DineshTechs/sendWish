// Keeps public pages a visitor has opened, so they can be read again without a connection.
// Greetings, manage links, accounts and the admin area are private and are never stored.
const VERSION = 'v1';
const [SHELL, PAGES, FILES] = ['shell', 'pages', 'files'].map((n) => `sw-${n}-${VERSION}`);
const PRIVATE = /^\/([a-z]{2}\/)?(g|manage|account|signin|saved|create|admin)(\/|$)/;
const PUBLIC_API = /^\/api\/v1\/(site|home|festivals|festival-categories|calendar|wishes|wish-categories|templates|template-styles|articles|pages|resolve)(\/|$|\?)/;
const LIMIT = { [PAGES]: 80, [FILES]: 260 };

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(SHELL).then((c) => c.addAll(['/offline.html', '/icon.svg'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('sw-') && !k.endsWith(VERSION)).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

async function keep(name, request, response) {
  if (!response.ok || response.redirected || response.type !== 'basic') return;
  const cache = await caches.open(name);
  await cache.put(request, response);
  const keys = await cache.keys();
  for (const old of keys.slice(0, Math.max(0, keys.length - LIMIT[name]))) await cache.delete(old);
}
async function networkFirst(event, fallback) {
  try {
    const response = await fetch(event.request);
    event.waitUntil(keep(PAGES, event.request, response.clone()));
    return response;
  } catch (error) {
    const stored = await caches.match(event.request);
    if (stored) return stored;
    if (fallback) return caches.match('/offline.html');
    throw error;
  }
}
async function cacheFirst(event) {
  const stored = await caches.match(event.request);
  if (stored) return stored;
  const response = await fetch(event.request);
  event.waitUntil(keep(FILES, event.request, response.clone()));
  return response;
}
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin) return;
  if (request.mode === 'navigate') {
    if (PRIVATE.test(url.pathname) || /\.\w+$/.test(url.pathname)) return;
    event.respondWith(networkFirst(event, true));
  } else if (/^\/(assets|art)\//.test(url.pathname)) event.respondWith(cacheFirst(event));
  else if (PUBLIC_API.test(url.pathname + url.search) && !/\.ics|\/random/.test(url.pathname)) event.respondWith(networkFirst(event, false));
});

// Reminders for scheduled wishes.
self.addEventListener('push', (event) => {
  const m = event.data ? event.data.json() : {};
  event.waitUntil(self.registration.showNotification(m.title || 'UtsavWish', { body: m.body, tag: m.tag, icon: '/icon-192.png', badge: '/badge.png', vibrate: [200, 100, 200], renotify: Boolean(m.tag), data: { url: m.url || '/account' }, requireInteraction: true }));
});
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL(event.notification.data.url, location.origin).href;
  event.waitUntil(self.clients.matchAll({ type: 'window' }).then(async (open) => {
    for (const c of open) if ('navigate' in c) try { return await (await c.navigate(url)).focus(); } catch { /* not controlled by this worker */ }
    return self.clients.openWindow(url);
  }));
});
