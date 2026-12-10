// Pierwszy poziom testów (TE-10): każda strona w Playwrighcie dostaje atrapę browser.* przed własnymi skryptami
// i zbiera błędy konsoli, które test może sprawdzić przez pageErrors.
import { test as base, expect } from '@playwright/test';
import { installBrowserMock } from './browserMock';
import { ADDON_ID } from './firefoxPrefs';
import { ADDON_PAGES_URL } from './testServer';

type Fixtures = {
  /** Błędy strony: nieobsłużone wyjątki i console.error, w kolejności wystąpienia. */
  pageErrors: string[];
};

export const test = base.extend<Fixtures>({
  pageErrors: async ({ page }, use) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    await use(errors);
  },
  page: async ({ page }, use) => {
    await page.addInitScript(installBrowserMock, { id: ADDON_ID, baseUrl: ADDON_PAGES_URL });
    await use(page);
  },
});

export { expect };
