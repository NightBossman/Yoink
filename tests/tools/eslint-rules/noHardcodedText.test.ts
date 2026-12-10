// Sprawdza granice reguły tekstów na sztywno: nazwy klas, identyfikatory, wyrażenia regularne i znaki bez liter
// przechodzą, src/i18n/ jest wolne od reguły, a tekst we właściwości komponentu albo w pozycji menu jest zgłaszany.
import { beforeAll, describe, expect, it } from 'vitest';
import { lintAs, warmUpLinter } from '../../support/lint';

const RULE = 'yoink/no-hardcoded-text';
const HEADER = '<!-- @component Komponent. -->\n';

const rulesIn = async (path: string, code: string): Promise<(string | null)[]> =>
  (await lintAs(path, code)).map(({ rule }) => rule);

beforeAll(warmUpLinter, 60_000);

describe('teksty dozwolone', () => {
  it('src/i18n/ trzyma teksty po polsku', async () => {
    expect(await rulesIn('src/i18n/extra.ts', "export const SAVED = 'Zgarnięto';\n")).toEqual([]);
  });

  it('identyfikatory, strefa czasowa i wyrażenie regularne w kodzie', async () => {
    const code =
      "export const kind = { type: 'capture', zone: 'Europe/Warsaw' };\nexport const letters = /[ąę]/u;\n" +
      "export function mark(el: HTMLElement): void {\n  el.dataset.kind = 'word';\n}\n";
    expect(await rulesIn('src/background/a.ts', code)).toEqual([]);
  });

  it('klasy, liczby, separatory i teksty z src/i18n/ w komponencie', async () => {
    const code =
      `${HEADER}<script lang="ts">\n  import { TEXTS } from '../i18n/texts';\n  let n = $state(3);\n</script>\n\n` +
      `<p class="licznik" aria-hidden="true">{n} · {TEXTS.settingsTitle} — 100%</p>\n`;
    expect(await rulesIn('src/pages/A.svelte', code)).toEqual([]);
  });
});

describe('teksty zgłaszane', () => {
  it('właściwość komponentu czytana przez człowieka', async () => {
    const code = `${HEADER}<script lang="ts">\n  import Button from './Button.svelte';\n</script>\n\n<Button label="Zapisz" />\n`;
    expect(await rulesIn('src/pages/A.svelte', code)).toEqual([RULE]);
  });

  it('tytuł pozycji menu w tle', async () => {
    const code = "export const item = { id: 'capture', title: 'Zgarnij' };\n";
    expect(await rulesIn('src/background/a.ts', code)).toEqual([RULE]);
  });
});
