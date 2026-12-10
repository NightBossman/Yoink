// Błędy bazy zamienione na problemy z rodzajem i opisem dla wskaźnika stanu i diagnostyki. Problem niesie nazwę błędu
// z przeglądarki, ale nigdy treści wycinków (DN-12). Zasady: DN-06, DN-09, HAK-048.
import { TEXTS } from '@/i18n/texts';

/** Rodzaj problemu z danymi; nazwy pokrywają się z przyczynami stanu wskaźnika z planu zdarzeń (ZDARZENIA). */
export type DataProblemKind =
  | 'diskFull'
  | 'databaseUnavailable'
  | 'databaseBlocked'
  | 'databaseNewer'
  | 'migrationFailed'
  | 'transactionInactive'
  | 'operationFailed';

/** Problem z danymi: rodzaj i nazwa błędu z przeglądarki, np. `QuotaExceededError`, bez jego komunikatu. */
export interface DataProblem {
  kind: DataProblemKind;
  errorName: string | null;
}

/** Wyjątek warstwy danych; każda jej funkcja rzuca tylko takie, z problemem do pokazania w diagnostyce. */
export class DataError extends Error {
  readonly problem: DataProblem;

  constructor(problem: DataProblem, options?: ErrorOptions) {
    super(problem.errorName === null ? problem.kind : `${problem.kind} (${problem.errorName})`, options);
    this.name = 'DataError';
    this.problem = problem;
  }
}

/** Nazwa błędu z przeglądarki albo z kodu, np. `ConstraintError`; `null`, gdy wyjątek nie jest błędem. */
function errorName(error: unknown): string | null {
  if (typeof error !== 'object' || error === null || !('name' in error)) return null;
  return typeof error.name === 'string' ? error.name : null;
}

/** Zamienia dowolny wyjątek na `DataError`; brak miejsca i nieaktywna transakcja mają własne rodzaje. */
export function toDataError(error: unknown, fallback: DataProblemKind): DataError {
  if (error instanceof DataError) return error;
  const name = errorName(error);
  const kind =
    name === 'QuotaExceededError' ? 'diskFull' : name === 'TransactionInactiveError' ? 'transactionInactive' : fallback;
  return new DataError({ kind, errorName: name }, { cause: error });
}

/** Opis problemu dla właściciela, z tekstów interfejsu. */
export function describeDataProblem(problem: DataProblem): string {
  const descriptions: Readonly<Record<DataProblemKind, string>> = TEXTS.dataProblems;
  return descriptions[problem.kind];
}
