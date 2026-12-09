/* EL VERSE offline shell. API/auth/realtime requests are always network-only. */
const CACHE_VERSION = 'elverse-shell-v1';
const SHELL_URLS = ['/offline'];
const OUTBOX_DB = 'elverse-offline-outbox';
const OUTBOX_STORE = 'messages';

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_VERSION).then((cache) => cache.addAll(SHELL_URLS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith('elverse-') && key !== CACHE_VERSION).map((key) => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/v1/') || url.pathname.startsWith('/auth/') || url.pathname.startsWith('/realtime/')) return;

  if (request.mode === 'navigate') {
    const network = fetch(request).then((response) => {
      if (response.ok) return caches.open(CACHE_VERSION).then((cache) => cache.put(request, response.clone())).then(() => response);
      return response;
    });
    event.waitUntil(network.then(() => undefined, () => undefined));
    event.respondWith(network.catch(async () => (await caches.match(request)) || (await caches.match('/offline')) || Response.error()));
    return;
  }

  if (['style', 'script', 'image', 'font'].includes(request.destination)) {
    const update = fetch(request).then((response) => {
      if (response.ok) return caches.open(CACHE_VERSION).then((cache) => cache.put(request, response.clone())).then(() => response);
      return response;
    });
    event.waitUntil(update.then(() => undefined, () => undefined));
    event.respondWith(caches.match(request).then((cached) => {
      return cached || update;
    }));
  }
});

self.addEventListener('push', (event) => {
  let data = { title: 'EL VERSE', body: 'You have a new update.', url: '/' };
  try { data = { ...data, ...event.data.json() }; } catch (_) { if (event.data) data.body = event.data.text(); }
  event.waitUntil(self.registration.showNotification(data.title, { body: data.body, icon: '/icons/pwa-192.png', badge: '/icons/pwa-192.png', data: { url: data.url } }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || '/', self.location.origin).href;
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
    const existing = clients.find((client) => client.url.startsWith(self.location.origin));
    if (existing) return existing.navigate(target).then(() => existing.focus());
    return self.clients.openWindow(target);
  }));
});

self.addEventListener('sync', (event) => {
  if (event.tag === 'elverse-chat-outbox') event.waitUntil(flushChatOutbox());
});

async function flushChatOutbox() {
  const db = await openOutbox();
  const messages = await readAll(db);
  for (const message of messages) {
    try {
      const response = await fetch(message.url, { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify(message.body) });
      if (response.ok || response.status === 409) await deleteMessage(db, message.id);
      else if (response.status >= 400 && response.status < 500) await deleteMessage(db, message.id);
    } catch (_) { break; }
  }
  db.close();
}

function openOutbox() { return new Promise((resolve, reject) => { const request = indexedDB.open(OUTBOX_DB, 1); request.onupgradeneeded = () => request.result.createObjectStore(OUTBOX_STORE, { keyPath: 'id' }); request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); }); }
function readAll(db) { return new Promise((resolve, reject) => { const request = db.transaction(OUTBOX_STORE).objectStore(OUTBOX_STORE).getAll(); request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); }); }
function deleteMessage(db, id) { return new Promise((resolve, reject) => { const request = db.transaction(OUTBOX_STORE, 'readwrite').objectStore(OUTBOX_STORE).delete(id); request.onsuccess = () => resolve(); request.onerror = () => reject(request.error); }); }
