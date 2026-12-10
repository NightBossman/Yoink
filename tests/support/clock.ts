// Podstawiany zegar testów: ustawia modułowi czasu bieżący moment i strefę, przesuwa czas bez prawdziwego czekania
// i przywraca zegar systemu, a generatorowi danych zapisuje dowolną chwilę w dowolnej strefie. Jedyny taki zegar
// w testach (TE-01, TE-05).
import { epochMs, now, type Moment, type Timestamp } from '@/time';
import { currentClock, setClock } from '@/time/clock';

/** Sterowanie podstawionym zegarem w jednym teście. */
export interface FakeClock {
  /** Ustawia bieżący moment na podany znacznik. */
  set(at: Timestamp): void;
  /** Przesuwa bieżący moment o podaną liczbę milisekund. */
  advance(ms: number): void;
  /** Zmienia strefę zegara, np. na czas wyjazdu właściciela. */
  setTimeZone(timeZone: string): void;
}

/** Podstawia zegar ustawiony na moment `at` w strefie `timeZone`; po teście trzeba wywołać `restoreSystemClock`. */
export function installFakeClock(at: Timestamp, timeZone: string): FakeClock {
  let current = epochMs(at);
  let zone = timeZone;
  setClock({ now: () => current, timeZone: () => zone });
  return {
    set: (next) => {
      current = epochMs(next);
    },
    advance: (ms) => {
      current += ms;
    },
    setTimeZone: (next) => {
      zone = next;
    },
  };
}

/** Przywraca zegar systemu. */
export function restoreSystemClock(): void {
  setClock(null);
}

/** Moment chwili `ms` w strefie `timeZone`, zapisany tak jak `now()`; zegar zastany przed wywołaniem zostaje. */
export function momentAt(ms: number, timeZone: string): Moment {
  const previous = currentClock();
  setClock({ now: () => ms, timeZone: () => timeZone });
  try {
    return now();
  } finally {
    setClock(previous);
  }
}
