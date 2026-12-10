// Migracje ustawień na sztucznych krokach, które nie trafiają do kodu produkcyjnego (DN-09, TE-08): odczyt migruje
// w pamięci, zapis utrwala migrację razem ze zmianą, a ustawienia z nowszej wersji zostają nietknięte.
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '@/data/settings/defaults';
import {
  migrateSettings,
  SETTINGS_MIGRATIONS,
  SETTINGS_VERSION,
  type SettingsMigrationStep,
} from '@/data/settings/migrations';
import { readSettings, writeSettings } from '@/data/settings/storage';
import { useBrowserMock } from '../../support/browser';

useBrowserMock();

/** Sztuczna wersja 2: dawne `toastTime` w milisekundach staje się `captureToastSeconds` w sekundach. */
const renameToast: SettingsMigrationStep = ({ toastTime, ...rest }) =>
  typeof toastTime === 'number' ? { ...rest, captureToastSeconds: Math.round(toastTime / 1000) } : rest;

/** Sztuczna wersja 3: dawne „bez dźwięku” jako prawda/fałsz staje się zestawem „Cisza”. */
const muteToProfile: SettingsMigrationStep = ({ muted, ...rest }) =>
  muted === true ? { ...rest, soundProfile: 'silent' } : rest;

const TEST_STEPS = [renameToast, muteToProfile];

describe('migrateSettings', () => {
  it('ta wersja Yoinka ma wersję ustawień o jeden większą od liczby kroków', () => {
    expect(SETTINGS_VERSION).toBe(SETTINGS_MIGRATIONS.length + 1);
  });

  it('przechodzi wszystkie kroki od wersji 1 po kolei, bez zmieniania argumentu', () => {
    const stored = Object.freeze({ toastTime: 8000, muted: true, dayStartHour: 4 });
    expect(migrateSettings(stored, 1, TEST_STEPS)).toEqual({
      captureToastSeconds: 8,
      soundProfile: 'silent',
      dayStartHour: 4,
    });
  });

  it('zaczyna od wersji zastanej, a ustawienia w wersji bieżącej i nowszej zostawia', () => {
    expect(migrateSettings({ muted: true }, 2, TEST_STEPS)).toEqual({ soundProfile: 'silent' });
    expect(migrateSettings({ muted: true }, 3, TEST_STEPS)).toEqual({ muted: true });
    expect(migrateSettings({ muted: true }, 7, TEST_STEPS)).toEqual({ muted: true });
  });
});

describe('migracja ustawień w storage', () => {
  it('odczyt widzi ustawienia z wersji 1 w nowym kształcie, a storage zostaje bez zmian', async () => {
    await browser.storage.local.set({ settingsVersion: 1, toastTime: 8000, muted: true });
    const { settings, unknown } = await readSettings(TEST_STEPS);
    expect(settings).toEqual({ ...DEFAULT_SETTINGS, captureToastSeconds: 8, soundProfile: 'silent' });
    expect(unknown).toEqual([]);
    expect(await browser.storage.local.get(null)).toEqual({ settingsVersion: 1, toastTime: 8000, muted: true });
  });

  it('storage bez wersji to wersja 1', async () => {
    await browser.storage.local.set({ toastTime: 3000 });
    expect((await readSettings(TEST_STEPS)).settings.captureToastSeconds).toBe(3);
  });

  it('pierwszy zapis utrwala migrację razem ze zmianą i usuwa klucze dawnych nazw', async () => {
    await browser.storage.local.set({ settingsVersion: 1, toastTime: 8000, muted: true, dayStartHour: 4 });
    await writeSettings({ soundSet: 'wood' }, TEST_STEPS);
    expect(await browser.storage.local.get(null)).toEqual({
      settingsVersion: 3,
      captureToastSeconds: 8,
      soundProfile: 'silent',
      soundSet: 'wood',
      dayStartHour: 4,
    });
  });

  it('ustawienia z nowszej wersji czyta, jak umie, i nie obniża ich wersji przy zapisie', async () => {
    await browser.storage.local.set({ settingsVersion: 9, futureOption: 'x', dayStartHour: 4 });
    const { settings, unknown } = await readSettings(TEST_STEPS);
    expect(settings.dayStartHour).toBe(4);
    expect(unknown).toEqual(['futureOption']);
    await writeSettings({ paused: true }, TEST_STEPS);
    expect(await browser.storage.local.get(null)).toEqual({
      settingsVersion: 9,
      futureOption: 'x',
      dayStartHour: 4,
      paused: true,
    });
  });
});
