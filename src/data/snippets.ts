// Fakty wycinków: zgarnięcie, usunięcie i przywrócenie przez „Cofnij”, każde w jednej transakcji z wpisem dziennika,
// podsumowaniem dnia i sumą „Od początku” (DN-04). Identyfikator, dzień i moment zmiany nadaje warstwa danych, a flagę
// z indeksem zamienia na prawdę albo fałsz przy wyjściu (HAK-075). W trakcie zmiany granicy dnia fakt dostaje dzień
// według nowej granicy, nawet gdy wołający podał jeszcze starą (D-0053). Zasady: DN-03, DN-06, DN-11.
import { dayOf, now } from '@/time';
import type { YoinkDatabase } from './connection';
import { newId } from './ids';
import { appendEntry, FACT_STORES, journalEntry, type FactTransaction } from './journal';
import { readMeta } from './meta';
import type { SnippetRecord } from './schema';
import { inTransaction } from './transaction';

/** Wycinek dla reszty dodatku: flagi jako prawda albo fałsz, bez pól pochodnych (D-0052). */
export type Snippet = Omit<SnippetRecord, 'toExplore' | 'wordForms'> & { toExplore: boolean };

/** Wycinek do zgarnięcia: bez identyfikatora, dnia i momentu zmiany, które nadaje warstwa danych. */
export type NewSnippet = Omit<Snippet, 'id' | 'day' | 'updatedAt'>;

/** Wycinek z rekordu bazy. */
export function toSnippet(record: SnippetRecord): Snippet {
  const snippet = { ...record, toExplore: record.toExplore === 1 };
  delete snippet.wordForms;
  return snippet;
}

/** Granica dnia faktu: nowa granica zmiany w toku, a bez niej ta od wołającego. */
async function factDayStartHour(tx: FactTransaction, dayStartHour: number): Promise<number> {
  const rebuild = await readMeta(tx.objectStore('meta'), 'rebuild');
  return rebuild?.dayStart?.to ?? dayStartHour;
}

/** Zgarnia wycinek: zapisuje go z nowym identyfikatorem i dniem według granicy i dopisuje wpis `capture`. */
export async function capture(db: YoinkDatabase, snippet: NewSnippet, dayStartHour: number): Promise<Snippet> {
  const id = newId();
  return inTransaction(db, FACT_STORES, 'readwrite', async (tx) => {
    const hour = await factDayStartHour(tx, dayStartHour);
    const record: SnippetRecord = {
      ...snippet,
      id,
      day: dayOf(snippet.savedAt, hour),
      updatedAt: snippet.savedAt,
      toExplore: snippet.toExplore ? 1 : 0,
    };
    await tx.objectStore('snippets').add(record);
    await appendEntry(tx, journalEntry('capture', record, { at: record.savedAt, timeZone: record.timeZone }, hour));
    return toSnippet(record);
  });
}

/** Usuwa wycinek z treścią i dopisuje wpis `delete`; zwraca usunięty wycinek do „Cofnij” albo `null`, gdy go nie ma. */
export async function deleteSnippet(
  db: YoinkDatabase,
  snippetId: string,
  dayStartHour: number,
): Promise<Snippet | null> {
  const moment = now();
  return inTransaction(db, FACT_STORES, 'readwrite', async (tx) => {
    const snippets = tx.objectStore('snippets');
    const record = await snippets.get(snippetId);
    if (record === undefined) return null;
    const hour = await factDayStartHour(tx, dayStartHour);
    await snippets.delete(snippetId);
    await appendEntry(tx, journalEntry('delete', record, moment, hour));
    return toSnippet(record);
  });
}

/** Przywraca usunięty wycinek z tym samym identyfikatorem i polami i dopisuje wpis `restore` (DN-06). */
export async function restoreSnippet(db: YoinkDatabase, snippet: Snippet, dayStartHour: number): Promise<Snippet> {
  const moment = now();
  return inTransaction(db, FACT_STORES, 'readwrite', async (tx) => {
    const hour = await factDayStartHour(tx, dayStartHour);
    const record: SnippetRecord = {
      ...snippet,
      day: dayOf(snippet.savedAt, hour),
      toExplore: snippet.toExplore ? 1 : 0,
    };
    await tx.objectStore('snippets').add(record);
    await appendEntry(tx, journalEntry('restore', record, moment, hour));
    return toSnippet(record);
  });
}
