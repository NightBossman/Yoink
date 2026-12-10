// Długość tekstu wycinka liczona jak przez człowieka: w grafemach, więc emoji złożone z kilku punktów kodowych
// i litera z doklejonym ogonkiem to jeden znak (HAK-065). Tekst z samych liter łacińskich, w tym polskich w postaci
// złożonej, ma grafem na każdy znak kodu, więc liczy się bez dzielenia na grafemy. Zasady: FM-01.

const graphemes = new Intl.Segmenter('pl', { granularity: 'grapheme' });

/** Tabulator, nowa linia i znaki do końca rozszerzeń łacińskich (U+02FF): żaden nie łączy się z sąsiadem. */
const ONE_UNIT_GRAPHEMES = /^[\t\n\x20-\x7e\xa0-\u{2ff}]*$/u;

/** Liczba znaków czystego tekstu (`charCount`), liczona w grafemach. */
export function charCount(text: string): number {
  if (ONE_UNIT_GRAPHEMES.test(text)) return text.length;
  return Array.from(graphemes.segment(text)).length;
}
