// Firefox Playwrighta kieruje hosty stron testowych na serwer testowy (HOST_PREFS), tak jak Firefox drugiego
// poziomu; strony testowe to cudze strony, więc ten test nie wstawia atrapy browser.*.
import { expect, test } from '@playwright/test';
import { testPageUrl } from '../support/testServer';

test('pl.wikipedia.test i en.wikipedia.test to dwa hosty z różnymi stronami', async ({ page }) => {
  const read = () => page.evaluate(() => [location.hostname, document.documentElement.lang]);

  await page.goto(testPageUrl('pl.wikipedia.test'));
  expect(await read()).toEqual(['pl.wikipedia.test', 'pl']);
  await page.goto(testPageUrl('en.wikipedia.test'));
  expect(await read()).toEqual(['en.wikipedia.test', 'en']);
});
