// Dostarcza modułowi czasu bieżący moment i strefę czasową: zegar systemu albo zegar podstawiony przez testy.
// Poza tym plikiem i src/time/index.ts nic w dodatku nie czyta zegara (AGENTS, twarde reguły). Zasady: TE-05.

/** Źródło bieżącego momentu: milisekundy od 1970 roku i nazwa strefy IANA, w której Yoink zapisuje momenty. */
export interface Clock {
  now(): number;
  timeZone(): string;
}

const systemClock: Clock = {
  now: () => Date.now(),
  // Strefę czyta się przy każdym momencie, żeby zgarnięcie po zmianie strefy w systemie dostało nową (DN-11).
  timeZone: () => Intl.DateTimeFormat().resolvedOptions().timeZone,
};

let clock = systemClock;

/** Zegar, z którego bierze czas moduł czasu. */
export function currentClock(): Clock {
  return clock;
}

/** Podstawia zegar, a `null` przywraca zegar systemu; używa tego wyłącznie zegar testów z tests/support/clock.ts. */
export function setClock(replacement: Clock | null): void {
  clock = replacement ?? systemClock;
}
