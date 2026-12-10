// Wyszukiwanie martwego kodu, plików i zależności przez knip (D-0038).
// Punkty wejścia dodatku knip czyta sam z build.rolldownOptions.input w vite.config.ts, czyli z ENTRIES, a strony HTML
// śledzi przez ich skrypty; manifest wskazuje wyłącznie pliki z tej listy, czego pilnuje build. Tu są tylko skrypty.
import type { KnipConfig } from 'knip';

export default {
  entry: ['scripts/*.mjs'],
  project: [
    'src/**/*.{ts,svelte}',
    'tests/**/*.ts',
    'scripts/*.mjs',
    'tools/eslint-rules/*.js',
    '!tests/fixtures/**',
    '!tests/lint-fixtures/**',
  ],
  // Narzędzia uruchamiane przez ogranicznik obciążenia (SR-13): knip nie czyta argumentów skryptu, więc ich nie widzi.
  ignoreDependencies: ['oxfmt', 'svelte-check'],
  // Polecenie systemu Windows, którym strażnik odczytuje nazwę sieci (ST-22); nie pochodzi z npm.
  ignoreBinaries: ['netsh'],
  // Plik z paczki startowej, którego pierwszy użyje moduł liczb w P01-K02 (PL-03); wtedy wpis znika.
  ignoreFiles: ['src/i18n/number-names.ts'],
} satisfies KnipConfig;
