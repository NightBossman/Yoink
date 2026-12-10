// Połączenie części dodatku z bazą Yoinka: otwarcie z migracją krok po kroku od zastanej wersji, zamknięcie, gdy nowsza
// wersja bazy czeka na otwarcie w innej karcie, i błędy otwarcia zamienione na problemy, zamiast wiszenia (HAK-050).
// Cała migracja idzie w jednej transakcji zmiany wersji, więc błąd kroku cofa ją w całości (HAK-076).
// Zasady: DN-01, DN-07, DN-09.
import { openDB, type IDBPDatabase } from 'idb';
import { now, type Timestamp } from '@/time';
import { MIGRATIONS, type MigratingDatabase, type MigrationStep, type MigrationTransaction } from './migrations';
import { DataError, toDataError, type DataProblem } from './problems';
import { DB_NAME, type YoinkSchema } from './schema';
import { abortQuietly, PREMATURE_COMMIT } from './transaction';

/** Otwarta baza Yoinka z typami schematu. */
export type YoinkDatabase = IDBPDatabase<YoinkSchema>;

/** Zdarzenie dodatku: baza otwarta nowszą wersją Yoinka przeszła migrację (ZDARZENIA). */
interface DatabaseMigrated {
  readonly kind: 'databaseMigrated';
  readonly at: Timestamp;
  readonly fromVersion: number;
  readonly toVersion: number;
}

/** Ustawienia połączenia; wywołania zwrotne zamieniają stany bazy na komunikaty, zamiast zostawiać je w ciszy. */
export interface ConnectionOptions {
  /** Kroki migracji; dodatek bierze `MIGRATIONS`, a testy dokładają sztuczne wersje schematu. */
  readonly migrations?: readonly MigrationStep[];
  /** Otwarcie czeka, aż starsze połączenie z innej karty zwolni bazę; żądania otwarcia nie da się wycofać, więc czeka dalej. */
  readonly onBlocked?: (problem: DataProblem) => void;
  /** Baza istniała w starszej wersji i przeszła migrację; wołane po zatwierdzeniu transakcji zmiany wersji. */
  readonly onMigrated?: (event: DatabaseMigrated) => void;
  /** Połączenie zamknięte, bo nowsza wersja bazy czeka na otwarcie albo przeglądarka je zerwała. */
  readonly onClosed?: () => void;
}

/** Jedno połączenie części dodatku z bazą. */
export interface Connection {
  /** Otwarta baza: pierwsze wywołanie ją otwiera, następne dają to samo połączenie; rzuca wyłącznie `DataError`. */
  open(): Promise<YoinkDatabase>;
  /** Zamyka połączenie; kolejne `open` otworzy nowe. */
  close(): void;
}

/** Przebieg migracji, ustawiany przez kroki w trakcie transakcji zmiany wersji. */
interface MigrationRun {
  fromVersion: number;
  running: boolean;
  failed: boolean;
  error: unknown;
  committedEarly: boolean;
}

/** Uruchamia kroki od wersji zastanej; błąd kroku przerywa transakcję, bo `idb` nie czeka na obietnicę migracji (HAK-076). */
function runMigration(
  steps: readonly MigrationStep[],
  db: MigratingDatabase,
  tx: MigrationTransaction,
  run: MigrationRun,
) {
  run.running = true;
  void tx.done.then(
    () => {
      run.committedEarly = run.running;
    },
    () => undefined,
  );
  void (async () => {
    try {
      for (const step of steps.slice(run.fromVersion)) await step(db, tx);
    } catch (error) {
      run.failed = true;
      run.error = error;
      abortQuietly(tx);
    } finally {
      run.running = false;
    }
  })();
}

/** Błąd otwarcia jako `DataError`: nieudana migracja, baza nowsza niż kod albo baza niedostępna. */
function openError(error: unknown, run: MigrationRun): DataError {
  if (run.failed) return toDataError(run.error, 'migrationFailed');
  if (error instanceof DOMException && error.name === 'VersionError') {
    return new DataError({ kind: 'databaseNewer', errorName: error.name }, { cause: error });
  }
  return toDataError(error, 'databaseUnavailable');
}

async function openDatabase(
  steps: readonly MigrationStep[],
  options: ConnectionOptions,
  onClose: () => void,
): Promise<YoinkDatabase> {
  const version = steps.length;
  const run: MigrationRun = { fromVersion: version, running: false, failed: false, error: null, committedEarly: false };
  let db: YoinkDatabase;
  try {
    db = await openDB<YoinkSchema>(DB_NAME, version, {
      upgrade: (database, oldVersion, _newVersion, tx) => {
        run.fromVersion = oldVersion;
        runMigration(steps, database as unknown as MigratingDatabase, tx as unknown as MigrationTransaction, run);
      },
      blocked: () => options.onBlocked?.({ kind: 'databaseBlocked', errorName: null }),
      blocking: (_currentVersion, _blockedVersion, event) => {
        (event.target as IDBDatabase | null)?.close();
        onClose();
      },
      terminated: onClose,
    });
  } catch (error) {
    throw openError(error, run);
  }
  // Krok padł, a transakcja i tak się zatwierdziła: przerwanie przyszło za późno, bo krok czekał poza bazą.
  if (run.committedEarly || run.failed) {
    db.close();
    throw new DataError(PREMATURE_COMMIT, { cause: run.error });
  }
  if (run.fromVersion > 0 && run.fromVersion < version) {
    options.onMigrated?.({ kind: 'databaseMigrated', at: now().at, fromVersion: run.fromVersion, toVersion: version });
  }
  return db;
}

/** Tworzy połączenie, które otwiera bazę dopiero przy pierwszym użyciu. */
export function createConnection(options: ConnectionOptions = {}): Connection {
  const steps = options.migrations ?? MIGRATIONS;
  let opening: Promise<YoinkDatabase> | null = null;

  const forget = (): void => {
    opening = null;
    options.onClosed?.();
  };

  return {
    open() {
      if (opening === null) {
        const attempt = openDatabase(steps, options, forget);
        opening = attempt;
        void attempt.then(undefined, () => {
          if (opening === attempt) opening = null;
        });
        return attempt;
      }
      return opening;
    },
    close() {
      const current = opening;
      opening = null;
      void current?.then(
        (db) => {
          db.close();
        },
        () => undefined,
      );
    },
  };
}
