// Schemat bazy Yoinka: nazwa bazy, magazyny z kluczami i indeksami oraz kształt rekordów tak, jak leżą w bazie.
// Pola wycinka i wpisu dziennika mają nazwy i kolejność z kopii (FM-06); flaga z indeksem leży jako 0 albo 1 (HAK-075).
// Podsumowania i suma „Od początku” są pochodne, więc ich kształt może rosnąć bez migracji: liczy je przebudowa.
// Zasady: DN-02, DN-03, DN-04, DN-05.
import type { DBSchema } from 'idb';
import type { DayKey, Timestamp } from '@/time';

/** Jedyna nazwa bazy Yoinka (DN-01). */
export const DB_NAME = 'yoink';

/** Flaga, po której jest indeks: IndexedDB pomija w indeksie wartości logiczne, więc w bazie leży 1 albo 0 (HAK-075). */
type IndexedFlag = 0 | 1;

/** Rodzaj wycinka: słówko albo fragment (SLOWNIK). */
type SnippetKind = 'word' | 'fragment';

/** Rodzaj wpisu dziennika; `restore` to przywrócenie przez „Cofnij” w magazynie (DN-04). */
export type JournalEntryType = 'capture' | 'delete' | 'restore';

/** Wycinek w magazynie `snippets` (DN-03). */
export interface SnippetRecord {
  id: string;
  kind: SnippetKind;
  markdown: string;
  plainText: string;
  toggleKey: string;
  context: string | null;
  charCount: number;
  site: string;
  siteFamily: string;
  siteName: string | null;
  pageUrl: string;
  pageTitle: string | null;
  lang: string | null;
  textFragmentUrl: string | null;
  siteIcon: string | null;
  fallbackCapture: boolean;
  savedAt: Timestamp;
  timeZone: string;
  day: DayKey;
  updatedAt: Timestamp;
  note: string | null;
  toExplore: IndexedFlag;
  highlightDisabled: boolean;
  /** Formy słów rozwinięte po zapisie (DN-06); pole pochodne, którego nie ma w kopii. */
  wordForms?: string[];
}

/** Wpis dziennika w magazynie `journal`, bez treści wycinka (DN-04). */
export interface JournalEntryRecord {
  id: string;
  type: JournalEntryType;
  at: Timestamp;
  timeZone: string;
  day: DayKey;
  snippetId: string;
  site: string;
  siteFamily: string;
  kind: SnippetKind;
  lang: string | null;
  charCount: number;
}

/** Liczby faktów: zgarnięcia, usunięcia, przywrócenia i suma znaków zgarniętych wycinków (DN-05). */
export interface Tally {
  captures: number;
  deletes: number;
  restores: number;
  chars: number;
}

/** Fakty jednego dnia z jednej strony, jednego rodzaju i w jednym języku; z grup składa się każdy filtr statystyk. */
export interface SummaryGroup extends Tally {
  site: string;
  siteFamily: string;
  kind: SnippetKind;
  lang: string | null;
}

/** Podsumowanie dnia w magazynie `dailySummaries`, z kluczem `day`: liczby całego dnia i grupy po kolei (DN-05). */
export interface DailySummaryRecord extends Tally {
  day: DayKey;
  groups: SummaryGroup[];
}

/** Powód przebudowy podsumowań, jak w zdarzeniu `summariesRebuilt` (ZDARZENIA). */
export type RebuildReason = 'dayBoundary' | 'import' | 'mismatch';

/** Etap przebudowy: dni wycinków, dni wpisów dziennika, na końcu podsumowania (DN-05, DN-11). */
export type RebuildPhase = 'snippetDays' | 'journalDays' | 'summaries';

/** Zmiana granicy dnia w toku: liczniki czytają podsumowania według `from`, a nowe fakty dostają dzień według `to`. */
interface DayStartChange {
  from: number;
  to: number;
}

/** Stan przebudowy w `meta`, zapisywany w transakcji każdej paczki, żeby przerwana przebudowa ruszyła dalej. */
export interface RebuildState {
  reason: RebuildReason;
  phase: RebuildPhase;
  /** Ostatni przerobiony klucz etapu: identyfikator wycinka, identyfikator wpisu albo dzień; `null` na początku. */
  after: string | null;
  /** Zmiana granicy dnia; `null`, gdy przebudowa nie przelicza dni. */
  dayStart: DayStartChange | null;
  done: number;
  total: number;
}

/** Rekordy magazynu `meta` według klucza: suma „Od początku” i stan przebudowy (DN-02, DN-05). */
export interface MetaRecords {
  allTime: Tally;
  rebuild: RebuildState;
}

/** Magazyny bazy z kluczami i indeksami (DN-02); `viewState` i `meta` mają klucze podawane przy zapisie. */
export interface YoinkSchema extends DBSchema {
  snippets: {
    key: string;
    value: SnippetRecord;
    indexes: {
      savedAt: Timestamp;
      day: DayKey;
      site: string;
      siteFamily: string;
      lang: string;
      kind: SnippetKind;
      toExplore: IndexedFlag;
      captureToggle: [pageUrl: string, toggleKey: string];
      wordForms: string;
    };
  };
  journal: {
    key: string;
    value: JournalEntryRecord;
    indexes: { at: Timestamp; day: DayKey; snippetId: string };
  };
  dailySummaries: { key: DayKey; value: DailySummaryRecord };
  viewState: { key: string; value: unknown };
  meta: { key: keyof MetaRecords; value: MetaRecords[keyof MetaRecords] };
}
