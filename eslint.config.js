// Lint kodu dodatku, testów, skryptów i konfiguracji (D-0038): reguły oparte na typach dla TypeScriptu i Svelte,
// zwykłe reguły dla skryptów .mjs, a w testach zakaz zawężania i wyłączania testów (TE-07).
// Pliki wzorcowe i fragmenty negatywne lintera są poza głównym przebiegiem (FM-07, TE-13).
import js from '@eslint/js';
import vitest from '@vitest/eslint-plugin';
import { defineConfig, globalIgnores } from 'eslint/config';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';
import ts from 'typescript-eslint';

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
    files: ['tests/**'],
    extends: [vitest.configs.recommended],
    rules: {
      'vitest/no-focused-tests': 'error',
      'vitest/no-disabled-tests': 'error',
    },
  },
);
