// Kroki migracji bazy: krok o indeksie n przenosi bazę z wersji n do n+1, więc wersja bazy to liczba kroków (DN-09).
// Kroki działają na bazie bez typów schematu, bo opisują bazę z przeszłości, a nie dzisiejszą; istniejącego kroku
// nigdy się nie zmienia, nowy dopisuje się na końcu razem z przykładem poprzedniej wersji (TE-08).
import type { IDBPDatabase, IDBPTransaction } from 'idb';

/** Baza w trakcie migracji, bez typów dzisiejszego schematu. */
export type MigratingDatabase = IDBPDatabase;

/** Transakcja zmiany wersji, w której idą wszystkie kroki jednej migracji. */
export type MigrationTransaction = IDBPTransaction<unknown, string[], 'versionchange'>;

/** Krok migracji; czeka wyłącznie na żądania transakcji zmiany wersji, bo inaczej ta zatwierdzi się w połowie (DN-07). */
export type MigrationStep = (db: MigratingDatabase, tx: MigrationTransaction) => Promise<void> | void;

const SNIPPET_INDEXES = ['savedAt', 'day', 'site', 'siteFamily', 'lang', 'kind', 'toExplore'] as const;
const JOURNAL_INDEXES = ['at', 'day', 'snippetId'] as const;

/** Wersja 1: magazyny i indeksy z DN-02. */
function createStores(db: MigratingDatabase): void {
  const snippets = db.createObjectStore('snippets', { keyPath: 'id' });
  for (const field of SNIPPET_INDEXES) snippets.createIndex(field, field);
  snippets.createIndex('captureToggle', ['pageUrl', 'toggleKey']);
  snippets.createIndex('wordForms', 'wordForms', { multiEntry: true });
  const journal = db.createObjectStore('journal', { keyPath: 'id' });
  for (const field of JOURNAL_INDEXES) journal.createIndex(field, field);
  db.createObjectStore('dailySummaries', { keyPath: 'day' });
  db.createObjectStore('viewState');
  db.createObjectStore('meta');
}

/** Wszystkie kroki migracji od pustej bazy, po kolei. */
export const MIGRATIONS: readonly MigrationStep[] = [createStores];

/** Wersja bazy, której oczekuje ten kod: liczba kroków migracji (DN-01, DN-09). */
export const SCHEMA_VERSION = MIGRATIONS.length;
