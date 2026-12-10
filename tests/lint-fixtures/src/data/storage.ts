// Fragment negatywny: browser.storage w warstwie danych, ale poza modułem ustawień (DN-10); indexedDB tu wolno.
export const database = indexedDB.open('yoink');
export const settings = browser.storage.local.get();
const { storage } = chrome;
export const legacy = storage;
