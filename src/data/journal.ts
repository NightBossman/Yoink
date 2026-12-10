// Dziennik faktów: zgarnięć, usunięć i przywróceń, do którego się wyłącznie dopisuje, bez treści wycinków (DN-04).
// Wpis dopisuje się w transakcji faktu razem z podsumowaniem jego dnia i sumą „Od początku”, więc liczniki nie mogą
// rozjechać się z dziennikiem: zapisuje się wszystko albo nic. Jedyna zmiana wpisu to dzień po zmianie granicy (DN-11).
// Zasady: DN-04, DN-05, DN-07, DN-12.
import { dayOf, type Moment } from '@/time';
import { newId } from './ids';
import { readMeta, writeMeta } from './meta';
import type { JournalEntryRecord, JournalEntryType, SnippetRecord } from './schema';
import { addToSummary, countEntry, emptySummary, emptyTally } from './summaries';
import type { TransactionScope } from './transaction';

/** Magazyny transakcji faktu: wycinek, wpis dziennika, podsumowanie dnia i suma „Od początku” (DN-04). */
export const FACT_STORES = ['snippets', 'journal', 'dailySummaries', 'meta'] as const;

/** Transakcja faktu. */
export type FactTransaction = TransactionScope<typeof FACT_STORES, 'readwrite'>;

/** Pola wycinka, które przechodzą do wpisu dziennika; treść, tytuł i adres podstrony nie przechodzą (DN-04). */
type JournalSubject = Pick<SnippetRecord, 'id' | 'site' | 'siteFamily' | 'kind' | 'lang' | 'charCount'>;

/** Wpis dziennika o fakcie `type` dotyczącym wycinka, w chwili `moment`, z dniem według granicy `dayStartHour`. */
export function journalEntry(
  type: JournalEntryType,
  snippet: JournalSubject,
  moment: Moment,
  dayStartHour: number,
): JournalEntryRecord {
  return {
    id: newId(),
    type,
    at: moment.at,
    timeZone: moment.timeZone,
    day: dayOf(moment.at, dayStartHour),
    snippetId: snippet.id,
    site: snippet.site,
    siteFamily: snippet.siteFamily,
    kind: snippet.kind,
    lang: snippet.lang,
    charCount: snippet.charCount,
  };
}

/** Dopisuje wpis i dolicza go do podsumowania dnia i sumy „Od początku”; wpis o zajętym identyfikatorze cofa fakt. */
export async function appendEntry(tx: FactTransaction, entry: JournalEntryRecord): Promise<void> {
  await tx.objectStore('journal').add(entry);
  const summaries = tx.objectStore('dailySummaries');
  const summary = (await summaries.get(entry.day)) ?? emptySummary(entry.day);
  addToSummary(summary, entry);
  await summaries.put(summary);
  const meta = tx.objectStore('meta');
  const allTime = (await readMeta(meta, 'allTime')) ?? emptyTally();
  countEntry(allTime, entry);
  await writeMeta(meta, 'allTime', allTime);
}
