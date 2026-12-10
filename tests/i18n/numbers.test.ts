// Testy liczb z rzeczownikami: każdy rzeczownik z PL-05 przy 0, 1, 2, 5, 12, 22, 25, 112, 1,5 i 0,3, przypadki
// zależne od zdania, rzeczownik męskoosobowy (PL-04, PL-05), zapis liczb z grupowaniem cyfr (PL-07) i rzędy
// wielkości (PL-03). Oczekiwane napisy są wpisane jawnie, a spacja nierozdzielająca jako \u00A0 (HAK-002).
import { describe, expect, it } from 'vitest';
import { NOUNS } from '@/i18n/nouns';
import { countParts, formatCount, formatNumber } from '@/i18n/numbers';

const NBSP = '\u00A0';
const COUNTS = [0, 1, 2, 5, 12, 22, 25, 112, 1.5, 0.3];
const SHOWN = ['0', '1', '2', '5', '12', '22', '25', '112', '1,5', '0,3'];

/** Mianownik przy kolejnych liczbach z COUNTS; typ wymusza wiersz dla każdego rzeczownika ze słownika form. */
const NOMINATIVE: Record<keyof typeof NOUNS, string[]> = {
  snippet: [
    'wycinków',
    'wycinek',
    'wycinki',
    'wycinków',
    'wycinków',
    'wycinki',
    'wycinków',
    'wycinków',
    'wycinka',
    'wycinka',
  ],
  word: ['słówek', 'słówko', 'słówka', 'słówek', 'słówek', 'słówka', 'słówek', 'słówek', 'słówka', 'słówka'],
  fragment: [
    'fragmentów',
    'fragment',
    'fragmenty',
    'fragmentów',
    'fragmentów',
    'fragmenty',
    'fragmentów',
    'fragmentów',
    'fragmentu',
    'fragmentu',
  ],
  site: ['stron', 'strona', 'strony', 'stron', 'stron', 'strony', 'stron', 'stron', 'strony', 'strony'],
  siteFamily: ['rodzin', 'rodzina', 'rodziny', 'rodzin', 'rodzin', 'rodziny', 'rodzin', 'rodzin', 'rodziny', 'rodziny'],
  day: ['dni', 'dzień', 'dni', 'dni', 'dni', 'dni', 'dni', 'dni', 'dnia', 'dnia'],
  character: ['znaków', 'znak', 'znaki', 'znaków', 'znaków', 'znaki', 'znaków', 'znaków', 'znaku', 'znaku'],
  wordUnit: ['słów', 'słowo', 'słowa', 'słów', 'słów', 'słowa', 'słów', 'słów', 'słowa', 'słowa'],
  entry: ['wpisów', 'wpis', 'wpisy', 'wpisów', 'wpisów', 'wpisy', 'wpisów', 'wpisów', 'wpisu', 'wpisu'],
  backup: ['kopii', 'kopia', 'kopie', 'kopii', 'kopii', 'kopie', 'kopii', 'kopii', 'kopii', 'kopii'],
  file: ['plików', 'plik', 'pliki', 'plików', 'plików', 'pliki', 'plików', 'plików', 'pliku', 'pliku'],
  note: ['notatek', 'notatka', 'notatki', 'notatek', 'notatek', 'notatki', 'notatek', 'notatek', 'notatki', 'notatki'],
  normalizedPage: [
    'stron znormalizowanych',
    'strona znormalizowana',
    'strony znormalizowane',
    'stron znormalizowanych',
    'stron znormalizowanych',
    'strony znormalizowane',
    'stron znormalizowanych',
    'stron znormalizowanych',
    'strony znormalizowanej',
    'strony znormalizowanej',
  ],
  publishingSheet: [
    'arkuszy wydawniczych',
    'arkusz wydawniczy',
    'arkusze wydawnicze',
    'arkuszy wydawniczych',
    'arkuszy wydawniczych',
    'arkusze wydawnicze',
    'arkuszy wydawniczych',
    'arkuszy wydawniczych',
    'arkusza wydawniczego',
    'arkusza wydawniczego',
  ],
  author: ['autorów', 'autor', 'autorów', 'autorów', 'autorów', 'autorów', 'autorów', 'autorów', 'autora', 'autora'],
};

/** Napis z liczbą i rzeczownikiem rozdzielonymi spacją nierozdzielającą, jak w module (PL-04). */
const phrase = (...words: string[]): string => words.join(NBSP);

describe('rzeczowniki przy liczbach w mianowniku (PL-04, PL-05)', () => {
  it.each(Object.entries(NOMINATIVE) as [keyof typeof NOUNS, string[]][])('%s', (key, words) => {
    const shown = COUNTS.map((count) => formatCount(count, NOUNS[key]));
    expect(shown).toEqual(words.map((word, index) => phrase(SHOWN[index] ?? '', word)));
  });

  it('nastki to many mimo końcówki 2–4: „12 wycinków”, ale „22 wycinki” i „112 wycinków”', () => {
    expect([12, 13, 14, 22, 23, 24, 112].map((count) => formatCount(count, NOUNS.snippet))).toEqual([
      phrase('12', 'wycinków'),
      phrase('13', 'wycinków'),
      phrase('14', 'wycinków'),
      phrase('22', 'wycinki'),
      phrase('23', 'wycinki'),
      phrase('24', 'wycinki'),
      phrase('112', 'wycinków'),
    ]);
  });
});

describe('przypadek wymagany przez zdanie (PL-04)', () => {
  it.each([
    ['N', 1, NOUNS.snippet, phrase('1', 'wycinkiem')],
    ['N', 3, NOUNS.snippet, phrase('3', 'wycinkami')],
    ['N', 5, NOUNS.snippet, phrase('5', 'wycinkami')],
    ['N', 12, NOUNS.snippet, phrase('12', 'wycinkami')],
    ['N', 1.5, NOUNS.snippet, phrase('1,5', 'wycinka')],
    ['D', 1, NOUNS.site, phrase('1', 'strony')],
    ['D', 2, NOUNS.site, phrase('2', 'stron')],
    ['D', 2.5, NOUNS.site, phrase('2,5', 'strony')],
    ['B', 1, NOUNS.site, phrase('1', 'stronę')],
    ['B', 3, NOUNS.site, phrase('3', 'strony')],
    ['B', 5, NOUNS.site, phrase('5', 'stron')],
    ['C', 1, NOUNS.backup, phrase('1', 'kopii')],
    ['C', 2, NOUNS.backup, phrase('2', 'kopiom')],
    ['C', 5, NOUNS.backup, phrase('5', 'kopiom')],
    ['Ms', 1, NOUNS.file, phrase('1', 'pliku')],
    ['Ms', 2, NOUNS.file, phrase('2', 'plikach')],
    ['Ms', 25, NOUNS.file, phrase('25', 'plikach')],
    ['Ms', 0.3, NOUNS.file, phrase('0,3', 'pliku')],
    ['N', 0.3, NOUNS.publishingSheet, phrase('0,3', 'arkusza wydawniczego')],
    ['Ms', 2, NOUNS.publishingSheet, phrase('2', 'arkuszach wydawniczych')],
    ['C', 5, NOUNS.normalizedPage, phrase('5', 'stronom znormalizowanym')],
  ] as const)('%s przy %d: %s', (grammaticalCase, count, noun, expected) => {
    expect(formatCount(count, noun, { grammaticalCase })).toBe(expected);
  });
});

describe('rzeczownik męskoosobowy (PL-05)', () => {
  it.each([
    ['M', 1, phrase('1', 'autor')],
    ['M', 2, phrase('2', 'autorów')],
    ['M', 3, phrase('3', 'autorów')],
    ['M', 22, phrase('22', 'autorów')],
    ['B', 1, phrase('1', 'autora')],
    ['B', 3, phrase('3', 'autorów')],
    ['C', 3, phrase('3', 'autorom')],
    ['N', 3, phrase('3', 'autorami')],
    ['Ms', 3, phrase('3', 'autorach')],
  ] as const)('%s przy %d: %s', (grammaticalCase, count, expected) => {
    expect(formatCount(count, NOUNS.author, { grammaticalCase })).toBe(expected);
  });
});

describe('zapis liczb (PL-07)', () => {
  it('liczby czterocyfrowe bez spacji, od 10 000 ze spacją nierozdzielającą, przecinek dziesiętny', () => {
    expect(formatNumber(1234)).toBe('1234');
    expect(formatNumber(9999)).toBe('9999');
    expect(formatNumber(12_345)).toBe('12\u00A0345');
    expect(formatNumber(1_234_567)).toBe('1\u00A0234\u00A0567');
    expect(formatNumber(1.5)).toBe('1,5');
    expect(formatNumber(0.25, 1)).toBe('0,3');
  });

  it('licznik pokazuje liczbę i rzeczownik osobno, w formie dla tej liczby', () => {
    expect(countParts(142, NOUNS.snippet)).toEqual({ number: '142', noun: 'wycinki' });
    expect(countParts(7, NOUNS.snippet)).toEqual({ number: '7', noun: 'wycinków' });
    expect(countParts(12_345, NOUNS.snippet)).toEqual({ number: '12\u00A0345', noun: 'wycinków' });
  });

  it('forma idzie za liczbą po zaokrągleniu: „1,04” z jedną cyfrą po przecinku to „1 strona”', () => {
    expect(formatCount(1.04, NOUNS.site, { maximumFractionDigits: 1 })).toBe(phrase('1', 'strona'));
    expect(formatCount(1.0004, NOUNS.snippet)).toBe(phrase('1', 'wycinek'));
    expect(formatCount(4.96, NOUNS.snippet, { maximumFractionDigits: 1 })).toBe(phrase('5', 'wycinków'));
  });
});

describe('rzędy wielkości z number-names.ts (PL-03, HAK-001)', () => {
  it.each([
    [1_000_000, phrase('1', 'milion', 'znaków')],
    [1_234_567, phrase('1,2', 'miliona', 'znaków')],
    [2_000_000, phrase('2', 'miliony', 'znaków')],
    [5_000_000, phrase('5', 'milionów', 'znaków')],
    [12_000_000, phrase('12', 'milionów', 'znaków')],
    [22_000_000, phrase('22', 'miliony', 'znaków')],
    [1500, phrase('1,5', 'tysiąca', 'znaków')],
    [1_200_000_000, phrase('1,2', 'miliarda', 'znaków')],
  ])('nazwa: %d to %s', (count, expected) => {
    expect(formatCount(count, NOUNS.character, { scale: 'name' })).toBe(expected);
  });

  it.each([
    [1500, phrase('1,5', 'tys.', 'znaków')],
    [1_234_567, phrase('1,2', 'mln', 'znaków')],
    [2_500_000_000, phrase('2,5', 'mld', 'znaków')],
    [999_950, phrase('1', 'mln', 'znaków')],
    [999, phrase('999', 'znaków')],
    [3, phrase('3', 'znaki')],
  ])('skrót: %d to %s', (count, expected) => {
    expect(formatCount(count, NOUNS.character, { scale: 'abbreviation' })).toBe(expected);
  });

  it('nazwa rzędu odmienia się przez przypadek, a rzeczownik zostaje w dopełniaczu liczby mnogiej', () => {
    const inCase = (count: number): string =>
      formatCount(count, NOUNS.snippet, { scale: 'name', grammaticalCase: 'N' });
    expect(inCase(1_000_000)).toBe(phrase('1', 'milionem', 'wycinków'));
    expect(inCase(2_000_000)).toBe(phrase('2', 'milionami', 'wycinków'));
    expect(inCase(1_500_000)).toBe(phrase('1,5', 'miliona', 'wycinków'));
    expect(countParts(1_234_567, NOUNS.snippet, { scale: 'abbreviation' })).toEqual({
      number: phrase('1,2', 'mln'),
      noun: 'wycinków',
    });
  });
});
