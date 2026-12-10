// Schemat bazy Yoinka: nazwa bazy, magazyny z kluczami i indeksami oraz kształt rekordów tak, jak leżą w bazie.
// Pola wycinka i wpisu dziennika mają nazwy i kolejność z kopii (FM-06); flaga z indeksem leży jako 0 albo 1 (HAK-075).
// Zasady: DN-02, DN-03, DN-04.
import type { DBSchema } from 'idb';
import type { DayKey, Timestamp } from '@/time';

/** Jedyna nazwa bazy Yoinka (DN-01). */
export const DB_NAME = 'yoink';

/** Flaga, po której jest indeks: IndexedDB pomija w indeksie wartości logiczne, więc w bazie leży 1 albo 0 (HAK-075). */
type IndexedFlag = 0 | 1;

/** Rodzaj wycinka: słówko albo fragment (SLOWNIK). */
type SnippetKind = 'word' | 'fragment';

/** Rodzaj wpisu dziennika; `restore` to przywrócenie przez „Cofnij” w magazynie (DN-04). */
type JournalEntryType = 'capture' | 'delete' | 'restore';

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

/** Podsumowanie dnia w magazynie `dailySummaries`, z kluczem `day` (DN-05). */
interface DailySummaryRecord {
  day: DayKey;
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
  meta: { key: string; value: unknown };
}
