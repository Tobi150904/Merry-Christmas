/*! Local IndexedDB storage helper. */
(function (root) {
  'use strict';
  const STORE = 'preview';
  const KEY = 'config';
  const DB_NAME = 'ICD_Preview';

  function openDb() {
    return new Promise((resolve, reject) => {
      if (!root.indexedDB) {
        reject(new Error('IndexedDB không được hỗ trợ trên trình duyệt này.'));
        return;
      }
      const request = root.indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = event => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      };
      request.onsuccess = event => resolve(event.target.result);
      request.onerror = event => reject(event.target.error);
    });
  }

  root.IDBStorage = {
    save(value) {
      return openDb().then(db => new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).put(value, KEY);
        tx.oncomplete = () => { db.close(); resolve(); };
        tx.onerror = event => { db.close(); reject(event.target.error); };
      }));
    },
    load() {
      return openDb().then(db => new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, 'readonly');
        const request = tx.objectStore(STORE).get(KEY);
        request.onsuccess = event => resolve(event.target.result || null);
        request.onerror = event => reject(event.target.error);
        tx.oncomplete = () => db.close();
      }));
    },
    clear() {
      return openDb().then(db => new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).delete(KEY);
        tx.oncomplete = () => { db.close(); resolve(); };
        tx.onerror = event => { db.close(); reject(event.target.error); };
      }));
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
