// Everything lives on this phone, in IndexedDB.
// Adding ?test to the address uses a separate practice database, so tests never touch real cars.
export const testing = new URLSearchParams(location.search).has('test');
let opening;

function open() {
  opening ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(testing ? 'car-profit-test' : 'car-profit', 2);
    req.onupgradeneeded = () => {
      // Adds only what is missing, so cars saved by an older version stay.
      for (const store of ['cars', 'contacts', 'settings']) {
        if (!req.result.objectStoreNames.contains(store)) req.result.createObjectStore(store, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => {
      // Lets a newer version of the app, open in another window, update the database.
      req.result.onversionchange = () => { req.result.close(); opening = undefined; };
      resolve(req.result);
    };
    req.onerror = () => { opening = undefined; reject(req.error); };
  });
  return opening;
}

// Swaps in a whole backup. It is one step: either all of it is saved or nothing changes.
export async function replaceAll(data) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(Object.keys(data), 'readwrite');
    for (const [store, items] of Object.entries(data)) {
      tx.objectStore(store).clear();
      for (const item of items) tx.objectStore(store).put(item);
    }
    tx.oncomplete = resolve;
    tx.onerror = tx.onabort = () => reject(tx.error);
  });
}

async function run(store, mode, action) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, mode);
    const req = action(tx.objectStore(store));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = tx.onabort = () => reject(tx.error);
  });
}

export const getAll = (store) => run(store, 'readonly', (s) => s.getAll());
export const getOne = (store, id) => run(store, 'readonly', (s) => s.get(id));
export const put = (store, item) => run(store, 'readwrite', (s) => s.put(item));
export const remove = (store, id) => run(store, 'readwrite', (s) => s.delete(id));
export const newId = () => Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
