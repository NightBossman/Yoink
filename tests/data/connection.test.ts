// Testy połączenia z bazą: schemat z DN-02 od zera, migracja ze sztucznej wersji bez utraty rekordów, migracja od
// dowolnej wersji, cofnięcie nieudanej migracji, druga karta po `versionchange` i stany zamiast wiszenia (DN-09, TE-08).
import { openDB } from 'idb';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createConnection, type Connection } from '@/data/connection';
import { MIGRATIONS, SCHEMA_VERSION, type MigrationStep } from '@/data/migrations';
import type { DataProblem } from '@/data/problems';
import { DB_NAME, type SnippetRecord } from '@/data/schema';
import { addTally, emptyTally, summarize } from '@/data/summaries';
import { subscribe } from '@/messages/bus';
import { useBrowserMock } from '../support/browser';
import { installFakeClock, restoreSystemClock } from '../support/clock';
import {
  dumpDatabase,
  readSchema,
  resetIndexedDb,
  sampleJournalEntry,
  sampleSnippet,
  useFreshIndexedDb,
  type DatabaseDump,
} from '../support/database';

useFreshIndexedDb();
useBrowserMock();

const opened: Connection[] = [];

/** Połączenie zamykane po teście, żeby nie trzymało bazy następnemu. */
function connect(...args: Parameters<typeof createConnection>): Connection {
  const connection = createConnection(...args);
  opened.push(connection);
  return connection;
}

afterEach(() => {
  for (const connection of opened.splice(0)) connection.close();
  restoreSystemClock();
});

/** Sztuczna wersja 2: nowy indeks i przepisanie każdego wycinka z polem wyliczonym z istniejącego. */
const addLengthBucket: MigrationStep = async (_db, tx) => {
  const store = tx.objectStore('snippets');
  store.createIndex('testBucket', 'testBucket');
  let cursor = await store.openCursor();
  while (cursor) {
    const value = cursor.value as SnippetRecord;
    await cursor.update({ ...value, testBucket: value.charCount > 7 ? 'long' : 'short' });
    cursor = await cursor.continue();
  }
};

/** Sztuczna wersja 3: nowy magazyn. */
const addTestStore: MigrationStep = (db) => {
  db.createObjectStore('testStore', { keyPath: 'id' });
};

/** Baza w wersji 1 z wycinkami, wpisami dziennika i rekordami w pozostałych magazynach. */
async function seedVersion1(): Promise<DatabaseDump> {
  const connection = createConnection();
  const db = await connection.open();
  const tx = db.transaction(['snippets', 'journal', 'dailySummaries', 'viewState', 'meta'], 'readwrite');
  const snippets = [sampleSnippet(1), sampleSnippet(2, { toExplore: 1 }), sampleSnippet(12, { kind: 'fragment' })];
  const entries = snippets.map((snippet, i) => sampleJournalEntry(i, snippet));
  for (const snippet of snippets) await tx.objectStore('snippets').put(snippet);
  for (const entry of entries) await tx.objectStore('journal').put(entry);
  const allTime = emptyTally();
  for (const summary of summarize(entries)) {
    await tx.objectStore('dailySummaries').put(summary);
    addTally(allTime, summary);
  }
  await tx.objectStore('viewState').put('bag', 'lastView');
  await tx.objectStore('meta').put(allTime, 'allTime');
  await tx.done;
  connection.close();
  return dumpDatabase();
}

describe('schemat bazy', () => {
  it('otwiera bazę od zera z magazynami i indeksami z DN-02', async () => {
    const migrated = vi.fn();
    subscribe('databaseMigrated', migrated);
    const db = await connect().open();

    expect(db.name).toBe('yoink');
    expect(db.version).toBe(SCHEMA_VERSION);
    expect(migrated).not.toHaveBeenCalled();
    const plain = (name: string, keyPath: string | string[] = name) => ({
      name,
      keyPath,
      unique: false,
      multiEntry: false,
    });
    expect(await readSchema()).toEqual({
      version: 1,
      stores: [
        { name: 'dailySummaries', keyPath: 'day', autoIncrement: false, indexes: [] },
        {
          name: 'journal',
          keyPath: 'id',
          autoIncrement: false,
          indexes: [plain('at'), plain('day'), plain('snippetId')],
        },
        { name: 'meta', keyPath: null, autoIncrement: false, indexes: [] },
        {
          name: 'snippets',
          keyPath: 'id',
          autoIncrement: false,
          indexes: [
            plain('captureToggle', ['pageUrl', 'toggleKey']),
            plain('day'),
            plain('kind'),
            plain('lang'),
            plain('savedAt'),
            plain('site'),
            plain('siteFamily'),
            plain('toExplore'),
            { name: 'wordForms', keyPath: 'wordForms', unique: false, multiEntry: true },
          ],
        },
        { name: 'viewState', keyPath: null, autoIncrement: false, indexes: [] },
      ],
    });
  });

  it('znajduje wycinek po indeksie przełącznika, formie słowa i fladze zapisanej jako 1', async () => {
    const db = await connect().open();
    const flagged = sampleSnippet(1, { toExplore: 1, wordForms: ['próbka1', 'próbki1'] });
    await db.put('snippets', flagged);
    await db.put('snippets', sampleSnippet(2));
    // Wartość logiczna nie jest kluczem IndexedDB, więc taki rekord w ogóle nie trafia do indeksu (HAK-075).
    await db.put('snippets', { ...sampleSnippet(3), toExplore: true } as unknown as SnippetRecord);

    expect(await db.getAllKeysFromIndex('snippets', 'captureToggle', [flagged.pageUrl, 'próbka1'])).toEqual([
      flagged.id,
    ]);
    expect(await db.getAllKeysFromIndex('snippets', 'wordForms', 'próbki1')).toEqual([flagged.id]);
    expect(await db.getAllKeysFromIndex('snippets', 'toExplore', 1)).toEqual([flagged.id]);
    expect(await db.countFromIndex('snippets', 'toExplore')).toBe(2);
  });
});

describe('migracje', () => {
  it('przechodzi sztuczną migrację z wersji 1 bez utraty rekordów i ogłasza ją po zatwierdzeniu', async () => {
    const before = await seedVersion1();
    installFakeClock('2026-12-10T12:00:00+01:00', 'Europe/Warsaw');
    const migrated = vi.fn();
    subscribe('databaseMigrated', migrated);

    const db = await connect({ migrations: [...MIGRATIONS, addLengthBucket] }).open();

    expect(db.version).toBe(2);
    expect(migrated).toHaveBeenCalledExactlyOnceWith({
      kind: 'databaseMigrated',
      at: '2026-12-10T12:00:00+01:00',
      fromVersion: 1,
      toVersion: 2,
    });
    const after = await dumpDatabase();
    const expected = before.stores.map((store) =>
      store.name !== 'snippets'
        ? store
        : {
            name: store.name,
            records: store.records.map(({ key, value }) => {
              const snippet = value as SnippetRecord;
              return { key, value: { ...snippet, testBucket: snippet.charCount > 7 ? 'long' : 'short' } };
            }),
          },
    );
    expect(after).toEqual({ version: 2, stores: expected });
    const snippets = (await readSchema()).stores.find((store) => store.name === 'snippets');
    expect(snippets?.indexes.map((index) => index.name)).toContain('testBucket');
  });

  it('dochodzi do bieżącej wersji z każdej wcześniejszej, wykonując tylko brakujące kroki', async () => {
    const steps = [...MIGRATIONS, addLengthBucket, addTestStore].map((step) => vi.fn(step));
    const upTo = (version: number) => connect({ migrations: steps.slice(0, version) }).open();
    const calls = () => steps.map((step) => step.mock.calls.length);

    (await upTo(3)).close();
    expect(calls()).toEqual([1, 1, 1]);

    resetIndexedDb();
    (await upTo(1)).close();
    (await upTo(3)).close();
    expect(calls()).toEqual([2, 2, 2]);

    resetIndexedDb();
    (await upTo(2)).close();
    (await upTo(3)).close();
    expect(calls()).toEqual([3, 3, 3]);
    const schema = await readSchema();
    expect(schema.version).toBe(3);
    expect(schema.stores.map((store) => store.name)).toContain('testStore');
  });

  it('nieudana migracja zostawia bazę w poprzedniej wersji, nietkniętą, i zgłasza migrationFailed', async () => {
    const before = await seedVersion1();
    const schemaBefore = await readSchema();
    const failsHalfway: MigrationStep = async (db, tx) => {
      await addLengthBucket(db, tx);
      db.createObjectStore('testStore');
      throw new Error('krok testowy przerwany');
    };

    await expect(connect({ migrations: [...MIGRATIONS, failsHalfway] }).open()).rejects.toMatchObject({
      name: 'DataError',
      problem: { kind: 'migrationFailed', errorName: 'Error' },
    });

    expect(await readSchema()).toEqual(schemaBefore);
    expect(await dumpDatabase()).toEqual(before);
  });

  // Krok czeka na koniec własnej transakcji, bo licznik czasu w fake-indexeddb wraca raz przed nim, raz po nim (WAR-062).
  it.each([
    ['zapisem', true],
    ['zakończeniem', false],
  ])('krok, który czeka poza bazą, przed %s kończy się błędem transactionInactive', async (_name, writesAfter) => {
    await seedVersion1();
    const waitsOutside: MigrationStep = async (_db, tx) => {
      await tx.done;
      if (writesAfter) await tx.objectStore('meta').put(1, 'testKey');
    };

    await expect(connect({ migrations: [...MIGRATIONS, waitsOutside] }).open()).rejects.toMatchObject({
      problem: { kind: 'transactionInactive' },
    });
  });
});

describe('kilka kart', () => {
  it('starsza karta zamyka połączenie po versionchange i nie blokuje migracji w nowszej', async () => {
    const closed = vi.fn();
    const olderTab = connect({ onClosed: closed });
    await olderTab.open();
    const blocked = vi.fn();

    const db = await connect({ migrations: [...MIGRATIONS, addLengthBucket], onBlocked: blocked }).open();

    expect(db.version).toBe(2);
    expect(blocked).not.toHaveBeenCalled();
    expect(closed).toHaveBeenCalledOnce();
    await expect(olderTab.open()).rejects.toMatchObject({
      problem: { kind: 'databaseNewer', errorName: 'VersionError' },
    });
  });

  it('połączenie, które się nie zamyka, daje stan databaseBlocked, a migracja rusza po jego zamknięciu', async () => {
    await seedVersion1();
    const stale = await openDB(DB_NAME);
    const { promise: blockedReport, resolve: reportBlocked } = Promise.withResolvers<DataProblem>();

    const opening = connect({ migrations: [...MIGRATIONS, addLengthBucket], onBlocked: reportBlocked }).open();

    expect(await blockedReport).toEqual({ kind: 'databaseBlocked', errorName: null });
    stale.close();
    expect((await opening).version).toBe(2);
  });

  it('daje to samo połączenie przy kolejnych wywołaniach, a po zamknięciu otwiera nowe', async () => {
    const connection = connect();
    const first = await connection.open();

    expect(await connection.open()).toBe(first);
    connection.close();
    const second = await connection.open();
    expect(second).not.toBe(first);
    expect(await second.count('snippets')).toBe(0);
  });
});
