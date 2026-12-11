// Lint kodu dodatku, testów, skryptów i konfiguracji (D-0038): reguły oparte na typach dla TypeScriptu i Svelte,
// zwykłe reguły dla skryptów .mjs, w testach zakaz zawężania i wyłączania testów (TE-07), a do tego reguły projektowe
// z AGENTS (D-0041): zakazy API z wyjątkami dla modułów, komentarze i teksty na sztywno, każda z fragmentem w TE-13.
// Pliki wzorcowe i fragmenty negatywne lintera są poza głównym przebiegiem (FM-07, TE-13).
import js from '@eslint/js';
import vitest from '@vitest/eslint-plugin';
import { defineConfig, globalIgnores } from 'eslint/config';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';
import ts from 'typescript-eslint';
import yoink from './tools/eslint-rules/index.js';
import { restrictionBlocks } from './tools/eslint-rules/restrictions.js';

/** Selektory importu kodu spod adresu internetowego, statycznego i dynamicznego. */
const REMOTE_IMPORTS = ['ImportDeclaration', 'ImportExpression', 'ExportAllDeclaration', 'ExportNamedDeclaration'].map(
  (type) => `${type}[source.value=/^https?:/]`,
);

/** Selektory importu wartości z modułu o nazwie pasującej do wzorca, statycznego i dynamicznego; typy są dozwolone. */
const valueImportsFrom = (pattern) => [
  `ImportDeclaration[importKind!='type'][source.value=${pattern}]`,
  `ImportExpression[source.value=${pattern}]`,
  `ExportAllDeclaration[exportKind!='type'][source.value=${pattern}]`,
  `ExportNamedDeclaration[exportKind!='type'][source.value=${pattern}]`,
];

/** Zakazy z AGENTS i zasad: `scope` to miejsca, gdzie zakaz obowiązuje (domyślnie src/), `allow` to wyjątki. */
const BANS = [
  {
    why: 'Yoink niczego nie wysyła poza przeglądarkę ani nie ładuje kodu z internetu (DN-12, AGENTS).',
    globals: ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource'],
    properties: [['navigator', 'sendBeacon']],
    syntax: REMOTE_IMPORTS,
  },
  {
    why: 'indexedDB tylko w warstwie danych src/data/; reszta dodatku korzysta z jej funkcji (AGENTS, HAK-047).',
    globals: ['indexedDB'],
    allow: ['src/data/'],
  },
  {
    // Biblioteka sięga po indexedDB sama, więc zakaz zmiennej globalnej jej nie obejmuje (D-0052).
    why: 'Biblioteka idb tylko w warstwie danych src/data/; reszta dodatku korzysta z jej funkcji (DN-01, HAK-047).',
    syntax: valueImportsFrom('/^idb$/'),
    allow: ['src/data/'],
  },
  {
    why: 'Skrypt na stronie nie otwiera bazy: jego IndexedDB to baza strony, więc prosi tło wiadomością (RZ-03, HAK-047).',
    syntax: valueImportsFrom('/^(@|\\.\\.)\\Wdata\\W(?!settings\\W)/'),
    scope: ['src/content/'],
  },
  {
    why: 'browser.storage tylko w module ustawień src/data/settings/ (DN-10).',
    properties: [
      ['browser', 'storage'],
      ['chrome', 'storage'],
    ],
    allow: ['src/data/settings/'],
  },
  {
    why: 'browser.downloads tylko w modułach eksportu i kopii: src/export/ i src/backup/ (KONCEPCJA, uprawnienia).',
    properties: [
      ['browser', 'downloads'],
      ['chrome', 'downloads'],
    ],
    allow: ['src/export/', 'src/backup/'],
  },
  {
    // Typ `Date` w sygnaturach jest dozwolony, bo nie czyta zegara; performance.mark i measure też (WD-09).
    why: 'Czas tylko z modułu czasu src/time/: granica dnia i testy zależą od jednego zegara (AGENTS, DN-11).',
    globals: ['Date'],
    properties: [['performance', 'now']],
    allow: ['src/time/'],
  },
  {
    why: 'Pętla klatek tylko w harmonogramie animacji src/animation/ (AGENTS, WD-05).',
    globals: ['requestAnimationFrame', 'cancelAnimationFrame'],
    allow: ['src/animation/'],
  },
  {
    why: 'Surowy HTML zakazany: treść wycinków tylko jako Markdown przez bezpieczny renderer src/markdown/ (AGENTS).',
    properties: [
      [null, 'innerHTML'],
      [null, 'outerHTML'],
      [null, 'insertAdjacentHTML'],
      [null, 'createContextualFragment'],
      ['document', 'write'],
      ['document', 'writeln'],
    ],
    svelteHtml: true,
    allow: ['src/markdown/'],
  },
  {
    // Generator danych testowych losuje z ziarnem, więc przebieg z tym samym ziarnem jest zawsze identyczny.
    why: 'Math.random tylko w generatorze identyfikatorów i generatorze danych testowych (TE-06).',
    properties: [['Math', 'random']],
    scope: ['src/', 'tests/'],
    allow: ['src/data/ids.ts', 'tests/support/generator/'],
  },
];

export default defineConfig(
  globalIgnores([
    'dist/',
    '.cache/',
    'coverage/',
    'web-ext-artifacts/',
    'docs/',
    '_robocze/',
    '_skrzynka/',
    'tests/fixtures/',
    'tests/lint-fixtures/',
  ]),
  js.configs.recommended,
  ts.configs.strictTypeChecked,
  svelte.configs.recommended,
  svelte.configs.prettier,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
        extraFileExtensions: ['.svelte'],
      },
    },
  },
  {
    files: ['**/*.svelte', '**/*.svelte.ts'],
    languageOptions: { parserOptions: { parser: ts.parser } },
    // Nazwy niezadeklarowane sprawdza TypeScript (svelte-check), który zna też `browser` i stałe z `define` (src/build.d.ts).
    rules: { 'no-undef': 'off' },
  },
  {
    files: ['src/**'],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ['**/*.{js,mjs}'],
    extends: [ts.configs.disableTypeChecked],
    languageOptions: { globals: globals.node },
  },
  {
    // Funkcje przekazane do page.evaluate działają w przeglądarce testowej, a nie w Node.
    files: ['scripts/media.mjs'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
  {
    files: ['tests/**'],
    extends: [vitest.configs.recommended],
    rules: {
      'vitest/no-focused-tests': 'error',
      'vitest/no-disabled-tests': 'error',
    },
  },
  {
    name: 'yoink/wszędzie',
    // Wyjątek od reguły wpisuje się w tym pliku, z powodem, a nie komentarzem wyłączającym w kodzie.
    linterOptions: { noInlineConfig: true },
    plugins: { yoink },
    rules: {
      'yoink/comment-limits': 'error',
      'no-eval': 'error',
      'no-new-func': 'error',
    },
  },
  ...restrictionBlocks(BANS),
  {
    name: 'yoink/teksty',
    files: ['src/**/*.{ts,svelte}'],
    ignores: ['src/i18n/**'],
    rules: { 'yoink/no-hardcoded-text': 'error' },
  },
);
