// Sprawdzenie pomiaru symetrii (WG-16) na wzorcowych blokach: symetryczne przechodzą przy skali 100% i 125%,
// a przesunięcie o piksel w kolumnie, w rzędzie przycisków i w linii tekstu zostaje wykryte.
import { expect, test } from '@playwright/test';
import { measureSymmetry } from '../support/symmetry';

function blocks(shift: { column?: string; buttons?: string; title?: string } = {}): string {
  return `<!doctype html><html lang="pl"><body style="margin:0">
    <div data-os="kolumna" style="width:400px;display:flex;flex-direction:column;align-items:center">
      <div style="width:101px;height:20px;${shift.column ?? ''}"></div><div style="width:60px;height:20px"></div>
    </div>
    <div data-os="przyciski" style="width:400px;display:flex;justify-content:center;gap:12px">
      <button style="${shift.buttons ?? ''}">Otwórz magazyn</button><button>Ustawienia</button>
    </div>
    <h1 data-os="tytul" style="width:400px;padding:0 10px;text-align:center;${shift.title ?? ''}">Yoink</h1>
  </body></html>`;
}

for (const scale of [1, 1.25]) {
  test.describe(`skala ${String(scale * 100)}%`, () => {
    test.use({ deviceScaleFactor: scale });

    test('symetryczne bloki przechodzą', async ({ page }) => {
      await page.setContent(blocks());
      expect(await measureSymmetry(page)).toEqual([]);
    });

    test('przesunięcie o piksel zostaje wykryte w każdym rodzaju bloku', async ({ page }) => {
      await page.setContent(
        blocks({ column: 'margin-left:2px', buttons: 'margin-left:2px', title: 'text-indent:1px' }),
      );
      const issues = await measureSymmetry(page);
      expect(issues.map((issue) => `${issue.block}:${String(issue.row)}`)).toEqual([
        'kolumna:0',
        'przyciski:0',
        'tytul:0',
      ]);
    });
  });
}
