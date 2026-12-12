// Karta ustawień w dodatku wczytanym do Firefoksa (TE-10): „Ustawienia” z panelu dodatków otwierają jedną kartę,
// a ponowne otwarcie przełącza na nią, także gdy ktoś otworzy adres w drugiej karcie (RZ-09); „O dodatku” pokazuje
// wersję z package.json, a licencje.txt jest w paczce (WG-13); przy piśmie 150% nic nie wypada za krawędź (TE-11).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { TEXTS } from '@/i18n/texts';
import manifest from '@/manifest.json' with { type: 'json' };
import { FirefoxSession, waitUntil, type Tab } from '../support/firefox';
import { SCREEN_PROFILES } from '../support/views';

const ROOT = resolve(import.meta.dirname, '..', '..');
const SHOTS_DIR = join(ROOT, '.cache', 'zrzuty');
const { version } = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')) as { version: string };

/** To samo, co robi przycisk „Ustawienia” w panelu dodatków przy `open_in_tab`: karta z tym adresem albo nowa. */
const openFromAddonsPanel = (url: string): string => `
  switchToTabHavingURI(${JSON.stringify(url)}, true, {
    triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal(),
  });
`;

/** Adres karty wybranej w oknie przeglądarki. */
const SELECTED_URL = 'return gBrowser.selectedBrowser.currentURI.spec;';

describe('jedna karta ustawień (RZ-09)', () => {
  let firefox: FirefoxSession;
  let settingsUrl: string;
  const settingsTabs = async (): Promise<Tab[]> => (await firefox.tabs()).filter((tab) => tab.url === settingsUrl);

  beforeAll(async () => {
    firefox = await FirefoxSession.launch();
    settingsUrl = firefox.addonUrl(manifest.options_ui.page);
  });

  afterAll(async () => {
    await firefox.close();
  });

  it('„Ustawienia” z panelu dodatków otwierają kartę, a ponowne otwarcie przełącza na nią', async () => {
    await firefox.chrome(openFromAddonsPanel(settingsUrl));
    await waitUntil(async () => (await settingsTabs()).length === 1, 'karta ustawień');
    const [first] = await settingsTabs();
    await firefox.chrome(`gBrowser.selectedTab = gBrowser.tabs[0];`);

    await firefox.chrome(openFromAddonsPanel(settingsUrl));
    await waitUntil(async () => (await firefox.chrome<string>(SELECTED_URL)) === settingsUrl, 'przełączenie');
    expect(await settingsTabs()).toEqual([first]);
    expect(await firefox.addonErrors()).toEqual([]);
  });

  it('druga karta z adresem ustawień przełącza na pierwszą i sama się zamyka', async () => {
    const [first] = await settingsTabs();
    // Pierwsza karta jest zadomowiona po SETTLE_MS (src/pages/singleTab.ts) od wczytania.
    await waitUntil(
      async () => firefox.page<boolean>('return performance.now() > 600;', first?.context),
      'zadomowienie',
    );
    await firefox.openTab('about:blank');
    await firefox.openTab(settingsUrl, 'none');
    await waitUntil(async () => (await settingsTabs()).length === 1, 'zamknięcie drugiej karty');
    expect(await settingsTabs()).toEqual([first]);
    await waitUntil(async () => (await firefox.chrome<string>(SELECTED_URL)) === settingsUrl, 'przełączenie');
    expect(await firefox.addonErrors()).toEqual([]);
  });
});

describe('karta ustawień w Firefoksie', () => {
  let firefox: FirefoxSession;
  let tab: string;

  beforeAll(async () => {
    firefox = await FirefoxSession.launch();
    tab = await firefox.openTab(`${firefox.addonUrl(manifest.options_ui.page)}#o-dodatku`);
    await waitUntil(
      async () => firefox.page<boolean>(`return document.querySelector('#o-dodatku-panel') !== null;`, tab),
      'sekcje',
    );
  });

  afterAll(async () => {
    await firefox.close();
  });

  it('„O dodatku” pokazuje wersję z package.json, a licencje.txt jest w paczce', async () => {
    const about = await firefox.page<string>(`return document.querySelector('#o-dodatku-panel').textContent;`, tab);
    expect(about).toContain(`${TEXTS.settings.about.version} ${version}`);
    const licenses = await firefox.page<string>(
      `return await (await fetch(browser.runtime.getURL('licencje.txt'))).text();`,
      tab,
    );
    expect(licenses).toContain(`Yoink ${version} · MIT`);
  });

  it.each(['zgarnianie', 'wyglad-i-dzwiek', 'o-dodatku'])(
    'sekcja %s przy piśmie 150% nie wypada poza okno w profilach kart (TE-11, WG-07)',
    async (section) => {
      await firefox.chrome(`gBrowser.selectedBrowser.textZoom = 1.5;`);
      await firefox.page(`location.hash = '#${section}';`, tab);
      const shown = `const panels = document.querySelectorAll('[role=tabpanel]');
      return panels.length === 1 && panels[0].id === '${section}-panel';`;
      await waitUntil(async () => firefox.page<boolean>(shown, tab), `sekcja ${section}`);
      mkdirSync(SHOTS_DIR, { recursive: true });
      for (const profile of SCREEN_PROFILES.card) {
        await firefox.resizeContent(profile.width, profile.height);
        const layout = await firefox.page<{ fontSize: string; scrollWidth: number; width: number; outside: string[] }>(
          `await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
        const width = document.documentElement.clientWidth;
        const outside = [...document.querySelectorAll('button, a, select, [role=switch], h1, h2, h3, li')]
          .filter((element) => { const box = element.getBoundingClientRect(); return box.left < 0 || box.right > width; })
          .map((element) => element.textContent.trim().slice(0, 40));
        return { fontSize: getComputedStyle(document.body).fontSize, scrollWidth: document.documentElement.scrollWidth, width, outside };`,
          tab,
        );
        writeFileSync(
          join(SHOTS_DIR, `ustawienia-${section}-${profile.name}-pismo150.png`),
          await firefox.screenshot(),
        );
        expect(layout.fontSize).toBe('22.5px');
        expect(layout.scrollWidth).toBeLessThanOrEqual(layout.width);
        expect(layout.outside).toEqual([]);
      }
    },
  );
});
