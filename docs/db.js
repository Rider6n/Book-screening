// Archivio locale (IndexedDB): libri, paragrafi e file originali restano sul dispositivo.
const NAME = 'libreria';
let dbp;

function open() {
  if (!dbp) {
    dbp = new Promise((resolve, reject) => {
      const r = indexedDB.open(NAME, 1);
      r.onupgradeneeded = () => {
        const d = r.result;
        d.createObjectStore('books', { keyPath: 'id' });
        const c = d.createObjectStore('chunks', { keyPath: ['bookId', 'i'] });
        c.createIndex('book', 'bookId');
        d.createObjectStore('files', { keyPath: 'id' });
        d.createObjectStore('settings', { keyPath: 'key' });
      };
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    });
  }
  return dbp;
}

function req(r) {
  return new Promise((resolve, reject) => { r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); });
}

async function store(name, mode = 'readonly') {
  return (await open()).transaction(name, mode).objectStore(name);
}

function done(tx) {
  return new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onerror = () => reject(tx.error); tx.onabort = () => reject(tx.error); });
}

export const db = {
  async books() { return req((await store('books')).getAll()); },
  async putBook(b) { return req((await store('books', 'readwrite')).put(b)); },
  async chunksOf(bookId) { return req((await store('chunks')).index('book').getAll(bookId)); },
  async allChunks() { return req((await store('chunks')).getAll()); },
  async putChunks(list) {
    const tx = (await open()).transaction('chunks', 'readwrite');
    const s = tx.objectStore('chunks');
    for (const c of list) s.put(c);
    return done(tx);
  },
  async putFile(id, blob, name) { return req((await store('files', 'readwrite')).put({ id, blob, name })); },
  async file(id) { return req((await store('files')).get(id)); },
  async deleteFile(id) { return req((await store('files', 'readwrite')).delete(id)); },
  // quali libri hanno il file salvato sul dispositivo, e quanto pesa
  async fileInfo() { return (await req((await store('files')).getAll())).map((f) => ({ id: f.id, size: f.blob?.size || 0 })); },
  async deleteBook(id) {
    const tx = (await open()).transaction(['books', 'chunks', 'files'], 'readwrite');
    tx.objectStore('books').delete(id);
    tx.objectStore('files').delete(id);
    tx.objectStore('chunks').delete(IDBKeyRange.bound([id, -Infinity], [id, Infinity]));
    return done(tx);
  },
  async getSetting(key, fallback) {
    const r = await req((await store('settings')).get(key));
    return r ? r.value : fallback;
  },
  async setSetting(key, value) { return req((await store('settings', 'readwrite')).put({ key, value })); },
  async clearAll() {
    const tx = (await open()).transaction(['books', 'chunks', 'files'], 'readwrite');
    ['books', 'chunks', 'files'].forEach((n) => tx.objectStore(n).clear());
    return done(tx);
  }
};
