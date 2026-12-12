// Karta ustawień jako strona z atrapą browser.* (TE-10): sekcje po jednej na ekranie, wybierane przełącznikiem,
// myszą, klawiaturą i adresem; „Zgarnianie” wstrzymuje i wznawia Yoinka i wybiera liczbę pozycji w menu; „O dodatku”
// pokazuje wersję z package.json i autorów z AUTORZY.md, a licencje.txt leży w paczce (WG-13); „Ogranicz ruch”
// zapisuje ustawienie i od razu zmienia ruch strony, prośba systemu działa przy wyłączonym przełączniku, a
// „Przywróć domyślne” jest aktywne tylko po zmianie.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Page } from '@playwright/test';
import { TEXTS } from '@/i18n/texts';
import manifest from '@/manifest.json' with { type: 'json' };
import { readCredits } from '../../tools/build/credits';
import { expect, test } from '../support/fixtures';

const ROOT = resolve(import.meta.dirname, '..', '..');
const { version } = JSON.parse(readFileSync(resolve(ROOT, 'package.json'), 'utf8')) as { version: string };
const CREDITS = readCredits(readFileSync(resolve(ROOT, 'AUTORZY.md'), 'utf8'));
const T = TEXTS.settings;

async function openSettings(page: Page, hash = ''): Promise<void> {
  await page.goto(`${manifest.options_ui.page}${hash}`);
  await expect(page.getByRole('tablist')).toBeVisible();
}

function stored(page: Page): Promise<Record<string, unknown>> {
  return page.evaluate(() => browser.storage.local.get(null));
}

test('sekcje są po jednej na ekranie i wybiera się je kliknięciem, strzałkami i adresem', async ({ page }) => {
  await openSettings(page);
  const capture = page.getByRole('tab', { name: T.sections.capture });
  const appearance = page.getByRole('tab', { name: T.sections.appearanceSound });
  const about = page.getByRole('tab', { name: T.sections.about });
  await expect(capture).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel')).toHaveCount(1);
  await expect(page.getByRole('tabpanel')).toContainText(T.options.paused.label);

  await appearance.click();
  await expect(page.getByRole('tabpanel', { name: T.sections.appearanceSound })).toContainText(
    T.options.reduceMotion.label,
  );
  await about.click();
  await expect(about).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel', { name: T.sections.about })).toContainText(T.about.credits);
  expect(new URL(page.url()).hash).toBe('#o-dodatku');

  await page.keyboard.press('ArrowLeft');
  await expect(appearance).toBeFocused();
  await expect(appearance).toHaveAttribute('aria-selected', 'true');

  await openSettings(page, '#o-dodatku');
  await expect(page.getByRole('tab', { name: T.sections.about })).toHaveAttribute('aria-selected', 'true');
});

test('„O dodatku” pokazuje wersję z package.json i autorów z AUTORZY.md z odnośnikami do źródeł', async ({ page }) => {
  await openSettings(page, '#o-dodatku');
  const about = page.getByRole('tabpanel', { name: T.sections.about });
  await expect(about).toContainText(`${T.about.version} ${version}`);
  const links = about.getByRole('listitem').getByRole('link');
  await expect(links).toHaveCount(CREDITS.length);
  for (const [index, credit] of CREDITS.entries()) {
    await expect(links.nth(index)).toContainText(credit.name);
    await expect(links.nth(index)).toHaveAttribute('href', credit.source);
    await expect(links.nth(index)).toHaveAttribute('target', '_blank');
  }
});

test('licencje.txt z paczki ma licencję Yoinka i każdego pakietu, z którego coś trafiło do paczki', async ({
  page,
}) => {
  await openSettings(page, '#o-dodatku');
  const href = await page.getByRole('link', { name: T.about.licenses }).getAttribute('href');
  const response = await page.request.get(href ?? '');
  const text = await response.text();
  expect(text.startsWith(String.fromCodePoint(0xfeff))).toBe(true);
  for (const name of [`Yoink ${version} · MIT`, 'svelte ', '@fontsource-variable/inter ', '@lucide/svelte '])
    expect(text).toContain(name);
  expect(text).toContain('SIL OPEN FONT LICENSE');
});

test('„Wstrzymaj Yoinka” i „Wznów Yoinka” zmieniają stan i zapisują ustawienie `paused`', async ({ page }) => {
  await openSettings(page);
  const row = page.getByRole('tabpanel', { name: T.sections.capture });
  const restore = row.getByRole('button', { name: T.restoreDefaults });
  await expect(row).toContainText(TEXTS.status.ok);
  await expect(restore).toBeDisabled();

  await row.getByRole('button', { name: TEXTS.menus.pause }).click();
  await expect(row.getByRole('button', { name: TEXTS.menus.resume })).toBeVisible();
  await expect(row).toContainText(TEXTS.status.paused);
  await expect.poll(() => stored(page)).toMatchObject({ paused: true });
  await expect(restore).toBeEnabled();

  await row.getByRole('button', { name: TEXTS.menus.resume }).click();
  await expect(row.getByRole('button', { name: TEXTS.menus.pause })).toBeVisible();
  await expect.poll(() => stored(page)).toMatchObject({ paused: false });
});

test('„Pozycje w menu” zapisują jedną albo dwie pozycje, a „Przywróć domyślne” wraca do jednej', async ({ page }) => {
  await openSettings(page);
  const items = page.getByRole('combobox', { name: T.options.menuItems.label });
  await expect(items).toHaveValue('single');

  await items.selectOption({ label: T.options.menuItems.split });
  await expect.poll(() => stored(page)).toMatchObject({ menuItems: 'split' });
  await expect(items).toHaveValue('split');

  await page.getByRole('button', { name: T.restoreDefaults }).click();
  await expect(items).toHaveValue('single');
  await expect.poll(() => stored(page)).toMatchObject({ menuItems: 'single', paused: false });
});

test('„Ogranicz ruch” zapisuje ustawienie i od razu ogranicza ruch strony', async ({ page }) => {
  await openSettings(page, '#wyglad-i-dzwiek');
  const motion = page.getByRole('switch', { name: T.options.reduceMotion.label });
  const restore = page.getByRole('button', { name: T.restoreDefaults });
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'full');
  await expect(motion).toHaveAttribute('aria-checked', 'false');
  await expect(restore).toBeDisabled();

  await motion.click();
  await expect(motion).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');
  await expect(page.getByText(T.on, { exact: true })).toBeVisible();
  await expect.poll(() => stored(page)).toMatchObject({ reduceMotion: true });

  await restore.click();
  await expect(motion).toHaveAttribute('aria-checked', 'false');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'full');
  await expect(restore).toBeDisabled();
  await expect.poll(() => stored(page)).toMatchObject({ reduceMotion: false });
});

test('prośba systemu o ograniczony ruch działa przy wyłączonym przełączniku i ma swoją uwagę', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openSettings(page, '#wyglad-i-dzwiek');
  await expect(page.getByRole('switch', { name: T.options.reduceMotion.label })).toHaveAttribute(
    'aria-checked',
    'false',
  );
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');
  await expect(page.getByText(T.systemReducedMotion)).toBeVisible();
});
