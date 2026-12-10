// Liczby po polsku: zapis przez Intl.NumberFormat('pl-PL'), rzeczownik w formie wybranej z kategorii
// Intl.PluralRules('pl') i przypadku, a dla dużych liczb nazwa rzędu wielkości z number-names.ts.
// Kod wybiera jawnie zapisane formy i nigdy ich nie tworzy. Zasady: PL-02, PL-03, PL-04, PL-07; HAK-002, HAK-003.
import type { GrammaticalCase, Noun } from './nouns';
import { LARGE_NUMBER_NAMES, type LargeNumberName } from './number-names';

const LOCALE = 'pl-PL';
const NBSP = '\u00A0';
const DEFAULT_FRACTION_DIGITS = 3;
const DEFAULT_SCALED_FRACTION_DIGITS = 1;
const SCALE_FROM = 1000;

/** Rzędy wielkości, których Yoink potrzebuje: tysiąc, milion, miliard (PL-03), od najmniejszego. */
const SCALES = LARGE_NUMBER_NAMES.filter((name) => name.exponent <= 9);

/** Jak zapisać liczbę z rzeczownikiem. */
export interface CountOptions {
  /** Przypadek, którego wymaga zdanie; domyślnie mianownik. */
  grammaticalCase?: GrammaticalCase;
  /** Najwięcej cyfr po przecinku: domyślnie 3, a przy rzędzie wielkości 1. Kategoria liczby idzie za zaokrągleniem. */
  maximumFractionDigits?: number;
  /** Liczby od tysiąca z rzędem wielkości, tylko gdy brak miejsca: skrót „1,2 mln” albo nazwa „1,2 miliona” (PL-03). */
  scale?: 'abbreviation' | 'name';
}

/** Liczba i rzeczownik osobno, do licznika, który pokazuje je w dwóch liniach. */
export interface CountParts {
  number: string;
  noun: string;
}

const numberFormats = new Map<number, Intl.NumberFormat>();
const pluralRules = new Map<number, Intl.PluralRules>();

function numberFormat(maximumFractionDigits: number): Intl.NumberFormat {
  let format = numberFormats.get(maximumFractionDigits);
  if (format === undefined) {
    format = new Intl.NumberFormat(LOCALE, { maximumFractionDigits });
    numberFormats.set(maximumFractionDigits, format);
  }
  return format;
}

/** Reguły z tym samym zaokrągleniem co zapis liczby, więc „1,0004” zapisane jako „1” dostaje formę dla 1 (HAK-074). */
function pluralRule(maximumFractionDigits: number): Intl.PluralRules {
  let rule = pluralRules.get(maximumFractionDigits);
  if (rule === undefined) {
    rule = new Intl.PluralRules(LOCALE, { maximumFractionDigits });
    pluralRules.set(maximumFractionDigits, rule);
  }
  return rule;
}

/** Tabela z PL-04: ułamki biorą dopełniacz liczby pojedynczej, a `many` w mianowniku i bierniku dopełniacz mnogiej. */
function pickForm(noun: Noun, category: Intl.LDMLPluralRule, grammaticalCase: GrammaticalCase): string {
  const subjectOrObject = grammaticalCase === 'M' || grammaticalCase === 'B';
  switch (category) {
    case 'one':
      return noun.sg[grammaticalCase];
    case 'few':
      return noun.masculinePersonal && grammaticalCase === 'M' ? noun.pl.D : noun.pl[grammaticalCase];
    case 'many':
      return subjectOrObject ? noun.pl.D : noun.pl[grammaticalCase];
    default:
      return noun.sg.D;
  }
}

/** Największy rząd, w którym zaokrąglona liczba ma co najmniej 1: 999 950 to „1 mln”, a nie „1000 tys.” (HAK-074). */
function scaleOf(value: number, digits: number): { scaled: number; name: LargeNumberName } | null {
  if (Math.abs(value) < SCALE_FROM) return null;
  const factor = 10 ** digits;
  let found: { scaled: number; name: LargeNumberName } | null = null;
  for (const name of SCALES) {
    const scaled = Math.round((Math.abs(value) / 10 ** name.exponent) * factor) / factor;
    if (scaled >= 1) found = { scaled: Math.sign(value) * scaled, name };
  }
  return found;
}

/** Liczba po polsku: przecinek dziesiętny i spacja nierozdzielająca co trzy cyfry, ale 1234 bez spacji (PL-07). */
export function formatNumber(value: number, maximumFractionDigits = DEFAULT_FRACTION_DIGITS): string {
  return numberFormat(maximumFractionDigits).format(value);
}

/** Forma rzeczownika przy liczbie, z kategorii `Intl.PluralRules('pl')` i przypadku: „5” i „wycinków”. */
function nounForm(
  noun: Noun,
  count: number,
  grammaticalCase: GrammaticalCase = 'M',
  maximumFractionDigits = DEFAULT_FRACTION_DIGITS,
): string {
  return pickForm(noun, pluralRule(maximumFractionDigits).select(count), grammaticalCase);
}

/** Liczba i rzeczownik w odpowiedniej formie, osobno; z rzędem wielkości rzeczownik zawsze w dopełniaczu mnogiej. */
export function countParts(count: number, noun: Noun, options: CountOptions = {}): CountParts {
  const grammaticalCase = options.grammaticalCase ?? 'M';
  const scaledDigits = options.maximumFractionDigits ?? DEFAULT_SCALED_FRACTION_DIGITS;
  const scale = options.scale === undefined ? null : scaleOf(count, scaledDigits);
  if (scale === null) {
    const digits = options.maximumFractionDigits ?? DEFAULT_FRACTION_DIGITS;
    return { number: formatNumber(count, digits), noun: nounForm(noun, count, grammaticalCase, digits) };
  }
  const nameNoun: Noun = { sg: scale.name.sg, pl: scale.name.pl, masculinePersonal: false };
  const nameForm = nounForm(nameNoun, scale.scaled, grammaticalCase, scaledDigits);
  const label = options.scale === 'abbreviation' ? (scale.name.abbreviation ?? nameForm) : nameForm;
  return { number: `${formatNumber(scale.scaled, scaledDigits)}${NBSP}${label}`, noun: noun.pl.D };
}

/** Liczba z rzeczownikiem w jednym napisie, ze spacją nierozdzielającą: „22 wycinki”, „z 1,5 strony” (PL-04). */
export function formatCount(count: number, noun: Noun, options: CountOptions = {}): string {
  const parts = countParts(count, noun, options);
  return `${parts.number}${NBSP}${parts.noun}`;
}
