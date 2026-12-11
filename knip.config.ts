// Wyszukiwanie martwego kodu, plików i zależności przez knip (D-0038).
// Punkty wejścia dodatku knip czyta sam z build.rolldownOptions.input w vite.config.ts, czyli z ENTRIES, a strony HTML
// śledzi przez ich skrypty; manifest wskazuje wyłącznie pliki z tej listy, czego pilnuje build. Tu są tylko skrypty
// galeria komponentów, którą buduje przygotowanie testów stron (tests/support/testServer.ts), i paczka pomiarowa.
import type { KnipConfig } from 'knip';

export default {
  entry: ['scripts/*.mjs', 'tests/galeria/main.ts', 'tests/pomiary/browserLoad.ts'],
  project: [
    'src/**/*.{ts,svelte}',
    'tests/**/*.{ts,svelte}',
    'scripts/*.mjs',
    'tools/eslint-rules/*.js',
    'tools/build/*.ts',
    '!tests/fixtures/**',
    '!tests/lint-fixtures/**',
  ],
  // Narzędzia uruchamiane przez ogranicznik obciążenia (SR-13): knip nie czyta argumentów skryptu, więc ich nie widzi.
  // Pakiety krojów wskazuje src/styles/fonts.css w `url()`, czego knip nie czyta (WG-02).
  ignoreDependencies: ['oxfmt', 'svelte-check', '@fontsource-variable/inter', '@fontsource-variable/manrope'],
  // Polecenie systemu Windows, którym strażnik odczytuje nazwę sieci (ST-22); nie pochodzi z npm.
  ignoreBinaries: ['netsh'],
} satisfies KnipConfig;
