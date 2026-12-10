// Pierwszy poziom testów w Firefoksie (TE-10, D-0040): zbudowane strony dodatku z dist/ jako zwykłe strony
// w Firefoksie Playwrighta, na serwerze testowym (SR-07), z atrapą browser.* (TE-04) i axe-core (WG-15).
// Projekt „strony” to testy (npm run test:pages), a „zrzuty” to npm run shots do .cache/zrzuty/ (WG-15, TE-11).
import { defineConfig } from '@playwright/test';
import { HOST_PREFS } from './tests/support/firefoxPrefs';
import { ADDON_PAGES_URL } from './tests/support/testServer';

export default defineConfig({
  testDir: 'tests/pages',
  testMatch: '**/*.spec.ts',
  outputDir: '.cache/playwright',
  globalSetup: './tests/support/pagesSetup.ts',
  fullyParallel: true,
  forbidOnly: true,
  workers: Number(process.env.LIMIT_CORES) || undefined,
  reporter: process.env.CI ? 'github' : 'line',
  use: {
    browserName: 'firefox',
    baseURL: ADDON_PAGES_URL,
    launchOptions: { firefoxUserPrefs: HOST_PREFS },
  },
  projects: [
    { name: 'strony', testIgnore: 'shots.spec.ts' },
    { name: 'zrzuty', testMatch: 'shots.spec.ts' },
  ],
});
