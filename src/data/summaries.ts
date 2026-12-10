// Podsumowania dzienne i liczniki: dodanie wpisu dziennika do podsumowania dnia i do sumy „Od początku”, ta sama
// arytmetyka przy zapisie faktu i przy przebudowie, oraz odczyt trzech liczników okienka z samych podsumowań,
// bez dziennika (WD-08). Grupy stoją w stałej kolejności, więc przebudowa daje rekord identyczny z przyrostowym.
// Zasady: DN-05, DN-11.
import { calendarNow, type DayKey } from '@/time';
import type { YoinkDatabase } from './connection';
import { readMeta } from './meta';
import type { DailySummaryRecord, JournalEntryRecord, SummaryGroup, Tally } from './schema';
import { inTransaction } from './transaction';

/** Trzy liczniki okienka: liczby zgarnięć (DN-05). */
export interface Counters {
  today: number;
  month: number;
  allTime: number;
  /** Trwa przebudowa: liczniki pokazują stan sprzed niej (DN-11). */
  rebuilding: boolean;
}

/** Pole liczby dla rodzaju wpisu. */
const COUNT_FIELD = { capture: 'captures', delete: 'deletes', restore: 'restores' } as const;

/** Liczby bez żadnego faktu. */
export function emptyTally(): Tally {
  return { captures: 0, deletes: 0, restores: 0, chars: 0 };
}

/** Podsumowanie dnia bez żadnego faktu. */
export function emptySummary(day: DayKey): DailySummaryRecord {
  return { day, ...emptyTally(), groups: [] };
}

/** Dolicza wpis: jeden fakt jego rodzaju, a przy zgarnięciu także znaki (usunięcie niczego nie odejmuje, DN-05). */
export function countEntry(tally: Tally, entry: JournalEntryRecord): void {
  tally[COUNT_FIELD[entry.type]] += 1;
  if (entry.type === 'capture') tally.chars += entry.charCount;
}

/** Dodaje liczby `source` do `target`. */
export function addTally(target: Tally, source: Tally): void {
  target.captures += source.captures;
  target.deletes += source.deletes;
  target.restores += source.restores;
  target.chars += source.chars;
}

/** Porządek tekstów po jednostkach kodu, z brakiem języka przed każdym językiem. */
function compareText(a: string | null, b: string | null): number {
  if (a === b) return 0;
  if (a === null) return -1;
  if (b === null) return 1;
  return a < b ? -1 : 1;
}

/** Porządek grup: strona, rodzina, rodzaj, język. */
function compareGroups(a: SummaryGroup, b: JournalEntryRecord | SummaryGroup): number {
  return (
    compareText(a.site, b.site) ||
    compareText(a.siteFamily, b.siteFamily) ||
    compareText(a.kind, b.kind) ||
    compareText(a.lang, b.lang)
  );
}

/** Dolicza wpis do podsumowania jego dnia: do liczb dnia i do grupy wpisu, którą w razie potrzeby wstawia na miejsce. */
export function addToSummary(summary: DailySummaryRecord, entry: JournalEntryRecord): void {
  countEntry(summary, entry);
  const { groups } = summary;
  let index = groups.findIndex((group) => compareGroups(group, entry) >= 0);
  if (index === -1) index = groups.length;
  let group = groups[index];
  if (group === undefined || compareGroups(group, entry) !== 0) {
    const { site, siteFamily, kind, lang } = entry;
    group = { site, siteFamily, kind, lang, ...emptyTally() };
    groups.splice(index, 0, group);
  }
  countEntry(group, entry);
}

/** Podsumowania dni z wpisów, w kolejności dni. */
export function summarize(entries: readonly JournalEntryRecord[]): DailySummaryRecord[] {
  const byDay = new Map<DayKey, DailySummaryRecord>();
  for (const entry of entries) {
    let summary = byDay.get(entry.day);
    if (summary === undefined) {
      summary = emptySummary(entry.day);
      byDay.set(entry.day, summary);
    }
    addToSummary(summary, entry);
  }
  return [...byDay.values()].sort((a, b) => compareText(a.day, b.day));
}

/**
 * Trzy liczniki okienka z podsumowań i sumy „Od początku”, bez czytania dziennika (WD-08). W trakcie przebudowy po
 * zmianie granicy dnia „dziś” i miesiąc liczą się według granicy sprzed zmiany, bo tak policzone są podsumowania.
 */
export async function readCounters(db: YoinkDatabase, dayStartHour: number): Promise<Counters> {
  return inTransaction(db, ['dailySummaries', 'meta'], 'readonly', async (tx) => {
    const meta = tx.objectStore('meta');
    const rebuild = await readMeta(meta, 'rebuild');
    const { today, month } = calendarNow(rebuild?.dayStart?.from ?? dayStartHour);
    const summaries = tx.objectStore('dailySummaries');
    const [todaySummary, monthSummaries, allTime] = await Promise.all([
      summaries.get(today),
      summaries.getAll(IDBKeyRange.bound(`${month}-01`, `${month}-31`)),
      readMeta(meta, 'allTime'),
    ]);
    return {
      today: todaySummary?.captures ?? 0,
      month: monthSummaries.reduce((sum, summary) => sum + summary.captures, 0),
      allTime: allTime?.captures ?? 0,
      rebuilding: rebuild !== undefined,
    };
  });
}
