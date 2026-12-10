// Fragment negatywny: indexedDB poza warstwą danych (AGENTS, HAK-047).
export const request = indexedDB.open('yoink');
export const other = globalThis.indexedDB.open('yoink');
