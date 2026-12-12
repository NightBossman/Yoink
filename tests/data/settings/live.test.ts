// Żywa kopia ustawień: zmiana z jednej części dodatku dociera do drugiej ze zdarzeniem `settingChanged` raz na zmianę,
// zapis pokazuje wartość od razu, ale za potwierdzoną uznaje ją dopiero po odpowiedzi storage, a nieudany zapis
// cofa wartość na ekranie (DN-10, ZDARZENIA). Dwie kopie w jednym teście udają dwie strony dodatku.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS } from '@/data/settings/defaults';
import { LiveSettings, liveSettings } from '@/data/settings/live';
import { DataError } from '@/data/problems';
import type { SettingChangedEvent } from '@/messages/events';
import { storageChangesDelivered, useBrowserMock } from '../../support/browser';
import type { BrowserMockReads } from '../../support/browserMock';
import { installFakeClock, restoreSystemClock } from '../../support/clock';

useBrowserMock();

const opened: LiveSettings[] = [];

/** Nowa żywa kopia, jak w kolejnej części dodatku, zamykana po teście. */
function open(): LiveSettings {
  const live = new LiveSettings();
  opened.push(live);
  return live;
}

/** Zbiera zdarzenia `settingChanged` jednej kopii. */
function events(live: LiveSettings): SettingChangedEvent[] {
  const received: SettingChangedEvent[] = [];
  live.onSettingChanged((event) => received.push(event));
  return received;
}

beforeEach(() => {
  installFakeClock('2026-12-11T09:30:00+01:00', 'Europe/Warsaw');
  vi.stubGlobal('reportError', vi.fn());
});

afterEach(() => {
  for (const live of opened.splice(0)) live.close();
  vi.unstubAllGlobals();
  restoreSystemClock();
});

describe('wczytanie', () => {
  it('po `ready` ma wartości ze storage, a do tego czasu domyślne', async () => {
    await browser.storage.local.set({ settingsVersion: 1, dayStartHour: 4 });
    const live = open();
    expect(live.values).toEqual(DEFAULT_SETTINGS);
    await live.ready;
    expect(live.values).toEqual({ ...DEFAULT_SETTINGS, dayStartHour: 4 });
  });

  it('zmiana, która przyszła przed końcem wczytania, nie zostaje nadpisana starszym odczytem', async () => {
    const get = browser.storage.local.get.bind(browser.storage.local);
    let releaseRead = (): void => undefined;
    vi.spyOn(browser.storage.local, 'get').mockImplementationOnce(async (keys) => {
      const stale = await get(keys);
      await new Promise<void>((done) => {
        releaseRead = done;
      });
      return stale;
    });
    const live = open();
    await open().ready;
    await browser.storage.local.set({ dayStartHour: 6 });
    await storageChangesDelivered();
    releaseRead();
    await live.ready;
    expect(live.confirmed.dayStartHour).toBe(6);
  });
});

describe('zmiana przed końcem wczytania', () => {
  it('daje zdarzenie także wtedy, gdy nowa wartość równa się domyślnej, bo poprzednia nie jest jeszcze znana', async () => {
    await browser.storage.local.set({ settingsVersion: 1, paused: true });
    await storageChangesDelivered();
    const reads = globalThis as typeof globalThis & BrowserMockReads;
    reads.browserMockHoldReads = true;
    const woken = open();
    const received = events(woken);
    await browser.storage.local.set({ paused: false });
    await storageChangesDelivered();
    reads.browserMockReleaseReads?.();
    await woken.ready;
    expect(received.map((event) => event.key)).toEqual(['paused']);
    expect(woken.confirmed.paused).toBe(false);
  });
});

describe('zmiana ustawienia', () => {
  it('dociera do drugiej kopii ze zdarzeniem z momentem i nazwą ustawienia', async () => {
    const card = open();
    const other = open();
    await Promise.all([card.ready, other.ready]);
    const received = events(other);
    await card.set('dayStartHour', 4);
    await storageChangesDelivered();
    expect(other.confirmed.dayStartHour).toBe(4);
    expect(received).toEqual([{ kind: 'settingChanged', at: '2026-12-11T09:30:00+01:00', key: 'dayStartHour' }]);
  });

  it('w kopii, która zapisała, zdarzenie przychodzi raz, a wartość jest widoczna od razu i czeka na potwierdzenie', async () => {
    const card = open();
    await card.ready;
    const received = events(card);
    const updates = vi.fn();
    card.onUpdate(updates);
    const saving = card.set('soundVolume', 55);
    expect(card.values.soundVolume).toBe(55);
    expect(card.confirmed.soundVolume).toBe(30);
    expect(card.isPending('soundVolume')).toBe(true);
    await saving;
    expect(card.values.soundVolume).toBe(55);
    await storageChangesDelivered();
    expect(card.confirmed.soundVolume).toBe(55);
    expect(card.isPending('soundVolume')).toBe(false);
    expect(received.map((event) => event.key)).toEqual(['soundVolume']);
    expect(updates).toHaveBeenCalled();
  });

  it('potwierdza zapis także wtedy, gdy zmiana przychodzi przed odpowiedzią storage', async () => {
    const set = browser.storage.local.set.bind(browser.storage.local);
    vi.spyOn(browser.storage.local, 'set').mockImplementation(async (items) => {
      await set(items);
      await storageChangesDelivered();
    });
    const card = open();
    await card.ready;
    const received = events(card);
    await card.set('paused', true);
    expect(card.confirmed.paused).toBe(true);
    expect(card.isPending('paused')).toBe(false);
    expect(received).toHaveLength(1);
  });

  it('dwie szybkie zmiany jednego ustawienia kończą się ostatnią, także w drugiej kopii', async () => {
    const card = open();
    const other = open();
    await Promise.all([card.ready, other.ready]);
    const first = card.set('wordThreshold', 4);
    const second = card.set('wordThreshold', 5);
    expect(card.values.wordThreshold).toBe(5);
    await Promise.all([first, second]);
    await storageChangesDelivered();
    expect(card.values.wordThreshold).toBe(5);
    expect(card.isPending('wordThreshold')).toBe(false);
    expect(other.confirmed.wordThreshold).toBe(5);
  });

  it('nieudany zapis cofa wartość na ekranie i odrzuca obietnicę problemem z danymi', async () => {
    const card = open();
    await card.ready;
    const received = events(card);
    vi.spyOn(browser.storage.local, 'set').mockRejectedValueOnce(new DOMException('dysk', 'QuotaExceededError'));
    const saving = card.set('dayStartHour', 4);
    expect(card.values.dayStartHour).toBe(4);
    await expect(saving).rejects.toThrow(DataError);
    expect(card.values.dayStartHour).toBe(0);
    expect(card.isPending('dayStartHour')).toBe(false);
    await storageChangesDelivered();
    expect(received).toEqual([]);
  });

  it('zapis tej samej wartości nie daje zdarzenia', async () => {
    const card = open();
    await card.ready;
    const received = events(card);
    await card.set('menuItems', 'single');
    await storageChangesDelivered();
    expect(received).toEqual([]);
    expect(card.isPending('menuItems')).toBe(false);
  });
});

describe('Przywróć domyślne', () => {
  it('przywraca ustawienia jednej sekcji, a innych nie rusza', async () => {
    const card = open();
    await card.ready;
    await card.set('soundSet', 'wood');
    await card.set('soundVolume', 80);
    await card.set('dayStartHour', 4);
    await storageChangesDelivered();
    const received = events(card);
    await card.resetSection('appearanceSound');
    await storageChangesDelivered();
    expect(card.confirmed).toEqual({ ...DEFAULT_SETTINGS, dayStartHour: 4 });
    expect(received.map((event) => event.key).sort()).toEqual(['soundSet', 'soundVolume']);
  });
});

describe('słuchacze', () => {
  it('wyjątek jednego słuchacza trafia do konsoli i nie zatrzymuje pozostałych', async () => {
    const card = open();
    await card.ready;
    const failure = new Error('słuchacz');
    card.onSettingChanged(() => {
      throw failure;
    });
    const received = events(card);
    await card.set('paused', true);
    await storageChangesDelivered();
    expect(received).toHaveLength(1);
    expect(reportError).toHaveBeenCalledWith(failure);
  });

  it('odłączony słuchacz nie dostaje zdarzeń', async () => {
    const card = open();
    await card.ready;
    const listener = vi.fn();
    const stop = card.onSettingChanged(listener);
    stop();
    await card.set('paused', true);
    await storageChangesDelivered();
    expect(listener).not.toHaveBeenCalled();
  });
});

describe('liveSettings', () => {
  it('daje jedną kopię na kontekst JavaScriptu', () => {
    const live = liveSettings();
    opened.push(live);
    expect(liveSettings()).toBe(live);
    expect((globalThis as Record<symbol, unknown>)[Symbol.for('yoink.liveSettings')]).toBe(live);
    Reflect.deleteProperty(globalThis, Symbol.for('yoink.liveSettings'));
  });
});
