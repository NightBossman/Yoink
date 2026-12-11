// Paczka pomiarowa uruchamiana w karcie dodatku wczytanego do Firefoksa (WD-09, D-0062): generator wypełnia bazę dodatku
// skalą testową wprost do magazynów, przebudowa z warstwy danych liczy podsumowania jak po imporcie, a liczniki czyta ta
// sama funkcja co dodatek. Buduje ją test pomiaru (counters.test.ts); do paczki dodatku nie trafia.
import { createConnection, type YoinkDatabase } from '@/data/connection';
import { continueRebuild, requestSummariesRebuild } from '@/data/rebuild';
import type { YoinkSchema } from '@/data/schema';
import { readCounters, type Counters } from '@/data/summaries';
import { installFakeClock } from '../support/clock';
import { generateLibrary, TEST_SCALE } from '../support/generator';

const SEED = 20_261_211;
const END_AT = '2026-12-10T21:00:00+01:00';
const CHUNK = 5_000;

/** Wynik wypełnienia bazy: liczby rekordów i czasy kroków w milisekundach. */
export interface FillResult {
  snippets: number;
  journal: number;
  summaries: number;
  generateMs: number;
  writeMs: number;
  rebuildMs: number;
}

/** Czasy odczytu liczników w milisekundach: na otwartym połączeniu i z otwarciem nowego, jak przy starcie okienka. */
export interface CounterTimes {
  counters: Counters;
  warm: number[];
  fresh: number[];
}

let database: YoinkDatabase | null = null;

async function writeAll<Store extends 'snippets' | 'journal'>(
  db: YoinkDatabase,
  store: Store,
  records: readonly YoinkSchema[Store]['value'][],
): Promise<void> {
  for (let start = 0; start < records.length; start += CHUNK) {
    const tx = db.transaction(store, 'readwrite');
    const puts = records.slice(start, start + CHUNK).map((record) => tx.store.put(record));
    await Promise.all([...puts, tx.done]);
  }
}

/** Wypełnia bazę dodatku skalą testową i przebudowuje podsumowania; zegar zostaje na ostatniej chwili danych. */
async function fill(): Promise<FillResult> {
  installFakeClock(END_AT, 'Europe/Warsaw');
  const started = performance.now();
  const library = generateLibrary({ seed: SEED, ...TEST_SCALE, endAt: END_AT });
  const generated = performance.now();
  database = await createConnection().open();
  await writeAll(database, 'snippets', library.snippets);
  await writeAll(database, 'journal', library.journal);
  const written = performance.now();
  await requestSummariesRebuild(database, 'import');
  await continueRebuild(database);
  const rebuilt = performance.now();
  return {
    snippets: await database.count('snippets'),
    journal: await database.count('journal'),
    summaries: await database.count('dailySummaries'),
    generateMs: generated - started,
    writeMs: written - generated,
    rebuildMs: rebuilt - written,
  };
}

async function timed(work: () => Promise<unknown>): Promise<number> {
  const started = performance.now();
  await work();
  return performance.now() - started;
}

/** Mierzy `runs` odczytów trzech liczników na otwartym połączeniu i tyle samo z otwarciem nowego połączenia. */
async function measureCounters(runs: number): Promise<CounterTimes> {
  if (database === null) throw new Error('Najpierw fill().');
  const db = database;
  const warm: number[] = [];
  const fresh: number[] = [];
  for (let run = 0; run < runs; run += 1) warm.push(await timed(() => readCounters(db, 0)));
  for (let run = 0; run < runs; run += 1) {
    const connection = createConnection();
    fresh.push(await timed(async () => readCounters(await connection.open(), 0)));
    connection.close();
  }
  return { counters: await readCounters(db, 0), warm, fresh };
}

(globalThis as Record<string, unknown>).yoinkMeasure = { fill, measureCounters };
