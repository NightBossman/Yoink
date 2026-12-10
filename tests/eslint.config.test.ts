// Sprawdza reguły projektowe z eslint.config.js (TE-13): każdy fragment negatywny z tests/lint-fixtures/ daje dokładnie
// oczekiwane błędy, a moduły z wyjątkiem przechodzą. Fragment leży pod ścieżką, którą udaje, poprzedzoną folderem
// fragmentów, bo zakazy zależą od miejsca pliku w repo; reguła z literówką w konfiguracji wychodzi tu od razu (WAR-011).
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { lintAs, warmUpLinter } from './support/lint';

const FIXTURES_DIR = resolve(import.meta.dirname, 'lint-fixtures');

const GLOBALS = 'no-restricted-globals';
const PROPERTIES = 'no-restricted-properties';
const SYNTAX = 'no-restricted-syntax';
const COMMENTS = 'yoink/comment-limits';
const TEXT = 'yoink/no-hardcoded-text';

/** Oczekiwany błąd: linia, reguła (null dla uwag samego ESLinta) i fragment komunikatu wskazujący zasadę. */
type Expected = { line: number; rule: string | null; ref?: string };

const FIXTURES: Record<string, Expected[]> = {
  'src/background/network.ts': [
    { line: 2, rule: SYNTAX, ref: 'DN-12' },
    { line: 5, rule: GLOBALS, ref: 'DN-12' },
    { line: 6, rule: PROPERTIES, ref: 'DN-12' },
    { line: 7, rule: PROPERTIES, ref: 'DN-12' },
    { line: 8, rule: GLOBALS, ref: 'DN-12' },
    { line: 9, rule: GLOBALS, ref: 'DN-12' },
    { line: 10, rule: GLOBALS, ref: 'DN-12' },
    { line: 11, rule: SYNTAX, ref: 'DN-12' },
  ],
  'src/background/database.ts': [
    { line: 2, rule: GLOBALS, ref: 'HAK-047' },
    { line: 3, rule: PROPERTIES, ref: 'HAK-047' },
  ],
  'src/background/idb.ts': [
    { line: 2, rule: SYNTAX, ref: 'DN-01' },
    { line: 5, rule: SYNTAX, ref: 'DN-01' },
  ],
  'src/content/database.ts': [
    { line: 2, rule: SYNTAX, ref: 'RZ-03' },
    { line: 6, rule: SYNTAX, ref: 'RZ-03' },
  ],
  'src/data/storage.ts': [
    { line: 3, rule: PROPERTIES, ref: 'DN-10' },
    { line: 4, rule: PROPERTIES, ref: 'DN-10' },
  ],
  'src/pages/library/download.ts': [{ line: 3, rule: PROPERTIES, ref: 'src/export/' }],
  'src/pages/library/clock.ts': [
    { line: 4, rule: GLOBALS, ref: 'DN-11' },
    { line: 5, rule: GLOBALS, ref: 'DN-11' },
    { line: 6, rule: PROPERTIES, ref: 'DN-11' },
    { line: 7, rule: PROPERTIES, ref: 'DN-11' },
  ],
  'src/pages/library/frame.ts': [
    { line: 3, rule: GLOBALS, ref: 'WD-05' },
    { line: 4, rule: GLOBALS, ref: 'WD-05' },
    { line: 5, rule: PROPERTIES, ref: 'WD-05' },
  ],
  'src/pages/library/html.ts': [
    { line: 3, rule: PROPERTIES, ref: 'src/markdown/' },
    { line: 4, rule: PROPERTIES, ref: 'src/markdown/' },
    { line: 5, rule: PROPERTIES, ref: 'src/markdown/' },
    { line: 6, rule: PROPERTIES, ref: 'src/markdown/' },
    { line: 7, rule: 'no-eval' },
    { line: 8, rule: 'no-new-func' },
    { line: 9, rule: PROPERTIES, ref: 'src/markdown/' },
  ],
  'src/pages/library/Html.svelte': [{ line: 6, rule: 'svelte/no-at-html-tags' }],
  'src/data/random.ts': [
    { line: 2, rule: PROPERTIES, ref: 'TE-06' },
    { line: 4, rule: PROPERTIES, ref: 'TE-06' },
  ],
  'tests/support/random.ts': [{ line: 2, rule: PROPERTIES, ref: 'TE-06' }],
  'src/pages/settings/Texts.svelte': [
    { line: 5, rule: TEXT, ref: 'PL-01' },
    { line: 10, rule: TEXT, ref: 'PL-01' },
    { line: 13, rule: TEXT, ref: 'PL-01' },
    { line: 15, rule: TEXT, ref: 'PL-01' },
    { line: 16, rule: TEXT, ref: 'PL-01' },
    { line: 16, rule: TEXT, ref: 'PL-01' },
    { line: 16, rule: TEXT, ref: 'PL-01' },
  ],
  'src/background/menu.ts': [
    { line: 2, rule: TEXT, ref: 'PL-01' },
    { line: 5, rule: TEXT, ref: 'PL-01' },
    { line: 6, rule: TEXT, ref: 'PL-01' },
    { line: 7, rule: TEXT, ref: 'PL-01' },
  ],
  'src/background/comments.ts': [
    { line: 4, rule: COMMENTS, ref: 'ST-10' },
    { line: 12, rule: COMMENTS, ref: 'ST-10' },
    { line: 18, rule: COMMENTS, ref: 'ST-10' },
    { line: 27, rule: COMMENTS, ref: 'Zakomentowany kod' },
    { line: 29, rule: COMMENTS, ref: 'Zakomentowany kod' },
  ],
  'src/background/header.ts': [{ line: 1, rule: COMMENTS, ref: 'ST-27' }],
  'src/pages/settings/Comments.svelte': [
    { line: 4, rule: COMMENTS, ref: 'Zakomentowany kod' },
    { line: 7, rule: COMMENTS, ref: 'ST-10' },
    { line: 14, rule: COMMENTS, ref: 'Zakomentowany kod' },
  ],
  'src/background/inline.ts': [
    { line: 3, rule: null, ref: 'noInlineConfig' },
    { line: 4, rule: 'no-eval' },
  ],
};

/** Ścieżki udawane przez fragmenty na dysku, np. `src/data/storage.ts`. */
function fixturePaths(): string[] {
  return readdirSync(FIXTURES_DIR, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(FIXTURES_DIR, join(entry.parentPath, entry.name)).replaceAll('\\', '/'))
    .toSorted();
}

const byPlace = (a: Expected, b: Expected): number => a.line - b.line || (a.rule ?? '').localeCompare(b.rule ?? '');

beforeAll(warmUpLinter, 60_000);

describe('fragmenty negatywne lintera', () => {
  it('każdy fragment na dysku ma oczekiwane błędy i odwrotnie', () => {
    expect(fixturePaths()).toEqual(Object.keys(FIXTURES).toSorted());
  });

  it.each(Object.entries(FIXTURES))('%s daje dokładnie oczekiwane błędy', async (path, expected) => {
    const code = readFileSync(join(FIXTURES_DIR, path), 'utf8');
    const actual = await lintAs(path, code);
    const sorted = expected.toSorted(byPlace);
    const found = actual.map(({ line, rule, message }, index): Expected => {
      const ref = sorted[index]?.ref;
      return { line, rule, ...(ref !== undefined && message.includes(ref) ? { ref } : {}) };
    });
    expect(found).toEqual(sorted);
  });
});

/** Kod, który w swoim module jest dozwolony, a poza nim łamie zakaz z fragmentów negatywnych. */
const ALLOWED: [path: string, code: string][] = [
  ['src/data/database.ts', "export const request = indexedDB.open('yoink');\n"],
  ['src/data/open.ts', "import { openDB } from 'idb';\n\nexport const db = openDB('yoink');\n"],
  [
    'src/content/settings.ts',
    "import '@/data/settings/store';\nimport type { SnippetRecord } from '@/data/schema';\n\nexport type Record = SnippetRecord;\n",
  ],
  [
    'src/data/settings/store.ts',
    "export const all = browser.storage.local.get();\nexport const db = indexedDB.open('yoink');\n",
  ],
  ['src/export/save.ts', "export const id = browser.downloads.download({ url: 'blob:x' });\n"],
  ['src/backup/save.ts', "export const id = browser.downloads.download({ url: 'blob:x' });\n"],
  ['src/time/clock.ts', 'export const now = (): number => Date.now() + new Date().getTime() + performance.now();\n'],
  ['src/animation/scheduler.ts', 'export const frame = (step: () => void): number => requestAnimationFrame(step);\n'],
  ['src/markdown/render.ts', 'export function put(el: HTMLElement, html: string): void {\n  el.innerHTML = html;\n}\n'],
  [
    'src/markdown/Markdown.svelte',
    '<!-- @component Renderer. -->\n<script lang="ts">\n  let { html }: { html: string } = $props();\n</script>\n\n{@html html}\n',
  ],
  ['src/data/ids.ts', 'export const id = (): number => Math.random();\n'],
  ['tests/support/generator/seed.ts', 'export const seed = (): number => Math.random();\n'],
  ['tests/support/timing.ts', 'export const since = (start: number): number => Date.now() - start;\n'],
  ['scripts/czas.mjs', 'export const now = () => Date.now();\n'],
  ['src/background/local.ts', "export function send(fetch: (url: string) => void): void {\n  fetch('x');\n}\n"],
];

describe('wyjątki dla modułów', () => {
  it.each(ALLOWED)('%s przechodzi', async (path, code) => {
    expect(await lintAs(path, code)).toEqual([]);
  });
});
