// Nazwa dodatku: jedyne miejsce, w którym jest zapisana (AGENTS, „Jedno źródło prawdy”, SLOWNIK), razem z jej
// formami odmiany zapisanymi jawnie, bo teksty biorą gotową formę zamiast doklejać końcówki (PL-02).
import type { CaseForms } from './number-names.ts'; // plik czyta też vite.config.ts, patrz WAR-060

/** Nazwa dodatku w mianowniku; formy odmiany dochodzą obok niej, jawnie zapisane (PL-02). */
export const APP_NAME = 'Yoink';

/** Nazwa dodatku we wszystkich przypadkach: „Wstrzymaj Yoinka” (biernik), „w Yoinku” (miejscownik). */
export const APP_NAME_FORMS: Readonly<CaseForms> = {
  M: APP_NAME,
  D: 'Yoinka',
  C: 'Yoinkowi',
  B: 'Yoinka',
  N: 'Yoinkiem',
  Ms: 'Yoinku',
};
