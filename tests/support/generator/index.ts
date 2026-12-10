// Generator danych testowych z ziarnem: wycinki i dziennik faktów (zgarnięcia, usunięcia z szybkimi poprawkami,
// usunięcia cofnięte przywróceniem) w dowolnej skali, aż po testową z KONCEPCJI, zawsze identyczne dla tego samego
// ziarna (TE-06), z przypadkami szczególnymi z TE-14 i TE-05. Narzędzie testów i pomiarów: nie trafia do dodatku.
import { charCount } from '@/catalog/charCount';
import type { JournalEntryRecord, JournalEntryType, SnippetRecord } from '@/data/schema';
import { dayOf, epochMs, type Moment, type Timestamp } from '@/time';
import { momentAt } from '../clock';
import { CALENDAR_CASES, CONTENT_CASES } from './cases';
import { createRandom, type Random } from './random';
import { NOTES, SOURCES, wordsFor, type Source } from './sources';

/** Skala testowa z KONCEPCJI („Dane i skala”). */
export const TEST_SCALE = { snippets: 50_000, journalEntries: 250_000 } as const;

/** Ustawienia generatora. */
export interface LibraryOptions {
  seed: number;
  /** Liczba wycinków w magazynie po wszystkich faktach. */
  snippets: number;
  /** Liczba wpisów dziennika; nadwyżka ponad wycinki to pary usunięć i przywróceń, więc musi być parzysta. */
  journalEntries: number;
  /** Ostatnia chwila danych; domyślnie 10 grudnia 2026, 21:00 w Warszawie. */
  endAt?: Timestamp;
  /** Rozpiętość danych w dobach po 24 godziny; dni wycinków i tak liczy `dayOf`. Domyślnie trzy lata. */
  spanDays?: number;
  /** Granica dnia, według której generator liczy dni; domyślnie północ. */
  dayStartHour?: number;
}

/** Fakt z dziennika razem z pełnym wycinkiem, którego dotyczy, do odtworzenia przez warstwę danych. */
export interface GeneratedFact {
  entry: JournalEntryRecord;
  snippet: SnippetRecord;
}

/** Wycinek przypadku szczególnego i zaznaczenie, z którego powstał. */
interface GeneratedCase {
  snippet: SnippetRecord;
  selection: string;
}

/** Wynik generatora. */
export interface GeneratedLibrary {
  /** Fakty w kolejności chwil. */
  facts: GeneratedFact[];
  /** Wycinki w magazynie po wszystkich faktach, po kolei identyfikatorów, jak zwraca je baza. */
  snippets: SnippetRecord[];
  /** Wpisy dziennika w kolejności faktów. */
  journal: JournalEntryRecord[];
  /** Przypadki szczególne po nazwie z `cases.ts`. */
  cases: ReadonlyMap<string, GeneratedCase>;
}

/** Treść wycinka. */
interface Content {
  kind: SnippetRecord['kind'];
  plainText: string;
  markdown: string;
  context: string | null;
}

/** Fakt w planie, zanim dostanie wpis dziennika. */
interface PlannedFact {
  ms: number;
  type: JournalEntryType;
  snippet: SnippetRecord;
}

const HOME_ZONE = 'Europe/Warsaw';
const TRIP_ZONES = ['America/New_York', 'Asia/Tokyo', 'Europe/London'];
const TRIPS = 3;
const DEFAULT_END_AT = '2026-12-10T21:00:00+01:00';
const DEFAULT_SPAN_DAYS = 3 * 365;
const SECOND_MS = 1000;
const SPAN_DAY_MS = 86_400_000;
const LAST_GAP_MS = 60 * SECOND_MS;
const MAX_DELETE_DELAY_S = 90 * 24 * 3600;
const MAX_RESTORE_DELAY_S = 30 * 24 * 3600;
const RESTORED_PAIRS_DIVISOR = 5;
const WORD_SHARE = 0.55;
const QUICK_UNDO_SHARE = 0.25;
const NOTE_SHARE = 0.08;
const EXPLORE_SHARE = 0.05;
const RARE_SHARE = 0.01;

/** Strony z powtórzeniami według wag, do losowania. */
const WEIGHTED_SOURCES = SOURCES.flatMap((source) => Array<Source>(source.weight).fill(source));

function capitalize(word: string): string {
  return word.charAt(0).toLocaleUpperCase('pl') + word.slice(1);
}

function sentence(random: Random, words: readonly string[]): string {
  const picked = Array.from({ length: random.int(6, 18) }, () => random.pick(words));
  return `${capitalize(picked.join(' '))}.`;
}

function randomContent(random: Random, lang: string | null): Content {
  const words = wordsFor(lang);
  if (random.chance(WORD_SHARE)) {
    const text = Array.from({ length: random.int(1, 3) }, () => random.pick(words)).join(' ');
    const context = `${capitalize(random.pick(words))} ${text} ${random.pick(words)}.`;
    return { kind: 'word', plainText: text, markdown: text, context };
  }
  const longest = random.chance(0.05) ? 60 : random.chance(0.25) ? 15 : 3;
  const sentences = Array.from({ length: random.int(1, longest) }, () => sentence(random, words));
  const plainText = sentences
    .map((text, i) => (i > 0 && random.chance(0.3) ? `\n\n${text}` : ` ${text}`))
    .join('')
    .trimStart();
  const markdown = random.chance(0.2) ? plainText.replace(/^(\S+)/u, '*$1*') : plainText;
  return { kind: 'fragment', plainText, markdown, context: null };
}

function snippetRecord(random: Random, content: Content, source: Source, moment: Moment, hour: number): SnippetRecord {
  const topic = capitalize(random.pick(wordsFor(source.lang)));
  const pageUrl = source.pageUrl(encodeURIComponent(topic));
  const fallback = random.chance(RARE_SHARE);
  const firstWords = content.plainText.split(/\s+/u).slice(0, 4).join(' ');
  return {
    id: random.uuid(),
    kind: content.kind,
    markdown: content.markdown,
    plainText: content.plainText,
    toggleKey: content.plainText,
    context: content.context,
    charCount: charCount(content.plainText),
    site: source.site,
    siteFamily: source.siteFamily,
    siteName: source.siteName,
    pageUrl,
    pageTitle: source.pageTitle(topic),
    lang: source.lang,
    textFragmentUrl: fallback ? null : `${pageUrl}#:~:text=${encodeURIComponent(firstWords)}`,
    siteIcon: null,
    fallbackCapture: fallback,
    savedAt: moment.at,
    timeZone: moment.timeZone,
    day: dayOf(moment.at, hour),
    updatedAt: moment.at,
    note: random.chance(NOTE_SHARE) ? random.pick(NOTES) : null,
    toExplore: random.chance(EXPLORE_SHARE) ? 1 : 0,
    highlightDisabled: random.chance(RARE_SHARE),
  };
}

/** Liczby faktów: zgarnięcia, w tym usunięte na stałe, i pary usunięcie–przywrócenie. */
function planCounts(
  options: LibraryOptions,
  caseCount: number,
): { captures: number; deleted: number; restored: number } {
  const extras = options.journalEntries - options.snippets;
  if (!Number.isInteger(options.snippets) || options.snippets < caseCount || extras < 0 || extras % 2 !== 0) {
    throw new RangeError(
      `Nie da się wygenerować ${String(options.snippets)} wycinków i ${String(options.journalEntries)} wpisów`,
    );
  }
  const pairs = extras / 2;
  const restored = Math.min(Math.floor(pairs / RESTORED_PAIRS_DIVISOR), options.snippets - caseCount);
  const deleted = pairs - restored;
  return { captures: options.snippets + deleted, deleted, restored };
}

/** Wycinki, wpisy dziennika i fakty dla podanego ziarna i skali; to samo ziarno daje zawsze te same dane. */
export function generateLibrary(options: LibraryOptions): GeneratedLibrary {
  const random = createRandom(options.seed);
  const hour = options.dayStartHour ?? 0;
  const endMs = epochMs(options.endAt ?? DEFAULT_END_AT);
  const startMs = endMs - (options.spanDays ?? DEFAULT_SPAN_DAYS) * SPAN_DAY_MS;
  const counts = planCounts(options, CONTENT_CASES.length + CALENDAR_CASES.length);
  const randomMs = (): number =>
    startMs + Math.floor((random.next() * (endMs - LAST_GAP_MS - startMs)) / SECOND_MS) * SECOND_MS;
  const trips = Array.from({ length: TRIPS }, () => {
    const from = randomMs();
    return { from, to: from + random.int(7, 14) * SPAN_DAY_MS, zone: random.pick(TRIP_ZONES) };
  });
  const momentOf = (ms: number): Moment =>
    momentAt(ms, trips.find((trip) => ms >= trip.from && ms < trip.to)?.zone ?? HOME_ZONE);

  const planned: PlannedFact[] = [];
  const stored: SnippetRecord[] = [];
  const cases = new Map<string, GeneratedCase>();
  const keep = (snippet: SnippetRecord, ms: number): void => {
    planned.push({ ms, type: 'capture', snippet });
    stored.push(snippet);
  };

  for (const { name, kind, text, selection, source: caseSource } of CONTENT_CASES) {
    const source = caseSource ?? random.pick(WEIGHTED_SOURCES);
    const context = kind === 'word' ? `W tym zdaniu pada ${text} i nic więcej.` : null;
    const ms = randomMs();
    const snippet = snippetRecord(
      random,
      { kind, plainText: text, markdown: text, context },
      source,
      momentOf(ms),
      hour,
    );
    cases.set(name, { snippet, selection: selection ?? text });
    keep(snippet, ms);
  }
  for (const { name, at, timeZone } of CALENDAR_CASES) {
    const source = random.pick(WEIGHTED_SOURCES);
    const snippet = snippetRecord(random, randomContent(random, source.lang), source, { at, timeZone }, hour);
    cases.set(name, { snippet, selection: snippet.toggleKey });
    keep(snippet, epochMs(at));
  }
  for (let i = cases.size; i < counts.captures; i += 1) {
    const ms = randomMs();
    const source = random.pick(WEIGHTED_SOURCES);
    const snippet = snippetRecord(random, randomContent(random, source.lang), source, momentOf(ms), hour);
    const index = i - cases.size;
    if (index < counts.deleted) {
      const delayS = random.chance(QUICK_UNDO_SHARE) ? random.int(1, 59) : random.int(60, MAX_DELETE_DELAY_S);
      planned.push({ ms, type: 'capture', snippet });
      planned.push({ ms: Math.min(endMs, ms + delayS * SECOND_MS), type: 'delete', snippet });
    } else {
      keep(snippet, ms);
      if (index < counts.deleted + counts.restored) {
        const deleteMs = Math.min(endMs - LAST_GAP_MS / 2, ms + random.int(60, MAX_RESTORE_DELAY_S) * SECOND_MS);
        planned.push({ ms: deleteMs, type: 'delete', snippet });
        planned.push({ ms: deleteMs + random.int(1, 5) * SECOND_MS, type: 'restore', snippet });
      }
    }
  }

  planned.sort((a, b) => a.ms - b.ms);
  const facts = planned.map(({ ms, type, snippet }): GeneratedFact => {
    const moment = type === 'capture' ? { at: snippet.savedAt, timeZone: snippet.timeZone } : momentOf(ms);
    const entry: JournalEntryRecord = {
      id: random.uuid(),
      type,
      at: moment.at,
      timeZone: moment.timeZone,
      day: dayOf(moment.at, hour),
      snippetId: snippet.id,
      site: snippet.site,
      siteFamily: snippet.siteFamily,
      kind: snippet.kind,
      lang: snippet.lang,
      charCount: snippet.charCount,
    };
    return { entry, snippet };
  });
  stored.sort((a, b) => (a.id < b.id ? -1 : 1));
  return { facts, snippets: stored, journal: facts.map((fact) => fact.entry), cases };
}
