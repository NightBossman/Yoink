// npm run shots (WG-15): zrzuty widoków dodatku w profilach z TE-11 do .cache/zrzuty/, każdy w trzech wersjach:
// zwykłej, „zmrużone oczy” (mała i rozmyta) i bez koloru (mała, w skali szarości). Do repo nie trafiają.
// Tylko wybrane widoki: npm run shots -- --grep ustawienia.
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test } from '../support/fixtures';
import { SCREEN_PROFILES, VIEWS } from '../support/views';

const SHOTS_DIR = join(import.meta.dirname, '..', '..', '.cache', 'zrzuty');
const SMALL_WIDTH = 640;

/** Zapisuje pomniejszoną wersję zrzutu z filtrem CSS, rysowaną przez tego samego Firefoksa. */
async function saveSmall(page: Page, png: Buffer, file: string, filter: string): Promise<void> {
  const preview = await page.context().newPage();
  const source = `data:image/png;base64,${png.toString('base64')}`;
  await preview.setContent(
    `<body style="margin:0"><img style="display:block;width:${String(SMALL_WIDTH)}px;filter:${filter}" src="${source}"></body>`,
  );
  const image = preview.locator('img');
  await image.evaluate((element: HTMLImageElement) => element.decode());
  await image.screenshot({ path: file });
  await preview.close();
}

for (const view of VIEWS) {
  for (const profile of SCREEN_PROFILES[view.kind]) {
    test(`${view.name} · ${profile.name}`, async ({ page }) => {
      await page.setViewportSize(profile);
      await page.goto(view.path);
      await page.evaluate(() => document.fonts.ready);
      const base = join(SHOTS_DIR, `${view.name}-${profile.name}`);
      const png = await page.screenshot({ path: `${base}.png` });
      await saveSmall(page, png, `${base}-zmruzone.png`, 'blur(2px)');
      await saveSmall(page, png, `${base}-szarosc.png`, 'grayscale(1)');
    });
  }
}
