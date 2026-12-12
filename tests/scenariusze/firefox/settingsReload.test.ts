// Wielkie Testy P01-K02 (TE-09) w dodatku wczytanym do Firefoksa: przełącznik „Ogranicz ruch” kliknięty na karcie
// ustawień dociera do tła, a po przeładowaniu dodatku nowe tło i nowa karta ustawień startują już ze zmienioną
// wartością, ze ruchem strony ograniczonym od pierwszego wyświetlenia (DN-10, RZ-09, D-0057).
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import manifest from '@/manifest.json' with { type: 'json' };
import { BACKGROUND_LIVE_SETTINGS, FirefoxSession, PAGE_LIVE_SETTINGS, waitUntil } from '../../support/firefox';

const SETTINGS_URL = manifest.options_ui.page;
const APPEARANCE = '#wyglad-i-dzwiek';

type Seen = { page: boolean; background: boolean; switchOn: boolean; motion: string | undefined };
const SEEN = `
  ${BACKGROUND_LIVE_SETTINGS}
  const own = ${PAGE_LIVE_SETTINGS};
  await own.ready;
  return {
    page: own.confirmed.reduceMotion,
    background: live.confirmed.reduceMotion,
    switchOn: document.querySelector('[role=switch]')?.getAttribute('aria-checked') === 'true',
    motion: document.documentElement.dataset.motion,
  };
`;

/** Znacznik zostawiony w oknie tła: nowe tło po przeładowaniu dodatku go nie ma. */
const MARK_BACKGROUND = `${BACKGROUND_LIVE_SETTINGS} background.yoinkBeforeReload = true;`;
const BACKGROUND_MARKED = `${BACKGROUND_LIVE_SETTINGS} return background.yoinkBeforeReload === true;`;

describe('ustawienie z karty ustawień po przeładowaniu dodatku', () => {
  let firefox: FirefoxSession;

  beforeAll(async () => {
    firefox = await FirefoxSession.launch();
  });

  afterAll(async () => {
    await firefox.close();
  });

  async function openSettings(): Promise<string> {
    const tab = await firefox.openTab(`${firefox.addonUrl(SETTINGS_URL)}${APPEARANCE}`);
    await waitUntil(
      async () => firefox.page<boolean>(`return document.querySelector('[role=switch]') !== null;`, tab),
      'przełącznik na karcie ustawień',
    );
    return tab;
  }

  it('„Ogranicz ruch” dociera do tła i zostaje po przeładowaniu', async () => {
    const tab = await openSettings();
    await firefox.page(`document.querySelector('[role=switch]').click();`, tab);
    const everywhere = async (where: string): Promise<boolean> => {
      const seen = await firefox.page<Seen>(SEEN, where);
      return seen.page && seen.background && seen.switchOn && seen.motion === 'reduced';
    };
    await waitUntil(async () => everywhere(tab), 'zmiana na karcie i w tle');
    await firefox.page(MARK_BACKGROUND, tab);

    await firefox.page(`setTimeout(() => browser.runtime.reload(), 0);`, tab);
    const settingsOpen = async (): Promise<boolean> =>
      (await firefox.tabs()).some(({ url }) => url.startsWith(firefox.addonUrl(SETTINGS_URL)));
    await waitUntil(async () => !(await settingsOpen()), 'zamknięcie karty ustawień przez przeładowanie');

    const reopened = await openSettings();
    expect(await firefox.page<boolean>(BACKGROUND_MARKED, reopened)).toBe(false);
    expect(await firefox.page<Seen>(SEEN, reopened)).toEqual({
      page: true,
      background: true,
      switchOn: true,
      motion: 'reduced',
    });
    expect(await firefox.addonErrors()).toEqual([]);
  });
});
