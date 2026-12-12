// Jedna karta ustawień (RZ-09) na pierwszym poziomie: druga karta tej samej strony ogłasza się na drodze zdarzeń
// (kanał stron), zadomowiona pierwsza przełącza na siebie (karta i okno), a druga zamyka się sama; z dwóch kart
// otwartych naraz zostaje dokładnie jedna (D-0061, D-0063).
import type { Page } from '@playwright/test';
import manifest from '@/manifest.json' with { type: 'json' };
import type { EventMessage } from '@/messages/bus';
import type { BrowserMockCall, BrowserMockReads } from '../support/browserMock';
import { expect, test } from '../support/fixtures';

/** Czas od wczytania, po którym karta jest zadomowiona (SETTLE_MS w src/pages/singleTab.ts), z zapasem. */
const SETTLED_MS = 600;

function calls(page: Page): Promise<BrowserMockCall[]> {
  return page.evaluate(
    () => (globalThis as typeof globalThis & { browserMockCalls: BrowserMockCall[] }).browserMockCalls,
  );
}

function tabId(page: Page): Promise<number | undefined> {
  return page.evaluate(async () => (await browser.tabs.getCurrent())?.id);
}

const closed = async (page: Page): Promise<boolean> => (await calls(page)).some(([method]) => method === 'tabs.remove');

test('druga karta ustawień przełącza na zadomowioną pierwszą i sama się zamyka', async ({ page, context }) => {
  await page.goto(manifest.options_ui.page);
  await expect.poll(() => page.evaluate(() => performance.now())).toBeGreaterThan(SETTLED_MS);
  expect(await calls(page)).toEqual([]);

  const second = await context.newPage();
  await second.goto(manifest.options_ui.page);
  const firstId = await tabId(page);
  const secondId = await tabId(second);

  await expect.poll(() => calls(second)).toEqual([['tabs.remove', secondId]]);
  expect(await calls(page)).toEqual([
    ['tabs.update', firstId, { active: true }],
    ['windows.update', 1, { focused: true }],
  ]);
});

test('druga karta zamyka się dopiero po pierwszym odczycie ustawień (HAK-082)', async ({ page, context }) => {
  await page.goto(manifest.options_ui.page);
  await expect.poll(() => page.evaluate(() => performance.now())).toBeGreaterThan(SETTLED_MS);
  const second = await context.newPage();
  await second.addInitScript(() => {
    const own = globalThis as typeof globalThis & BrowserMockReads & { focusHeard?: boolean };
    own.browserMockHoldReads = true;
    new BroadcastChannel('yoink-pages').addEventListener('message', ({ data }: MessageEvent<EventMessage>) => {
      if (data.event.kind === 'addonPageFocused') own.focusHeard = true;
    });
  });
  await second.goto(manifest.options_ui.page);

  await expect.poll(() => second.evaluate(() => (globalThis as { focusHeard?: boolean }).focusHeard)).toBe(true);
  expect(await closed(second)).toBe(false);
  await second.evaluate(() => (globalThis as BrowserMockReads).browserMockReleaseReads?.());
  await expect.poll(() => closed(second)).toBe(true);
});

test('z dwóch kart otwartych naraz zostaje dokładnie jedna', async ({ context }) => {
  const pages = await Promise.all([context.newPage(), context.newPage()]);
  await Promise.all(pages.map((page) => page.goto(manifest.options_ui.page)));
  await expect.poll(async () => (await Promise.all(pages.map(closed))).filter(Boolean).length).toBe(1);
  await expect.poll(() => pages[0].evaluate(() => performance.now())).toBeGreaterThan(SETTLED_MS);
  expect((await Promise.all(pages.map(closed))).filter(Boolean)).toHaveLength(1);
});
