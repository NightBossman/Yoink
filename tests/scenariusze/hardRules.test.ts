// Wielkie Testy P01-K01 (TE-09): naruszenie każdej twardej reguły z AGENTS, którą da się sprawdzić maszynowo, zatrzymuje
// hak przed commitem, a czysty HEAD przez niego przechodzi. Hak działa tak jak przy commicie (`git hook run`), ale na
// tymczasowym indeksie i z osobnym magazynem obiektów w .cache/, więc prawdziwy indeks i repo zostają nietknięte.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';

const ROOT = resolve(import.meta.dirname, '..', '..');
const WORK_DIR = join(ROOT, '.cache', 'scenariusze');
const LINT_FIXTURES = join(ROOT, 'tests', 'lint-fixtures');
const HOOK_TIMEOUT_MS = 120_000;

/** Środowisko gita z tymczasowym indeksem; nowe obiekty trafiają do .cache/, a stare czyta z repo. */
const GIT_ENV = {
  ...process.env,
  GIT_INDEX_FILE: join(WORK_DIR, 'index'),
  GIT_OBJECT_DIRECTORY: join(WORK_DIR, 'objects'),
  GIT_ALTERNATE_OBJECT_DIRECTORIES: resolve(
    ROOT,
    execFileSync('git', ['rev-parse', '--git-path', 'objects'], { cwd: ROOT, encoding: 'utf8' }).trim(),
  ),
  FORCE_COLOR: '0',
  NO_COLOR: '1',
};

const git = (args: string[], input?: Buffer): string =>
  execFileSync('git', args, { cwd: ROOT, env: GIT_ENV, input, encoding: 'utf8' }).trim();

/** Indeks równy HEAD, do którego dokłada się podane pliki; zwraca wynik haka i jego wyjście. */
function runHook(files: Record<string, Buffer | string>): { status: number | null; output: string } {
  git(['read-tree', 'HEAD']);
  for (const [path, content] of Object.entries(files)) {
    const blob = git(['hash-object', '-w', '--stdin'], Buffer.from(content));
    git(['update-index', '--add', '--cacheinfo', `100644,${blob},${path}`]);
  }
  const result = spawnSync('git', ['-c', 'core.hooksPath=.githooks', 'hook', 'run', 'pre-commit'], {
    cwd: ROOT,
    env: GIT_ENV,
    encoding: 'utf8',
  });
  return { status: result.status, output: `${result.stdout}${result.stderr}`.replaceAll('\\', '/') };
}

const headFile = (path: string): string =>
  execFileSync('git', ['show', `HEAD:${path}`], { cwd: ROOT, encoding: 'utf8' });

/** Przykłady prywatnych danych składane w locie, żeby ten plik sam nie łamał ST-22 (ZASADY-STRAZNIK). */
const profilePath = ['C:', 'Users', 'jan', 'Desktop', 'notatki.txt'].join('\\');
const lanAddress = ['192', '168', '1', '20'].join('.');

function manifestWith(
  change: (manifest: { permissions: string[]; browser_specific_settings: { gecko: { id: string } } }) => void,
): string {
  const manifest = JSON.parse(headFile('src/manifest.json')) as Parameters<typeof change>[0];
  change(manifest);
  return `${JSON.stringify(manifest, null, 2)}\n`;
}

/** Twarde reguły pilnowane przez strażnika: każde naruszenie osobno, w jednym pliku, z oczekiwanym wpisem. */
const GUARD_CASES: { rule: string; path: string; content: Buffer | string; expected: string }[] = [
  {
    rule: 'Uprawnienia ponad listę z KONCEPCJI',
    path: 'src/manifest.json',
    content: manifestWith((m) => m.permissions.push('tabs')),
    expected: 'ST-28 src/manifest.json',
  },
  {
    rule: 'Zmiana identyfikatora dodatku',
    path: 'src/manifest.json',
    content: manifestWith((m) => (m.browser_specific_settings.gecko.id = 'yoink@inny')),
    expected: 'identyfikator dodatku',
  },
  {
    rule: 'Komentarze dłuższe niż 3 linie na blok',
    path: 'src/styles/extra.css',
    content: '/* Style próbne. */\n\n/* Jeden.\n   Dwa.\n   Trzy.\n   Cztery. */\n.a {\n  color: inherit;\n}\n',
    expected: 'ST-10 src/styles/extra.css',
  },
  {
    rule: 'Historia prób w kodzie',
    path: 'src/styles/history.css',
    content: '/* Style próbne. */\n\n/* Poprawione w P01-K03-E02 po drugiej próbie. */\n.a {\n  color: inherit;\n}\n',
    expected: 'ST-27 src/styles/history.css',
  },
  {
    rule: 'Zapisywanie plików z polskimi znakami przez powłokę',
    path: 'docs/notatka.md',
    content: Buffer.from('﻿Zażółć gęślą jaźń\r\n', 'utf16le'),
    expected: 'ST-17 docs/notatka.md',
  },
  {
    rule: 'Ścieżki z dysku właściciela',
    path: 'docs/sciezka.md',
    content: `# Notatka\n\nPlik leży w ${profilePath}.\n`,
    expected: 'ST-22 docs/sciezka.md',
  },
  {
    rule: 'Adresy IP',
    path: 'docs/siec.md',
    content: `# Notatka\n\nSerwer pod ${lanAddress}.\n`,
    expected: 'ST-22 docs/siec.md',
  },
  {
    rule: 'Klucze Mozilli do podpisu',
    path: '.env',
    content: 'AMO_JWT_ISSUER=user:1:2\nAMO_JWT_SECRET=sekret\n',
    expected: 'ST-12 .env',
  },
];

const SKIPPED_TEST = [
  '// Test pominięty, żeby bramka przeszła.',
  "import { it } from 'vitest';",
  '',
  "it.skip('liczy wycinki', () => {});",
  '',
].join('\n');

const fixture = (path: string): string => readFileSync(join(LINT_FIXTURES, path), 'utf8');

/**
 * Twarde reguły pilnowane przez ESLinta: treść naruszenia (fragment negatywny z TE-13) wstawiona do istniejącego pliku
 * tego samego rodzaju, bo ESLint z typami sprawdza tylko pliki, które są na dysku, oraz reguła, która ją zatrzymuje.
 */
const LINT_CASES: { rule: string; target: string; content: string; expected: string }[] = [
  {
    rule: 'indexedDB poza src/data/',
    target: 'src/background/index.ts',
    content: fixture('src/background/database.ts'),
    expected: 'no-restricted-globals',
  },
  {
    rule: 'Surowy requestAnimationFrame',
    target: 'src/pages/settings/main.ts',
    content: fixture('src/pages/library/frame.ts'),
    expected: 'no-restricted-globals',
  },
  {
    rule: 'Date.now() i new Date() poza modułem czasu',
    target: 'src/i18n/appName.ts',
    content: fixture('src/pages/library/clock.ts'),
    expected: 'no-restricted-globals',
  },
  {
    rule: 'Surowy HTML w komponencie',
    target: 'src/pages/settings/Settings.svelte',
    content: fixture('src/pages/library/Html.svelte'),
    expected: 'svelte/no-at-html-tags',
  },
  {
    rule: 'Pomijanie testu',
    target: 'tests/githooks/pre-commit.test.ts',
    content: SKIPPED_TEST,
    expected: 'vitest/no-disabled-tests',
  },
  {
    rule: 'Surowy HTML wstawiany do stron dodatku',
    target: 'src/background/index.ts',
    content: fixture('src/pages/library/html.ts'),
    expected: 'no-restricted-properties',
  },
  {
    rule: 'Kod z internetu i wysyłanie czegokolwiek poza przeglądarkę',
    target: 'src/pages/settings/main.ts',
    content: fixture('src/background/network.ts'),
    expected: 'no-restricted-syntax',
  },
  {
    rule: 'Teksty interfejsu poza src/i18n/',
    target: 'src/pages/settings/Settings.svelte',
    content: fixture('src/pages/settings/Texts.svelte'),
    expected: 'yoink/no-hardcoded-text',
  },
  {
    rule: 'Komentarze dłuższe niż 3 linie i zakomentowany kod',
    target: 'src/i18n/appName.ts',
    content: fixture('src/background/comments.ts'),
    expected: 'yoink/comment-limits',
  },
];

/** Przebiegi haka: w każdym naruszenia w różnych plikach, żeby jeden start ESLinta sprawdził ich kilka naraz. */
function lintBatches(): (typeof LINT_CASES)[] {
  const batches: (typeof LINT_CASES)[] = [];
  for (const item of LINT_CASES) {
    const batch = batches.find((b) => !b.some((other) => other.target === item.target));
    if (batch) batch.push(item);
    else batches.push([item]);
  }
  return batches;
}

/** Wyjście ESLinta (format stylish) podzielone na pliki: nagłówkiem jest ścieżka, a błędy są pod nią z wcięciem. */
function lintSections(output: string, paths: string[]): Map<string, string> {
  const sections = new Map<string, string>();
  let current: string | undefined;
  for (const line of output.split('\n')) {
    if (!line.startsWith(' ')) current = paths.find((path) => line.trimEnd().endsWith(`/${path}`));
    else if (current) sections.set(current, `${sections.get(current) ?? ''}${line}\n`);
  }
  return sections;
}

describe('hak przed commitem zatrzymuje naruszenia twardych reguł', () => {
  beforeAll(() => {
    mkdirSync(join(WORK_DIR, 'objects'), { recursive: true });
  });

  it('przepuszcza czysty HEAD', { timeout: HOOK_TIMEOUT_MS }, () => {
    const { status, output } = runHook({});
    expect(output).toContain('repo-guard OK');
    expect(status).toBe(0);
  });

  it.each(GUARD_CASES)('strażnik: $rule', { timeout: HOOK_TIMEOUT_MS }, ({ path, content, expected }) => {
    const { status, output } = runHook({ [path]: content });
    expect(output).toContain(expected);
    expect(status).toBe(1);
  });

  it.each(lintBatches().map((batch) => [batch.map((c) => c.rule).join('; '), batch] as const))(
    'ESLint: %s',
    { timeout: HOOK_TIMEOUT_MS },
    (_, batch) => {
      const { status, output } = runHook(Object.fromEntries(batch.map((c) => [c.target, c.content])));
      const sections = lintSections(
        output,
        batch.map((c) => c.target),
      );
      const caught = batch.map((c) => [c.rule, sections.get(c.target)?.includes(c.expected) ?? false]);
      expect(status).toBe(1);
      expect(Object.fromEntries(caught)).toEqual(Object.fromEntries(batch.map((c) => [c.rule, true])));
    },
  );
});
