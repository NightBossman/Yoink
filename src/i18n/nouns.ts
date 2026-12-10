// Rzeczowniki liczone w Yoinku, każdy z sześcioma przypadkami w liczbie pojedynczej i mnogiej zapisanymi jawnie,
// także wyrażenia z przymiotnikiem w całości. Kod tylko wybiera formę (src/i18n/numbers.ts), nigdy jej nie tworzy.
// Zasady: PL-01, PL-02, PL-05; nazwy pojęć według SLOWNIKA.
import type { CaseForms } from './number-names';

/** Przypadek bez wołacza: M, D, C, B, N, Ms. */
export type GrammaticalCase = keyof CaseForms;

/** Rzeczownik albo wyrażenie z przymiotnikiem z formami obu liczb. */
export interface Noun {
  sg: Readonly<CaseForms>;
  pl: Readonly<CaseForms>;
  /** Męskoosobowy: przy liczbach od 2 w mianowniku stoi dopełniacz liczby mnogiej, „3 autorów” (PL-05). */
  masculinePersonal: boolean;
}

/** Minimalny zestaw z PL-05 i „autor” (sekcja „O dodatku”); nowy rzeczownik z liczbami dochodzi tutaj. */
export const NOUNS = {
  snippet: {
    sg: { M: 'wycinek', D: 'wycinka', C: 'wycinkowi', B: 'wycinek', N: 'wycinkiem', Ms: 'wycinku' },
    pl: { M: 'wycinki', D: 'wycinków', C: 'wycinkom', B: 'wycinki', N: 'wycinkami', Ms: 'wycinkach' },
    masculinePersonal: false,
  },
  word: {
    sg: { M: 'słówko', D: 'słówka', C: 'słówku', B: 'słówko', N: 'słówkiem', Ms: 'słówku' },
    pl: { M: 'słówka', D: 'słówek', C: 'słówkom', B: 'słówka', N: 'słówkami', Ms: 'słówkach' },
    masculinePersonal: false,
  },
  fragment: {
    sg: { M: 'fragment', D: 'fragmentu', C: 'fragmentowi', B: 'fragment', N: 'fragmentem', Ms: 'fragmencie' },
    pl: { M: 'fragmenty', D: 'fragmentów', C: 'fragmentom', B: 'fragmenty', N: 'fragmentami', Ms: 'fragmentach' },
    masculinePersonal: false,
  },
  site: {
    sg: { M: 'strona', D: 'strony', C: 'stronie', B: 'stronę', N: 'stroną', Ms: 'stronie' },
    pl: { M: 'strony', D: 'stron', C: 'stronom', B: 'strony', N: 'stronami', Ms: 'stronach' },
    masculinePersonal: false,
  },
  siteFamily: {
    sg: { M: 'rodzina', D: 'rodziny', C: 'rodzinie', B: 'rodzinę', N: 'rodziną', Ms: 'rodzinie' },
    pl: { M: 'rodziny', D: 'rodzin', C: 'rodzinom', B: 'rodziny', N: 'rodzinami', Ms: 'rodzinach' },
    masculinePersonal: false,
  },
  day: {
    sg: { M: 'dzień', D: 'dnia', C: 'dniowi', B: 'dzień', N: 'dniem', Ms: 'dniu' },
    pl: { M: 'dni', D: 'dni', C: 'dniom', B: 'dni', N: 'dniami', Ms: 'dniach' },
    masculinePersonal: false,
  },
  character: {
    sg: { M: 'znak', D: 'znaku', C: 'znakowi', B: 'znak', N: 'znakiem', Ms: 'znaku' },
    pl: { M: 'znaki', D: 'znaków', C: 'znakom', B: 'znaki', N: 'znakami', Ms: 'znakach' },
    masculinePersonal: false,
  },
  wordUnit: {
    sg: { M: 'słowo', D: 'słowa', C: 'słowu', B: 'słowo', N: 'słowem', Ms: 'słowie' },
    pl: { M: 'słowa', D: 'słów', C: 'słowom', B: 'słowa', N: 'słowami', Ms: 'słowach' },
    masculinePersonal: false,
  },
  entry: {
    sg: { M: 'wpis', D: 'wpisu', C: 'wpisowi', B: 'wpis', N: 'wpisem', Ms: 'wpisie' },
    pl: { M: 'wpisy', D: 'wpisów', C: 'wpisom', B: 'wpisy', N: 'wpisami', Ms: 'wpisach' },
    masculinePersonal: false,
  },
  backup: {
    sg: { M: 'kopia', D: 'kopii', C: 'kopii', B: 'kopię', N: 'kopią', Ms: 'kopii' },
    pl: { M: 'kopie', D: 'kopii', C: 'kopiom', B: 'kopie', N: 'kopiami', Ms: 'kopiach' },
    masculinePersonal: false,
  },
  file: {
    sg: { M: 'plik', D: 'pliku', C: 'plikowi', B: 'plik', N: 'plikiem', Ms: 'pliku' },
    pl: { M: 'pliki', D: 'plików', C: 'plikom', B: 'pliki', N: 'plikami', Ms: 'plikach' },
    masculinePersonal: false,
  },
  note: {
    sg: { M: 'notatka', D: 'notatki', C: 'notatce', B: 'notatkę', N: 'notatką', Ms: 'notatce' },
    pl: { M: 'notatki', D: 'notatek', C: 'notatkom', B: 'notatki', N: 'notatkami', Ms: 'notatkach' },
    masculinePersonal: false,
  },
  normalizedPage: {
    sg: {
      M: 'strona znormalizowana',
      D: 'strony znormalizowanej',
      C: 'stronie znormalizowanej',
      B: 'stronę znormalizowaną',
      N: 'stroną znormalizowaną',
      Ms: 'stronie znormalizowanej',
    },
    pl: {
      M: 'strony znormalizowane',
      D: 'stron znormalizowanych',
      C: 'stronom znormalizowanym',
      B: 'strony znormalizowane',
      N: 'stronami znormalizowanymi',
      Ms: 'stronach znormalizowanych',
    },
    masculinePersonal: false,
  },
  publishingSheet: {
    sg: {
      M: 'arkusz wydawniczy',
      D: 'arkusza wydawniczego',
      C: 'arkuszowi wydawniczemu',
      B: 'arkusz wydawniczy',
      N: 'arkuszem wydawniczym',
      Ms: 'arkuszu wydawniczym',
    },
    pl: {
      M: 'arkusze wydawnicze',
      D: 'arkuszy wydawniczych',
      C: 'arkuszom wydawniczym',
      B: 'arkusze wydawnicze',
      N: 'arkuszami wydawniczymi',
      Ms: 'arkuszach wydawniczych',
    },
    masculinePersonal: false,
  },
  author: {
    sg: { M: 'autor', D: 'autora', C: 'autorowi', B: 'autora', N: 'autorem', Ms: 'autorze' },
    pl: { M: 'autorzy', D: 'autorów', C: 'autorom', B: 'autorów', N: 'autorami', Ms: 'autorach' },
    masculinePersonal: true,
  },
} as const satisfies Record<string, Noun>;
