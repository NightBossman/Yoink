// Przypadki szczególne generatora danych testowych: treści i miejsca, które łamią układ i porównania (TE-14), oraz
// chwile z kalendarza z TE-05 (obie noce zmiany czasu, granica dnia, sylwester, 29 lutego, przełom miesiąca, wyjazd).
// Każdy przypadek to jeden wycinek, który zostaje w magazynie, więc testy znajdują go po nazwie.
import type { Timestamp } from '@/time';
import type { Source } from './sources';

/** Przypadek treści albo miejsca wycinka (TE-14). */
export interface ContentCase {
  name: string;
  kind: 'word' | 'fragment';
  /** Czysty tekst wycinka, z obciętymi brzegami (DN-03). */
  text: string;
  /** Zaznaczenie w postaci podanej przez Firefoksa, zanim Yoink obetnie brzegi; domyślnie `text`. */
  selection?: string;
  /** Strona wycinka; domyślnie losowa zwykła strona. */
  source?: Source;
}

/** Przypadek chwili zgarnięcia: znacznik i strefa (TE-05). */
export interface CalendarCase {
  name: string;
  at: Timestamp;
  timeZone: string;
}

const NBSP = String.fromCodePoint(0xa0);
const ZWJ = String.fromCodePoint(0x200d);
const MEDIUM_SKIN = String.fromCodePoint(0x1f3fd);
const LONG_SNIPPET_CHARS = 50_000;

/** Fragment długi na dokładnie 50 000 znaków, bez białych znaków na brzegach (KONCEPCJA, „Dane i skala”). */
function longText(): string {
  const sentence = 'Rękopis przepisywano wiele razy, a każdy kopista zostawiał na marginesie własne uwagi. ';
  const text = sentence.repeat(Math.ceil(LONG_SNIPPET_CHARS / sentence.length)).slice(0, LONG_SNIPPET_CHARS);
  return text.replace(/\s$/u, '.');
}

const fixedSource = (
  site: string,
  siteFamily: string,
  siteName: string | null,
  lang: string | null,
  url: string,
  title: string | null,
): Source => ({ site, siteFamily, siteName, lang, weight: 0, pageUrl: () => url, pageTitle: () => title });

const LONGEST_SITE = 'llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogoch.co.uk';
const LONGEST_TITLE =
  'Krung Thep Maha Nakhon Amon Rattanakosin Mahinthara Ayuthaya Mahadilok Phop Noppharat Ratchathani Burirom ' +
  'Udomratchaniwet Mahasathan Amon Piman Awatan Sathit Sakkathattiya Witsanu Kamprasit - Wikipedia';

/** Przypadki treści i miejsca z TE-14. */
export const CONTENT_CASES: readonly ContentCase[] = [
  {
    name: 'longSiteName',
    kind: 'fragment',
    text: 'The village has the longest place name in Europe.',
    source: fixedSource(LONGEST_SITE, LONGEST_SITE, null, 'en', `https://${LONGEST_SITE}/`, 'Llanfairpwllgwyngyll'),
  },
  {
    name: 'longPageTitle',
    kind: 'fragment',
    text: 'The full ceremonial name of the city is one of the longest place names in the world.',
    source: fixedSource(
      'en.wikipedia.org',
      'wikipedia.org',
      'Wikipedia',
      'en',
      'https://en.wikipedia.org/wiki/Name_of_Bangkok',
      LONGEST_TITLE,
    ),
  },
  { name: 'longSnippet', kind: 'fragment', text: longText() },
  { name: 'trailingSpace', kind: 'word', text: 'palimpsest', selection: 'palimpsest ' },
  { name: 'polishComposed', kind: 'word', text: 'zażółć gęślą jaźń'.normalize('NFC') },
  { name: 'polishDecomposed', kind: 'word', text: 'zażółć gęślą jaźń'.normalize('NFD') },
  {
    name: 'emoji',
    kind: 'fragment',
    text: `Świetne 👍${MEDIUM_SKIN}, cała rodzina 👨${ZWJ}👩${ZWJ}👧${ZWJ}👦 czytała to razem.`,
  },
  {
    name: 'rightToLeft',
    kind: 'fragment',
    text: 'שלום עולם, זהו טקסט לדוגמה',
    source: fixedSource(
      'he.wikipedia.org',
      'wikipedia.org',
      'Wikipedia',
      'he',
      `https://he.wikipedia.org/wiki/${encodeURIComponent('שלום_עולם')}`,
      'שלום עולם – ויקיפדיה',
    ),
  },
  {
    name: 'hardSpaces',
    kind: 'fragment',
    text: `Do Krakowa jest 300${NBSP}km, a z${NBSP}Gdańska 340${NBSP}km w${NBSP}linii prostej.`,
  },
  {
    name: 'untitledPage',
    kind: 'fragment',
    text: 'Strona bez tytułu i bez deklaracji języka.',
    source: fixedSource('example.org', 'example.org', null, null, 'https://example.org/notatki.html', null),
  },
];

/** Chwile z kalendarza z TE-05; poza wyjazdem w strefie Warszawy. */
export const CALENDAR_CASES: readonly CalendarCase[] = [
  { name: 'nightCapture', at: '2026-12-07T01:30:00+01:00', timeZone: 'Europe/Warsaw' },
  { name: 'springForwardBefore', at: '2026-03-29T01:59:59+01:00', timeZone: 'Europe/Warsaw' },
  { name: 'springForwardAfter', at: '2026-03-29T03:00:00+02:00', timeZone: 'Europe/Warsaw' },
  { name: 'fallBackFirst', at: '2026-10-25T02:30:00+02:00', timeZone: 'Europe/Warsaw' },
  { name: 'fallBackSecond', at: '2026-10-25T02:30:00+01:00', timeZone: 'Europe/Warsaw' },
  { name: 'newYearsEve', at: '2025-12-31T23:59:59+01:00', timeZone: 'Europe/Warsaw' },
  { name: 'newYear', at: '2026-01-01T00:00:00+01:00', timeZone: 'Europe/Warsaw' },
  { name: 'leapDay', at: '2024-02-29T12:00:00+01:00', timeZone: 'Europe/Warsaw' },
  { name: 'monthEnd', at: '2026-11-30T23:59:59+01:00', timeZone: 'Europe/Warsaw' },
  { name: 'monthStart', at: '2026-12-01T00:00:00+01:00', timeZone: 'Europe/Warsaw' },
  { name: 'abroad', at: '2026-07-14T09:00:00-04:00', timeZone: 'America/New_York' },
];
