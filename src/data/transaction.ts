// Pomocnik transakcji: otwiera transakcję na podanych magazynach, czeka na jej zatwierdzenie i zamienia błędy na DataError.
// Praca w transakcji czeka tylko na jej własne żądania. Transakcja zatwierdzona, zanim praca się skończyła, znaczy, że
// praca czekała na coś spoza bazy, i kończy się błędem `transactionInactive` zamiast cichego zapisu w połowie (HAK-048).
// Zasady: DN-04, DN-06, DN-07.
import type { IDBPDatabase, IDBPTransaction, StoreNames } from 'idb';
import { toDataError, DataError } from './problems';
import type { YoinkSchema } from './schema';

/** Lista magazynów transakcji; tylko te, których praca dotyczy (DN-07). */
export type StoreList = readonly StoreNames<YoinkSchema>[];

/** Transakcja dostępna dla pracy: bez `done`, bo na zatwierdzenie czeka pomocnik, a nie praca. */
export type TransactionScope<Stores extends StoreList, Mode extends IDBTransactionMode> = Omit<
  IDBPTransaction<YoinkSchema, Stores, Mode>,
  'done'
>;

/** Koniec transakcji: zatwierdzona (`early`, gdy praca jeszcze trwała) albo przerwana błędem. */
type TransactionEnd = { committed: true; early: boolean } | { committed: false; error: unknown };

/** Transakcja zatwierdziła się, zanim praca się skończyła, bo praca czekała na coś spoza bazy (DN-07). */
export const PREMATURE_COMMIT = { kind: 'transactionInactive', errorName: null } as const;

/** Przerywa transakcję, chyba że już się skończyła; wtedy nie ma czego cofać. */
export function abortQuietly(tx: { abort(): void }): void {
  try {
    tx.abort();
  } catch {
    // Transakcja zatwierdzona albo przerwana wcześniej.
  }
}

/**
 * Wykonuje pracę w jednej transakcji i zwraca jej wynik dopiero po zatwierdzeniu (HAK-049). Wyjątek pracy albo żądania
 * cofa całą transakcję. Rzuca wyłącznie `DataError`.
 */
export async function inTransaction<const Stores extends StoreList, Mode extends IDBTransactionMode, Result>(
  db: IDBPDatabase<YoinkSchema>,
  stores: Stores,
  mode: Mode,
  work: (tx: TransactionScope<Stores, Mode>) => Promise<Result>,
): Promise<Result> {
  let tx: IDBPTransaction<YoinkSchema, Stores, Mode>;
  try {
    tx = db.transaction(stores, mode);
  } catch (error) {
    throw toDataError(error, 'databaseUnavailable');
  }
  let working = true;
  const ended: Promise<TransactionEnd> = tx.done.then(
    () => ({ committed: true, early: working }),
    (error: unknown) => ({ committed: false, error }),
  );
  let result: Result;
  try {
    result = await work(tx);
  } catch (error) {
    working = false;
    abortQuietly(tx);
    const end = await ended;
    // Żądanie w zakończonej transakcji daje `InvalidStateError` albo `TransactionInactiveError`; przyczyna jest jedna.
    if (end.committed && end.early) throw new DataError(PREMATURE_COMMIT, { cause: error });
    throw toDataError(error, 'operationFailed');
  }
  working = false;
  const end = await ended;
  if (!end.committed) throw toDataError(end.error, 'operationFailed');
  if (end.early) throw new DataError(PREMATURE_COMMIT);
  return result;
}
