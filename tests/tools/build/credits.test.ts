// Autorzy do „O dodatku” z AUTORZY.md (WG-13): prawdziwy plik daje wpisy z adresami źródeł, a tabela bez kolumn
// albo wiersz bez adresu przerywa budowanie, zamiast po cichu zniknąć z sekcji.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readCredits } from '../../../tools/build/credits';

const AUTHORS = readFileSync(resolve(import.meta.dirname, '..', '..', '..', 'AUTORZY.md'), 'utf8');

describe('autorzy z AUTORZY.md', () => {
  it('prawdziwy plik daje każdy wiersz tabel z nazwą, autorem, adresem źródła i licencją', () => {
    const credits = readCredits(AUTHORS);
    expect(credits.map((credit) => credit.name)).toEqual(['Słownik odmian (PoliMorf)', 'Manrope', 'Inter', 'Lucide']);
    expect(credits.find((credit) => credit.name === 'Inter')).toEqual({
      name: 'Inter',
      author: 'Rasmus Andersson',
      source: 'https://github.com/rsms/inter',
      license: 'SIL Open Font License 1.1',
    });
    for (const credit of credits) expect(credit.source).toMatch(/^https?:\/\/\S+[^,]$/);
  });

  it('pusta tabela nie daje wpisów, a tekst poza tabelami jest pomijany', () => {
    const markdown =
      '# Autorzy\n\nZdanie z | kreską.\n\n| Plik w repo | Autor | Źródło | Licencja | Zmiany |\n|---|---|---|---|---|\n';
    expect(readCredits(markdown)).toEqual([]);
  });

  it('tabela bez kolumny „Autor” albo wiersz bez adresu źródła przerywa budowanie', () => {
    expect(() => readCredits('| Font | Źródło | Licencja |\n|---|---|---|\n| X | https://x.test | MIT |\n')).toThrow(
      'nie ma kolumn: Autor',
    );
    expect(() =>
      readCredits('| Font | Autor | Źródło | Licencja |\n|---|---|---|---|\n| X | Ktoś | pakiet `x` | MIT |\n'),
    ).toThrow('wiersz „X” nie ma adresu źródła');
  });
});
