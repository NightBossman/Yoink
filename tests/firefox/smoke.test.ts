// Test dymny drugiego poziomu (TE-10): dodatek wczytuje się do prawdziwego Firefoksa, tło startuje bez błędów,
// strony dodatku i strony testowe się otwierają, a hosty stron testowych są dla Firefoksa osobnymi stronami.
// Zbudowany manifest ma opis i opisy skrótów z src/i18n/, czyli to, co Firefox pokazuje właścicielowi.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { TEXTS } from '@/i18n/texts';
import manifest from '@/manifest.json' with { type: 'json' };
import { FirefoxSession, waitUntil } from '../support/firefox';
import { BACKGROUND_IDLE_PREFS } from '../support/firefoxPrefs';
import { TEST_PORT, testPageUrl } from '../support/testServer';

type PageInfo = { host: string; lang: string; heading: string };
const PAGE_INFO = `return {
  host: location.host,
  lang: document.documentElement.lang,
  heading: document.querySelector('h1')?.textContent ?? '',
};`;

type Described = { name: string; description: string };
type BuiltTexts = { description: string; commands: Described[] };
const BUILT_TEXTS = `
  const commands = await browser.commands.getAll();
  return {
    description: browser.runtime.getManifest().description,
    commands: commands.map(({ name, description }) => ({ name, description })).sort((a, b) => a.name.localeCompare(b.name)),
  };
`;

// Budzone tło oddaje okno, zanim się wczyta, więc strona dodatku czeka na jego „load” (TE-05, WAR-050).
const GENERATED_BACKGROUND = '/_generated_background_page.html';
const BACKGROUND_READY = `
  const background = await browser.runtime.getBackgroundPage();
  if (background.document.readyState !== 'complete')
    await new Promise((loaded) => background.addEventListener('load', loaded, { once: true }));
  return background.location.pathname;
`;

describe('dodatek wczytany do Firefoksa', () => {
  let firefox: FirefoxSession;

  beforeAll(async () => {
    firefox = await FirefoxSession.launch();
  });

  afterAll(async () => {
    await firefox.close();
  });

  it('tło startuje bez błędów', async () => {
    await waitUntil(async () => (await firefox.backgroundState()) === 'running', 'tło dodatku działa');
    expect(await firefox.addonErrors()).toEqual([]);
  });

  it('otwiera kartę ustawień spod moz-extension://, z działającym tłem', async () => {
    await firefox.open(firefox.addonUrl(manifest.options_ui.page));
    expect(await firefox.page<string>(`return document.querySelector('h1')?.textContent;`)).toBe(TEXTS.settings.title);
    expect(await firefox.page<string>(BACKGROUND_READY)).toBe(GENERATED_BACKGROUND);
    expect(await firefox.addonErrors()).toEqual([]);
  });

  it('manifest po budowaniu ma opis i opisy skrótów po polsku, wzięte z src/i18n/ (PL-01, RZ-07)', async () => {
    await firefox.open(firefox.addonUrl(manifest.options_ui.page));
    const byName = (a: Described, b: Described): number => a.name.localeCompare(b.name);
    const expected = Object.entries(TEXTS.commands).map(([name, description]) => ({ name, description }));
    expect(await firefox.page<BuiltTexts>(BUILT_TEXTS)).toEqual({
      description: TEXTS.addonDescription,
      commands: expected.sort(byName),
    });
  });

  it('rozróżnia pl.wikipedia.test i en.wikipedia.test jako dwa hosty', async () => {
    await firefox.open(testPageUrl('pl.wikipedia.test'));
    const polish = await firefox.page<PageInfo>(PAGE_INFO);
    await firefox.open(testPageUrl('en.wikipedia.test'));
    const english = await firefox.page<PageInfo>(PAGE_INFO);

    const port = String(TEST_PORT);
    expect(polish).toEqual({ host: `pl.wikipedia.test:${port}`, lang: 'pl', heading: 'Wiewiórka pospolita' });
    expect(english).toEqual({ host: `en.wikipedia.test:${port}`, lang: 'en', heading: 'Red squirrel' });
  });
});

describe('uśpienie tła (RZ-12)', () => {
  let firefox: FirefoxSession;

  beforeAll(async () => {
    firefox = await FirefoxSession.launch(BACKGROUND_IDLE_PREFS);
  });

  afterAll(async () => {
    await firefox.close();
  });

  it('tło zasypia po bezczynności i budzi się na żądanie strony dodatku', async () => {
    await firefox.open(firefox.addonUrl(manifest.options_ui.page));
    await waitUntil(async () => (await firefox.backgroundState()) === 'stopped', 'uśpienie tła');
    expect(await firefox.page<string>(BACKGROUND_READY)).toBe(GENERATED_BACKGROUND);
    await waitUntil(async () => (await firefox.backgroundState()) === 'running', 'przebudzenie tła');
  });
});
