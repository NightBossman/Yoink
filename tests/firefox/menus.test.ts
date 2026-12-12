// Menu Yoinka w dodatku wczytanym do Firefoksa (TE-10, RZ-04): prawdziwe menu kontekstowe otwierane prawym kliknięciem
// ma „Zgarnij „%s”” tylko przy zaznaczeniu, z „&” z zaznaczenia w tytule, wstrzymanie z menu ikony i z karty ustawień
// je ukrywa, także przy uśpionym tle, dwie pozycje trafiają do podmenu, a po przeładowaniu, wyłączeniu i włączeniu
// oraz aktualizacji pozycja jest dokładnie raz. Tło otwiera bazę przy instalacji, zanim zrobi to jakakolwiek strona.
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { SCHEMA_VERSION } from '@/data/migrations';
import { APP_NAME } from '@/i18n/appName';
import { TEXTS } from '@/i18n/texts';
import manifest from '@/manifest.json' with { type: 'json' };
import { BACKGROUND_LIVE_SETTINGS, FirefoxSession, PROFILES_DIR, waitUntil } from '../support/firefox';
import { ADDON_ID, BACKGROUND_IDLE_PREFS } from '../support/firefoxPrefs';
import { DIST_DIR, testPageUrl } from '../support/testServer';

/** Przedrostek identyfikatorów elementów, które Firefox tworzy z pozycji menu dodatku (makeWidgetId). */
const WIDGET = ADDON_ID.toLowerCase().replace(/[^a-z0-9_-]/g, '_');
const SELECTED = 'Tom & Jerry';
const CAPTURE_TITLE = TEXTS.menus.capture.replace('%s', SELECTED);

type MenuEntry = { tag: string; label: string | null };
type Point = { x: number; y: number };

/** Ciało `page`: tekst „Tom & Jerry” na stronie, zaznaczony albo nie, i punkt w jego środku do kliknięcia. */
const prepareTarget = (select: boolean): string => `
  let target = document.getElementById('yoink-menu-test');
  if (target === null) {
    const line = document.createElement('p');
    target = document.createElement('span');
    target.id = 'yoink-menu-test';
    target.textContent = ${JSON.stringify(SELECTED)};
    line.append(target);
    document.body.prepend(line);
  }
  const selection = getSelection();
  selection.removeAllRanges();
  if (${String(select)}) {
    const range = document.createRange();
    range.selectNodeContents(target);
    selection.addRange(range);
  }
  const box = target.getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
`;

/** Ciało `chrome`: czeka na stan menu `id` i zwraca pozycje Yoinka, które pokazuje, a potem je zamyka. */
const readOpenMenu = (id: string, command?: string): string => `
  const menu = document.getElementById(${JSON.stringify(id)});
  const until = async (state) => {
    for (let waited = 0; menu.state !== state; waited += 50) {
      if (waited > 10000) throw new Error('Menu ${id}: stan ' + menu.state + ' zamiast ' + state);
      await new Promise((done) => setTimeout(done, 50));
    }
  };
  await until('open');
  const elements = [...menu.querySelectorAll('[id^="${WIDGET}-menuitem-"]')];
  const entries = elements.map((element) => ({ tag: element.localName, label: element.getAttribute('label') }));
  const chosen = elements.find((element) => element.getAttribute('label') === ${JSON.stringify(command ?? null)});
  chosen?.doCommand();
  menu.hidePopup();
  await until('closed');
  return entries;
`;

/** Pozycje Yoinka w menu kontekstowym strony po prawym kliknięciu w tekst, zaznaczony albo nie. */
async function pageMenu(firefox: FirefoxSession, tab: string, select: boolean): Promise<MenuEntry[]> {
  const point = await firefox.page<Point>(prepareTarget(select), tab);
  await firefox.rightClick(point.x, point.y, tab);
  return firefox.chrome<MenuEntry[]>(readOpenMenu('contentAreaContextMenu'));
}

/** Pozycje Yoinka w menu pod prawym przyciskiem na ikonie; `command` to etykieta pozycji do wybrania. */
function actionMenu(firefox: FirefoxSession, command?: string): Promise<MenuEntry[]> {
  return firefox.chrome<MenuEntry[]>(`
    const button = document.getElementById('${WIDGET}-browser-action');
    button.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2, view: window }));
    ${readOpenMenu('toolbar-context-menu', command)}
  `);
}

/** Czeka, aż menu przy zaznaczeniu pokaże dokładnie podane pozycje. */
async function waitForPageMenu(firefox: FirefoxSession, tab: string, expected: MenuEntry[], what: string) {
  let last: MenuEntry[] = [];
  try {
    await waitUntil(async () => {
      last = await pageMenu(firefox, tab, true);
      return JSON.stringify(last) === JSON.stringify(expected);
    }, what);
  } catch (error) {
    const state = await firefox.backgroundState();
    throw new Error(`${String(error)} Ostatnio: ${JSON.stringify(last)}, tło: ${state}.`, { cause: error });
  }
}

const CAPTURE_ONLY: MenuEntry[] = [{ tag: 'menuitem', label: CAPTURE_TITLE }];

/** Otwiera kartę ustawień i czeka, aż ona i tło skończą pierwszy odczyt ustawień; zwraca identyfikator karty. */
async function openSettledSettings(firefox: FirefoxSession): Promise<string> {
  const settings = await firefox.openTab(firefox.addonUrl(manifest.options_ui.page));
  await waitUntil(
    async () => firefox.page<boolean>(`return document.querySelector('select') !== null;`, settings),
    'karta',
  );
  await firefox.page(BACKGROUND_LIVE_SETTINGS, settings);
  return settings;
}

/** Czeka, aż karta ustawień i tło skończą odczyty, żeby przeładowanie albo wyłączenie nie przerwało ich w połowie. */
async function settle(firefox: FirefoxSession): Promise<void> {
  await firefox.closeTab(await openSettledSettings(firefox));
}

/** Ciało `page` na karcie ustawień: klika przycisk, który pokazuje podany napis. */
const clickButton = (label: string): string => `
  const buttons = [...document.querySelectorAll('button')];
  buttons.find((element) => element.querySelector('[aria-hidden=false]')?.textContent === ${JSON.stringify(label)}).click();
`;

describe('menu Yoinka w Firefoksie', () => {
  let firefox: FirefoxSession;
  let page: string;
  /** Kopia dodatku z wyższą wersją do testu aktualizacji, usuwana razem z profilem testu. */
  let updated: string | undefined;

  beforeAll(async () => {
    firefox = await FirefoxSession.launch();
    page = firefox.tab;
    await firefox.open(testPageUrl('pl.wikipedia.test'), page);
  });

  afterAll(async () => {
    await firefox.close();
    if (updated !== undefined) rmSync(updated, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  });

  it('„Zgarnij” jest tylko przy zaznaczeniu, a „&” z zaznaczenia zostaje w tytule', async () => {
    await waitForPageMenu(firefox, page, CAPTURE_ONLY, 'pozycja po instalacji');
    expect(await pageMenu(firefox, page, false)).toEqual([]);
    expect(await firefox.addonErrors()).toEqual([]);
  });

  it('tło otwiera bazę przy instalacji, zanim zrobi to jakakolwiek strona', async () => {
    const settings = await firefox.openTab(firefox.addonUrl(manifest.options_ui.page));
    const databases = await firefox.page<{ name: string; version: number }[]>(
      `return (await indexedDB.databases()).map(({ name, version }) => ({ name, version }));`,
      settings,
    );
    expect(databases).toEqual([{ name: 'yoink', version: SCHEMA_VERSION }]);
    await firefox.closeTab(settings);
  });

  it('„Wstrzymaj Yoinka” w menu ikony ukrywa pozycję, a „Wznów Yoinka” ją przywraca', async () => {
    expect(await actionMenu(firefox, TEXTS.menus.pause)).toEqual([{ tag: 'menuitem', label: TEXTS.menus.pause }]);
    await waitForPageMenu(firefox, page, [], 'ukrycie po wstrzymaniu');
    expect(await actionMenu(firefox, TEXTS.menus.resume)).toEqual([{ tag: 'menuitem', label: TEXTS.menus.resume }]);
    await waitForPageMenu(firefox, page, CAPTURE_ONLY, 'pozycja po wznowieniu');
    expect(await firefox.addonErrors()).toEqual([]);
  });

  it('dwie pozycje z karty ustawień trafiają do podmenu „Yoink”, a jedna wraca na swoje miejsce', async () => {
    const settings = await firefox.openTab(firefox.addonUrl(manifest.options_ui.page));
    const choose = (value: string): string => `
      const select = document.querySelector('select');
      select.value = '${value}';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    `;
    await waitUntil(
      async () => firefox.page<boolean>(`return document.querySelector('select') !== null;`, settings),
      'lista',
    );
    await firefox.page(choose('split'), settings);
    await waitForPageMenu(
      firefox,
      page,
      [
        { tag: 'menu', label: APP_NAME },
        { tag: 'menuitem', label: TEXTS.menus.captureWord },
        { tag: 'menuitem', label: TEXTS.menus.captureFragment },
      ],
      'dwie pozycje w podmenu',
    );
    await firefox.page(choose('single'), settings);
    await waitForPageMenu(firefox, page, CAPTURE_ONLY, 'jedna pozycja');
    await firefox.closeTab(settings);
    expect(await firefox.addonErrors()).toEqual([]);
  });

  it('po przeładowaniu, wyłączeniu i włączeniu oraz aktualizacji pozycja jest dokładnie raz', async () => {
    // Wyłączenie w chwili, gdy karta albo tło czytają storage, daje w konsoli błąd Firefoksa (HAK-082).
    const settings = await openSettledSettings(firefox);
    await firefox.page(`setTimeout(() => browser.runtime.reload(), 0);`, settings);
    await waitUntil(async () => (await firefox.tabs()).every(({ context }) => context !== settings), 'przeładowanie');
    await waitForPageMenu(firefox, page, CAPTURE_ONLY, 'pozycja po przeładowaniu');
    await settle(firefox);

    await firefox.chrome(`
      const { AddonManager } = ChromeUtils.importESModule('resource://gre/modules/AddonManager.sys.mjs');
      const addon = await AddonManager.getAddonByID(${JSON.stringify(ADDON_ID)});
      await addon.disable();
      await addon.enable();
    `);
    await waitForPageMenu(firefox, page, CAPTURE_ONLY, 'pozycja po wyłączeniu i włączeniu');
    await settle(firefox);

    updated = mkdtempSync(join(PROFILES_DIR, 'aktualizacja-'));
    cpSync(DIST_DIR, updated, { recursive: true });
    const built = JSON.parse(readFileSync(join(updated, 'manifest.json'), 'utf8')) as { version: string };
    writeFileSync(join(updated, 'manifest.json'), JSON.stringify({ ...built, version: `${built.version}.1` }));
    await firefox.installAddon(updated);
    const version = `return WebExtensionPolicy.getByID(${JSON.stringify(ADDON_ID)})?.extension?.version ?? null;`;
    await waitUntil(async () => (await firefox.chrome<string | null>(version)) === `${built.version}.1`, 'nowa wersja');
    await waitForPageMenu(firefox, page, CAPTURE_ONLY, 'pozycja po aktualizacji');
    expect(await firefox.addonErrors()).toEqual([]);
  });
});

describe('wstrzymanie z karty ustawień przy uśpionym tle (RZ-12)', () => {
  let firefox: FirefoxSession;
  let page: string;
  let settings: string;

  beforeAll(async () => {
    firefox = await FirefoxSession.launch(BACKGROUND_IDLE_PREFS);
    page = firefox.tab;
    await firefox.open(testPageUrl('pl.wikipedia.test'), page);
    await waitForPageMenu(firefox, page, CAPTURE_ONLY, 'pozycja po instalacji');
    settings = await firefox.openTab(firefox.addonUrl(manifest.options_ui.page));
    await waitUntil(
      async () => firefox.page<boolean>(`return document.querySelector('button') !== null;`, settings),
      'karta',
    );
  });

  afterAll(async () => {
    await firefox.close();
  });

  it('zmiana ustawienia budzi tło, które chowa pozycję, a wznowienie ją przywraca', async () => {
    await waitUntil(async () => (await firefox.backgroundState()) === 'stopped', 'uśpienie tła');
    await firefox.page(clickButton(TEXTS.menus.pause), settings);
    await waitForPageMenu(firefox, page, [], 'ukrycie po wstrzymaniu w uśpionym tle');

    await waitUntil(async () => (await firefox.backgroundState()) === 'stopped', 'ponowne uśpienie tła');
    await firefox.page(clickButton(TEXTS.menus.resume), settings);
    await waitForPageMenu(firefox, page, CAPTURE_ONLY, 'pozycja po wznowieniu w uśpionym tle');
    expect(await firefox.addonErrors()).toEqual([]);
  });
});
