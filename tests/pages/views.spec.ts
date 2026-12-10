// Test dymny pierwszego poziomu (TE-10): każdy widok dodatku w każdym swoim profilu ekranu (TE-11) wczytuje się
// z atrapą browser.*, bez błędów, bez naruszeń dostępności według axe-core (WG-15) i z symetrycznymi blokami
// data-os przy skalowaniu ekranu 100% i 125% (WG-16).
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '../support/fixtures';
import { measureSymmetry } from '../support/symmetry';
import { SCREEN_PROFILES, VIEWS } from '../support/views';

for (const view of VIEWS) {
  for (const profile of SCREEN_PROFILES[view.kind]) {
    test(`${view.name} · ${profile.name}: atrapa, dostępność, symetria, bez błędów`, async ({ page, pageErrors }) => {
      await page.setViewportSize(profile);
      await page.goto(view.path);
      await page.evaluate(() => document.fonts.ready);

      expect.soft(await page.evaluate(() => 'browser' in globalThis)).toBe(true);
      const axe = await new AxeBuilder({ page }).analyze();
      expect.soft(axe.violations.map((violation) => `${violation.id}: ${violation.help}`)).toEqual([]);
      expect.soft(await measureSymmetry(page)).toEqual([]);
      expect.soft(pageErrors).toEqual([]);
    });
  }
}

test.describe('skalowanie ekranu 125%', () => {
  test.use({ deviceScaleFactor: 1.25 });

  for (const view of VIEWS) {
    for (const profile of SCREEN_PROFILES[view.kind]) {
      test(`${view.name} · ${profile.name}: symetria`, async ({ page }) => {
        await page.setViewportSize(profile);
        await page.goto(view.path);
        await page.evaluate(() => document.fonts.ready);
        expect(await measureSymmetry(page)).toEqual([]);
      });
    }
  }
});
