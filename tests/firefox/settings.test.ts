// Ustawienia w dodatku wczytanym do Firefoksa (TE-10): zmiana na jednej karcie ustawień dociera do drugiej i do tła
// bez odświeżania, ze zdarzeniem `settingChanged`, „Przywróć domyślne” działa tą samą drogą, a tło obudzone
// po uśpieniu ma bieżące wartości (DN-10, RZ-03, RZ-09).
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { SETTINGS_VERSION } from '@/data/settings/migrations';
import manifest from '@/manifest.json' with { type: 'json' };
import { FirefoxSession, waitUntil } from '../support/firefox';
import { BACKGROUND_IDLE_PREFS } from '../support/firefoxPrefs';

/** Żywa kopia ustawień strony pod stałym kluczem kontekstu JavaScriptu (src/data/settings/live.ts). */
const LIVE = `globalThis[Symbol.for('yoink.liveSettings')]`;

/** Żywa kopia ustawień tła; budzone tło oddaje okno przed wczytaniem, więc najpierw czeka na „load” (WAR-050). */
const BACKGROUND_LIVE = `
  const background = await browser.runtime.getBackgroundPage();
  if (background.document.readyState !== 'complete')
    await new Promise((loaded) => background.addEventListener('load', loaded, { once: true }));
  const live = background[Symbol.for('yoink.liveSettings')];
  await live.ready;
`;

/** Zapisuje w karcie nazwy ustawień ze zdarzeń `settingChanged` tej karty i tła. */
const COLLECT_EVENTS = `
  const own = ${LIVE};
  await own.ready;
  globalThis.pageEvents = [];
  own.onSettingChanged((event) => globalThis.pageEvents.push(event.key));
  ${BACKGROUND_LIVE}
  globalThis.backgroundEvents = [];
  live.onSettingChanged((event) => globalThis.backgroundEvents.push(event.key));
`;

type Seen = { page: number; background: number };
const SEEN_DAY_START = `
  ${BACKGROUND_LIVE}
  return { page: ${LIVE}.confirmed.dayStartHour, background: live.confirmed.dayStartHour };
`;

describe('zmiana ustawienia w dodatku wczytanym do Firefoksa', () => {
  let firefox: FirefoxSession;
  let first: string;
  let second: string;

  beforeAll(async () => {
    firefox = await FirefoxSession.launch();
    const settingsUrl = firefox.addonUrl(manifest.options_ui.page);
    first = await firefox.openTab(settingsUrl);
    second = await firefox.openTab(settingsUrl);
  });

  afterAll(async () => {
    await firefox.close();
  });

  it('dociera z jednej karty ustawień do drugiej i do tła bez odświeżania', async () => {
    await firefox.page(COLLECT_EVENTS, second);
    const shown = await firefox.page<number>(
      `const live = ${LIVE};
      await live.ready;
      const saving = live.set('dayStartHour', 4);
      const shown = live.values.dayStartHour;
      await saving;
      return shown;`,
      first,
    );
    expect(shown).toBe(4);

    const arrived = async (): Promise<boolean> => {
      const seen = await firefox.page<Seen>(SEEN_DAY_START, second);
      return seen.page === 4 && seen.background === 4;
    };
    await waitUntil(arrived, 'zmiana w drugiej karcie i w tle');
    expect(await firefox.page<string[]>('return globalThis.pageEvents;', second)).toEqual(['dayStartHour']);
    expect(await firefox.page<string[]>('return globalThis.backgroundEvents;', second)).toEqual(['dayStartHour']);
    expect(await firefox.page<boolean>(`return ${LIVE}.isPending('dayStartHour');`, first)).toBe(false);
    expect(await firefox.page<unknown>('return browser.storage.local.get(null);', first)).toEqual({
      settingsVersion: SETTINGS_VERSION,
      dayStartHour: 4,
    });
    expect(await firefox.addonErrors()).toEqual([]);
  });

  it('„Przywróć domyślne” z drugiej karty wraca do pierwszej i do tła', async () => {
    await firefox.page(`await ${LIVE}.resetSection('library');`, second);
    const restored = async (): Promise<boolean> => {
      const seen = await firefox.page<Seen>(SEEN_DAY_START, first);
      return seen.page === 0 && seen.background === 0;
    };
    await waitUntil(restored, 'wartość domyślna w pierwszej karcie i w tle');
    expect(await firefox.addonErrors()).toEqual([]);
  });
});

describe('ustawienia a uśpione tło (RZ-12)', () => {
  let firefox: FirefoxSession;

  beforeAll(async () => {
    firefox = await FirefoxSession.launch(BACKGROUND_IDLE_PREFS);
  });

  afterAll(async () => {
    await firefox.close();
  });

  it('tło obudzone po zmianie zrobionej w czasie snu ma bieżącą wartość', async () => {
    await firefox.open(firefox.addonUrl(manifest.options_ui.page));
    await waitUntil(async () => (await firefox.backgroundState()) === 'stopped', 'uśpienie tła');
    await firefox.page(`await ${LIVE}.set('soundVolume', 70);`);
    expect(await firefox.page<number>(`${BACKGROUND_LIVE} return live.confirmed.soundVolume;`)).toBe(70);
    expect(await firefox.addonErrors()).toEqual([]);
  });
});
