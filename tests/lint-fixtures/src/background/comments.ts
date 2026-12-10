// Fragment negatywny: komentarze ponad limit i zakomentowany kod (AGENTS, „Komentarze”).
// Opis pliku może mieć do 6 linii, więc te dwie linie przechodzą.

/*
 * Pierwsza linia treści.
 * Druga linia treści.
 * Trzecia linia treści.
 * Czwarta linia treści.
 */
export const LIMIT = 3;

// Pierwsza linia.
// Druga linia.
// Trzecia linia.
// Czwarta linia.
export const SECOND = 2;

/**
 * Komentarz dokumentujący też ma limit.
 * Druga linia.
 * Trzecia linia.
 * Czwarta linia.
 */
export const DOCUMENTED = 1;

export function start(): number {
  // load();

  // if (LIMIT > SECOND) {
  //   start();
  // }
  return LIMIT;
}
