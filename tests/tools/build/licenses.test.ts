// Plik licencje.txt (WG-13): nazwy pakietów npm z identyfikatorów modułów i plików zasobów (także z zagnieżdżonych
// node_modules, ścieżek Windows i parametrów zapytania), odczyt licencji pakietu i układ pliku ze znakiem BOM.
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { formatLicenses, packagesIn, readPackage } from '../../../tools/build/licenses';

describe('pakiety w paczce dodatku', () => {
  it('nazwa pakietu z ostatniego node_modules w ścieżce, z zakresem, bez powtórzeń i zapytań', () => {
    expect(
      packagesIn([
        'C:\\Projekt\\node_modules\\svelte\\src\\internal\\client\\index.js',
        '/projekt/node_modules/svelte/src/index-client.js?commonjs-proxy',
        '../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
        '/projekt/node_modules/a/node_modules/@scope/b/index.js',
        '/projekt/src/pages/settings/main.ts',
        '\0vite/preload-helper.js',
      ]),
    ).toEqual(['@fontsource-variable/inter', '@scope/b', 'svelte']);
  });

  it('czyta nazwę, wersję, licencję i tekst z pliku licencji, a pakiet bez niego przerywa budowanie', () => {
    const folder = mkdtempSync(join(tmpdir(), 'yoink-licencje-'));
    writeFileSync(join(folder, 'package.json'), JSON.stringify({ name: 'x', version: '1.2.3', license: 'MIT' }));
    expect(() => readPackage(folder)).toThrow('Pakiet x trafia do paczki dodatku, ale nie ma pliku licencji.');
    writeFileSync(join(folder, 'LICENSE.md'), 'Copyright (c) Ktoś\r\n');
    expect(readPackage(folder)).toEqual({
      name: 'x',
      version: '1.2.3',
      license: 'MIT',
      text: 'Copyright (c) Ktoś\r\n',
    });
  });

  it('prawdziwy pakiet z node_modules ma tekst licencji', () => {
    const svelte = readPackage(resolve(import.meta.dirname, '..', '..', '..', 'node_modules', 'svelte'));
    expect(svelte.license).toBe('MIT');
    expect(svelte.text).toContain('Permission is hereby granted');
  });
});

describe('układ licencje.txt', () => {
  it('BOM, nagłówek, potem każda pozycja w ramce z wersją i licencją, końce linii LF', () => {
    const text = formatLicenses({ title: 'Tytuł', intro: 'Wstęp.' }, [
      { name: 'Yoink', version: '0.1.0', license: 'MIT', text: 'Licencja Yoinka\r\n' },
      { name: 'svelte', version: '5.0.0', license: 'MIT', text: '\nTekst Svelte\n' },
    ]);
    const rule = '='.repeat(78);
    expect(text).toBe(
      `${String.fromCodePoint(0xfeff)}Tytuł\n\nWstęp.\n\n${rule}\nYoink 0.1.0 · MIT\n${rule}\n\nLicencja Yoinka\n\n\n` +
        `${rule}\nsvelte 5.0.0 · MIT\n${rule}\n\nTekst Svelte\n`,
    );
  });
});
