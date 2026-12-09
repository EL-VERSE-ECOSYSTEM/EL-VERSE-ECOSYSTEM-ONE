type QueuedMessage = { id: string; url: string; method: 'POST'; body: unknown; createdAt: number };

const databaseName = 'elverse-offline-outbox';
const storeName = 'messages';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName, { keyPath: 'id' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/** Queue only explicitly opted-in chat message writes; never queue payments or account changes. */
export async function queueChatMessage(url: string, body: unknown): Promise<void> {
  if (!url.startsWith('/v1/') || !url.includes('/messages')) throw new Error('Only chat message endpoints can be queued.');
  const db = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).add({ id: crypto.randomUUID(), url, method: 'POST', body, createdAt: Date.now() } satisfies QueuedMessage);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
  const registration = await navigator.serviceWorker.ready;
  if ('sync' in registration) await (registration as ServiceWorkerRegistration & { sync: { register(tag: string): Promise<void> } }).sync.register('elverse-chat-outbox');
}
