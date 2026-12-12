// Sprawdzenie katalogu zdarzeń (`npm run check:events`): przechodzi na repo, a na zmienionych kopiach typów zdarzeń
// i katalogu zgłasza brakujący wiersz, inny ładunek, zły rodzaj, pole złożone albo nie tylko do odczytu, podwójny
// wiersz i wiersz bez typu. Skrypt czyta pliki względem folderu roboczego, więc kopie leżą w folderze tymczasowym.
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';

const ROOT = resolve(import.meta.dirname, '..', '..');
const SCRIPT = join(ROOT, 'scripts', 'check-events.mjs');
const CODE = readFileSync(join(ROOT, 'src', 'messages', 'events.ts'), 'utf8');
const DOCS = readFileSync(join(ROOT, 'docs', 'ZDARZENIA.md'), 'utf8');
const TEMP = join(ROOT, '.cache', 'testy');
const folders: string[] = [];

/** Uruchamia sprawdzenie w folderze z podanymi kopiami plików i zwraca kod wyjścia oraz wypisany tekst. */
function check(code: string, docs: string, cwd?: string): { status: number | null; output: string } {
  let folder = cwd;
  if (folder === undefined) {
    mkdirSync(TEMP, { recursive: true });
    folder = mkdtempSync(join(TEMP, 'zdarzenia-'));
    folders.push(folder);
    mkdirSync(join(folder, 'src', 'messages'), { recursive: true });
    mkdirSync(join(folder, 'docs'));
    writeFileSync(join(folder, 'src', 'messages', 'events.ts'), code);
    writeFileSync(join(folder, 'docs', 'ZDARZENIA.md'), docs);
  }
  const result = spawnSync(process.execPath, [SCRIPT], { cwd: folder, encoding: 'utf8' });
  return { status: result.status, output: result.stdout + result.stderr };
}

/** Kopia z jedną podmianą, która musi się udać, żeby test sprawdzał to, co mówi. */
function replaced(text: string, from: string, to: string): string {
  if (!text.includes(from)) throw new Error(`Brak fragmentu do podmiany: ${from}`);
  return text.replace(from, () => to);
}

const INSTALLED_ROW = /^\| `addonInstalled` .*\n/m;

afterAll(() => {
  for (const folder of folders) rmSync(folder, { recursive: true, force: true });
});

describe('sprawdzenie katalogu zdarzeń', () => {
  it('przechodzi na kodzie i katalogu z repo', () => {
    const result = check(CODE, DOCS, ROOT);
    expect(result.status).toBe(0);
    expect(result.output).toMatch(/check:events OK \(zdarzeń: \d+\)/);
  });

  it.each([
    [
      'brak wiersza w katalogu',
      CODE,
      DOCS.replace(INSTALLED_ROW, ''),
      'addonInstalled: zdarzenie z kodu nie ma wiersza',
    ],
    [
      'inny ładunek',
      replaced(CODE, '  readonly version: string;', '  readonly version: string;\n  readonly channel: string;'),
      DOCS,
      'addonInstalled: ładunek w kodzie: version, channel; w katalogu: version',
    ],
    [
      'zdarzenie dodatku bez pola at',
      replaced(
        CODE,
        "  readonly kind: 'addonInstalled';\n  readonly at: Timestamp;",
        "  readonly kind: 'addonInstalled';",
      ),
      DOCS,
      'addonInstalled: nie ma pola at, więc należy do „Zdarzeń interfejsu”',
    ],
    [
      'pole złożone',
      replaced(CODE, '  readonly version: string;', '  readonly version: readonly string[];'),
      DOCS,
      'addonInstalled: pole version ma typ złożony',
    ],
    [
      'pole nie tylko do odczytu',
      replaced(CODE, '  readonly version: string;', '  version: string;'),
      DOCS,
      'addonInstalled: pole version nie jest tylko do odczytu',
    ],
    [
      'typ poza sumą zdarzeń',
      replaced(CODE, '  | AddonInstalledEvent\n', ''),
      DOCS,
      'addonInstalled: typ AddonInstalledEvent nie należy do YoinkEvent',
    ],
    [
      'podwójny wiersz',
      CODE,
      DOCS.replace(INSTALLED_ROW, (row) => row + row),
      'addonInstalled: zdarzenie występuje w katalogu więcej niż raz',
    ],
    [
      'wiersz bez typu',
      CODE,
      DOCS.replace(INSTALLED_ROW, (row) => `${row}| \`snippetEaten\` | nigdy | — | — |\n`),
      'snippetEaten: wiersz katalogu bez typu',
    ],
  ])('zgłasza rozbieżność: %s', (_name, code, docs, message) => {
    const result = check(code, docs);
    expect(result.status).toBe(1);
    expect(result.output).toContain(message);
  });
});
