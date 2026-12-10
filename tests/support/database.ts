// Baza w pamięci dla testów warstwy danych (fake-indexeddb, TE-04): świeża przed każdym testem, z odczytem schematu
// i całej zawartości do porównań przed migracją i po niej (TE-08), podglądem zapytań, który mówi, których magazynów
// dotknęła operacja, oraz sztucznymi rekordami bez prawdziwych danych.
import 'fake-indexeddb/auto';
import { IDBDatabase, IDBFactory, IDBIndex, IDBObjectStore } from 'fake-indexeddb';
import { openDB } from 'idb';
import { beforeEach, vi } from 'vitest';
import { DB_NAME, type JournalEntryRecord, type SnippetRecord } from '@/data/schema';

/** Indeks magazynu tak, jak go widzi przeglądarka. */
interface IndexShape {
  name: string;
  keyPath: string | string[];
  unique: boolean;
  multiEntry: boolean;
}

/** Magazyn z kluczem i indeksami, posortowanymi po nazwie. */
interface StoreShape {
  name: string;
  keyPath: string | string[] | null;
  autoIncrement: boolean;
  indexes: IndexShape[];
}

/** Rekord magazynu razem z kluczem, także dla magazynów z kluczem podawanym przy zapisie. */
interface StoredRecord {
  key: IDBValidKey;
  value: unknown;
}

/** Zawartość bazy: wersja i rekordy każdego magazynu po kolei kluczy. */
export interface DatabaseDump {
  version: number;
  stores: { name: string; records: StoredRecord[] }[];
}

/** Podstawia pustą bazę w pamięci, jak w świeżym profilu. */
export function resetIndexedDb(): void {
  globalThis.indexedDB = new IDBFactory();
}

/** Przed każdym testem pliku podstawia pustą bazę w pamięci. */
export function useFreshIndexedDb(): void {
  beforeEach(resetIndexedDb);
}

/** Schemat bazy Yoinka: wersja, magazyny i indeksy. */
export async function readSchema(): Promise<{ version: number; stores: StoreShape[] }> {
  const db = await openDB(DB_NAME);
  const names = [...db.objectStoreNames].sort();
  const tx = db.transaction(names, 'readonly');
  const stores = names.map((name) => {
    const store = tx.objectStore(name);
    const indexes = [...store.indexNames].sort().map((indexName) => {
      const { keyPath, unique, multiEntry } = store.index(indexName);
      return { name: indexName, keyPath, unique, multiEntry };
    });
    return { name, keyPath: store.keyPath, autoIncrement: store.autoIncrement, indexes };
  });
  await tx.done;
  db.close();
  return { version: db.version, stores };
}

/** Cała zawartość bazy Yoinka, przez osobne połączenie, jak z innej karty. */
export async function dumpDatabase(): Promise<DatabaseDump> {
  const db = await openDB(DB_NAME);
  const stores = [];
  for (const name of [...db.objectStoreNames].sort()) {
    const keys = await db.getAllKeys(name);
    const values = await db.getAll(name);
    stores.push({ name, records: keys.map((key, i) => ({ key, value: values[i] as unknown })) });
  }
  db.close();
  return { version: db.version, stores };
}

/** Podgląd zapytań: zakresy transakcji i magazyny albo indeksy, których dotknęły żądania. */
export interface QueryLog {
  /** Magazyny każdej otwartej transakcji. */
  transactions: string[][];
  /** Magazyny i indeksy (`magazyn.indeks`) każdego żądania, po kolei. */
  requests: string[];
}

const STORE_REQUESTS = [
  'add',
  'clear',
  'count',
  'delete',
  'get',
  'getAll',
  'getAllKeys',
  'getKey',
  'openCursor',
  'put',
];
const INDEX_REQUESTS = ['count', 'get', 'getAll', 'getAllKeys', 'getKey', 'openCursor', 'openKeyCursor'];

/** Zapisuje zapytania do bazy w pamięci w czasie pracy `work`, przez podsłuch metod z fake-indexeddb. */
export async function watchQueries(work: () => Promise<unknown>): Promise<QueryLog> {
  const log: QueryLog = { transactions: [], requests: [] };
  const transaction = vi.spyOn(IDBDatabase.prototype, 'transaction');
  const spies = [
    ...STORE_REQUESTS.map((name) => ({ spy: vi.spyOn(IDBObjectStore.prototype, name as 'get'), index: false })),
    ...INDEX_REQUESTS.map((name) => ({ spy: vi.spyOn(IDBIndex.prototype, name as 'get'), index: true })),
  ];
  try {
    await work();
  } finally {
    log.transactions = transaction.mock.calls.map(([stores]) => (typeof stores === 'string' ? [stores] : [...stores]));
    const calls = spies.flatMap(({ spy, index }) =>
      spy.mock.contexts.map((context, i) => ({
        order: spy.mock.invocationCallOrder[i] ?? 0,
        name: index
          ? `${(context as IDBIndex).objectStore.name}.${(context as IDBIndex).name}`
          : (context as IDBObjectStore).name,
      })),
    );
    log.requests = calls.sort((a, b) => a.order - b.order).map((call) => call.name);
    transaction.mockRestore();
    for (const { spy } of spies) spy.mockRestore();
  }
  return log;
}

/** Identyfikator w kształcie UUID z numerem rekordu na końcu, jak w przykładach FORMATÓW. */
export function sampleId(n: number): string {
  return `0b7a6e00-0000-4000-8000-${String(n).padStart(12, '0')}`;
}

/** Sztuczny wycinek numer `n`; pola można nadpisać. */
export function sampleSnippet(n: number, overrides: Partial<SnippetRecord> = {}): SnippetRecord {
  const word = `próbka${String(n)}`;
  return {
    id: sampleId(n),
    kind: 'word',
    markdown: word,
    plainText: word,
    toggleKey: word,
    context: `Zdanie testowe ze słowem ${word}.`,
    charCount: word.length,
    site: 'pl.wikipedia.org',
    siteFamily: 'wikipedia.org',
    siteName: 'Wikipedia',
    pageUrl: `https://pl.wikipedia.org/wiki/Strona_${String(n)}`,
    pageTitle: `Strona ${String(n)}`,
    lang: 'pl',
    textFragmentUrl: `https://pl.wikipedia.org/wiki/Strona_${String(n)}#:~:text=${word}`,
    siteIcon: null,
    fallbackCapture: false,
    savedAt: '2026-12-02T14:05:00+01:00',
    timeZone: 'Europe/Warsaw',
    day: '2026-12-02',
    updatedAt: '2026-12-02T14:05:00+01:00',
    note: null,
    toExplore: 0,
    highlightDisabled: false,
    ...overrides,
  };
}

/** Sztuczny wpis dziennika numer `n` o zgarnięciu wycinka `snippet`. */
export function sampleJournalEntry(n: number, snippet: SnippetRecord): JournalEntryRecord {
  return {
    id: sampleId(1000 + n),
    type: 'capture',
    at: snippet.savedAt,
    timeZone: snippet.timeZone,
    day: snippet.day,
    snippetId: snippet.id,
    site: snippet.site,
    siteFamily: snippet.siteFamily,
    kind: snippet.kind,
    lang: snippet.lang,
    charCount: snippet.charCount,
  };
}
