// Ustawienia w dodatku wczytanym do Firefoksa (TE-10): przełącznik na karcie ustawień zmienia ustawienie w tle
// bez odświeżania, ze zdarzeniem `settingChanged` w obu miejscach, „Przywróć domyślne” z tła wraca na kartę tą samą
// drogą, a tło obudzone po uśpieniu ma bieżące wartości (DN-10, RZ-03). Karta ustawień jest jedna (RZ-09), więc
// drugą stroną jest tło (D-0055).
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

type Seen = { page: boolean; background: boolean; switchOn: boolean };
const SEEN_REDUCE_MOTION = `
  ${BACKGROUND_LIVE}
  return {
    page: ${LIVE}.confirmed.reduceMotion,
    background: live.confirmed.reduceMotion,
    switchOn: document.querySelector('[role=switch]').getAttribute('aria-checked') === 'true',
  };
`;

describe('zmiana ustawienia w dodatku wczytanym do Firefoksa', () => {
  let firefox: FirefoxSession;
  let tab: string;

  beforeAll(async () => {
    firefox = await FirefoxSession.launch();
    tab = await firefox.openTab(firefox.addonUrl(manifest.options_ui.page));
    await waitUntil(
      async () => firefox.page<boolean>(`return document.querySelector('[role=switch]') !== null;`, tab),
      'sekcja',
    );
  });

  afterAll(async () => {
    await firefox.close();
  });

  it('przełącznik na karcie ustawień dociera do tła bez odświeżania', async () => {
    await firefox.page(COLLECT_EVENTS, tab);
    await firefox.page(`document.querySelector('[role=switch]').click();`, tab);

    const arrived = async (): Promise<boolean> => {
      const seen = await firefox.page<Seen>(SEEN_REDUCE_MOTION, tab);
      return seen.page && seen.background && seen.switchOn;
    };
    await waitUntil(arrived, 'zmiana na karcie i w tle');
    expect(await firefox.page<string[]>('return globalThis.pageEvents;', tab)).toEqual(['reduceMotion']);
    expect(await firefox.page<string[]>('return globalThis.backgroundEvents;', tab)).toEqual(['reduceMotion']);
    expect(await firefox.page<string>('return document.documentElement.dataset.motion;', tab)).toBe('reduced');
    expect(await firefox.page<boolean>(`return ${LIVE}.isPending('reduceMotion');`, tab)).toBe(false);
    expect(await firefox.page<unknown>('return browser.storage.local.get(null);', tab)).toEqual({
      settingsVersion: SETTINGS_VERSION,
      reduceMotion: true,
    });
    expect(await firefox.addonErrors()).toEqual([]);
  });

  it('„Przywróć domyślne” z tła wraca na kartę ustawień', async () => {
    await firefox.page(`${BACKGROUND_LIVE} await live.resetSection('appearanceSound');`, tab);
    const restored = async (): Promise<boolean> => {
      const seen = await firefox.page<Seen>(SEEN_REDUCE_MOTION, tab);
      return !seen.page && !seen.background && !seen.switchOn;
    };
    await waitUntil(restored, 'wartość domyślna na karcie i w tle');
    expect(await firefox.page<string>('return document.documentElement.dataset.motion;', tab)).toBe('full');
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
