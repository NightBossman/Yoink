// Fragment negatywny: biblioteka idb poza warstwą danych (DN-01, HAK-047).
import { openDB } from 'idb';

export const db = openDB('yoink');
export const later = import('idb');
