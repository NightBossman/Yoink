// Sprawdza granice reguły komentarzy na przypadkach brzegowych: proza z nawiasami, dwukropkami i adresami nie jest
// kodem, opis pliku ma limit 6 linii także po linii #!, a kod rozpoznany w jednej linii wśród prozy jest zgłaszany.
import { beforeAll, describe, expect, it } from 'vitest';
import { lintAs, warmUpLinter } from '../../support/lint';

const RULE = 'yoink/comment-limits';

const lines = (count: number, prefix = '// '): string =>
  Array.from({ length: count }, (_, index) => `${prefix}Linia ${String(index + 1)}.`).join('\n');

const rulesIn = async (path: string, code: string): Promise<(string | null)[]> =>
  (await lintAs(path, code)).map(({ rule }) => rule);

beforeAll(warmUpLinter, 60_000);

describe('komentarze dozwolone', () => {
  it.each([
    ['nawias z zasadą', '// Wyjątek (WD-09)'],
    ['dwukropek', '// Uwaga: tak'],
    ['odwołanie', '// patrz HAK-009'],
    ['jedno słowo', '// Sprawdzone'],
    ['adres', '// https://example.test/a/b'],
    ['wyliczenie', '// liczby: 1, 2, 3'],
    ['odsyłacz na końcu', '// Zasady: SR-13.'],
    ['komentarz dokumentujący', '/** Opis pola. */'],
    ['kod w backtickach', '// `fetch()` jest zakazany w całym kodzie dodatku'],
    ['flaga polecenia', '// --strictPort'],
  ])('%s', async (_, comment) => {
    expect(await rulesIn('src/a.ts', `export const a = 1;\n${comment}\nexport const b = 2;\n`)).toEqual([]);
  });

  it('trzy linie treści w bloku, także ze znacznikami `/**` i `*/` w osobnych liniach', async () => {
    const code = `export const a = 1;\n${lines(3)}\n/**\n${lines(3, ' * ')}\n */\nexport const b = 2;\n`;
    expect(await rulesIn('src/a.ts', code)).toEqual([]);
  });

  it('opis pliku do 6 linii, także po linii #! w skrypcie', async () => {
    expect(await rulesIn('src/a.ts', `${lines(6)}\nexport const a = 1;\n`)).toEqual([]);
    expect(await rulesIn('scripts/a.mjs', `#!/usr/bin/env node\n${lines(6)}\nexport const a = 1;\n`)).toEqual([]);
  });

  it('komentarz na końcu linii kodu nie łączy się z blokiem pod nim', async () => {
    const code = `export const a = 1; // Na końcu.\n${lines(3)}\nexport const b = 2;\n`;
    expect(await rulesIn('src/a.ts', code)).toEqual([]);
  });

  it('opis komponentu do 6 linii i komentarz svelte-ignore', async () => {
    const code = `<!-- @component\n${lines(6, '  ')}\n-->\n<!-- svelte-ignore a11y_autofocus -->\n<input autofocus />\n`;
    expect(await rulesIn('src/A.svelte', code)).toEqual([]);
  });
});

describe('komentarze zgłaszane', () => {
  it.each([
    ['wywołanie metody', '// el.focus()'],
    ['deklaracja', '// const total = 0'],
    ['return', '// return value;'],
    ['wywołanie ze średnikiem', '// render(items);'],
    ['zwiększenie', '// count++'],
    ['linia kodu pod prozą', '// Stara wersja:\n// cache.clear();'],
  ])('%s', async (_, comment) => {
    expect(await rulesIn('src/a.ts', `export const a = 1;\n${comment}\nexport const b = 2;\n`)).toEqual([RULE]);
  });

  it('czwarta linia poza opisem pliku', async () => {
    expect(await rulesIn('src/a.ts', `export const a = 1;\n${lines(4)}\nexport const b = 2;\n`)).toEqual([RULE]);
  });

  it('siódma linia opisu komponentu', async () => {
    expect(await rulesIn('src/A.svelte', `<!-- @component\n${lines(7, '  ')}\n-->\n<p></p>\n`)).toEqual([RULE]);
  });
});
