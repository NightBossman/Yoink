// Ustawienia w storage.local: odczyt z wartościami domyślnymi, zapis tylko dozwolonych wartości z wersją przy
// pierwszym zapisie, błąd zapisu jako problem z danymi i nasłuch zmian z dowolnej części dodatku (DN-10).
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS, type Settings } from '@/data/settings/defaults';
import { SETTINGS_VERSION } from '@/data/settings/migrations';
import { readSettings, sectionDefaults, watchSettings, writeSettings } from '@/data/settings/storage';
import { DataError } from '@/data/problems';
import { storageChangesDelivered, useBrowserMock } from '../../support/browser';

useBrowserMock();

/** Zbiera zmiany, które nasłuch storage przekazał słuchaczowi. */
function collectChanges(): { changes: Partial<Settings>[]; stop: () => void } {
  const changes: Partial<Settings>[] = [];
  const stop = watchSettings((change) => changes.push(change));
  return { changes, stop };
}

describe('readSettings i writeSettings', () => {
  it('pusty storage, jak po instalacji, daje wartości domyślne', async () => {
    expect((await readSettings()).settings).toEqual(DEFAULT_SETTINGS);
  });

  it('zapis zmienia tylko podane ustawienia i przy pierwszym zapisie dopisuje wersję', async () => {
    await writeSettings({ dayStartHour: 4, soundSet: 'glass' });
    expect(await browser.storage.local.get(null)).toEqual({
      settingsVersion: SETTINGS_VERSION,
      dayStartHour: 4,
      soundSet: 'glass',
    });
    expect((await readSettings()).settings).toEqual({ ...DEFAULT_SETTINGS, dayStartHour: 4, soundSet: 'glass' });
  });

  it('kolejny zapis nie przepisuje wersji', async () => {
    await writeSettings({ paused: true });
    const set = vi.spyOn(browser.storage.local, 'set');
    await writeSettings({ paused: false });
    expect(set).toHaveBeenCalledWith({ paused: false });
  });

  it('wartość niedozwolona albo nieznane ustawienie to błąd programu, a storage zostaje bez zmian', async () => {
    await expect(writeSettings({ dayStartHour: 24 })).rejects.toThrow(RangeError);
    await expect(writeSettings({ soundSet: 'harp' } as unknown as Partial<Settings>)).rejects.toThrow(RangeError);
    await expect(writeSettings({ volume: 3 } as unknown as Partial<Settings>)).rejects.toThrow(RangeError);
    expect(await browser.storage.local.get(null)).toEqual({});
  });

  it('nieudany zapis to problem z danymi z nazwą błędu, bez jego komunikatu (DN-12)', async () => {
    vi.spyOn(browser.storage.local, 'set').mockRejectedValueOnce(new DOMException('dysk', 'QuotaExceededError'));
    const failure = writeSettings({ paused: true });
    await expect(failure).rejects.toThrow(DataError);
    await expect(failure).rejects.toMatchObject({ problem: { kind: 'diskFull', errorName: 'QuotaExceededError' } });
  });

  it('nieudany odczyt to problem z danymi', async () => {
    vi.spyOn(browser.storage.local, 'get').mockRejectedValueOnce(new Error('odczyt'));
    await expect(readSettings()).rejects.toMatchObject({ problem: { kind: 'operationFailed', errorName: 'Error' } });
  });
});

describe('sectionDefaults', () => {
  it('daje wartości domyślne tylko ustawień jednej sekcji', () => {
    expect(sectionDefaults('appearanceSound')).toEqual({
      reduceMotion: false,
      soundProfile: 'full',
      soundSet: 'bubble',
      soundVolume: 30,
    });
  });
});

describe('watchSettings', () => {
  it('przekazuje sprawdzone nowe wartości, bez wersji i bez kluczy nieznanych', async () => {
    const { changes } = collectChanges();
    await writeSettings({ dayStartHour: 4 });
    await browser.storage.local.set({ futureOption: 1 });
    await storageChangesDelivered();
    expect(changes).toEqual([{ dayStartHour: 4 }]);
  });

  it('usunięte albo niedozwolone ustawienie przychodzi jako wartość domyślna', async () => {
    await writeSettings({ dayStartHour: 4, matchMode: 'exact' });
    await storageChangesDelivered();
    const { changes } = collectChanges();
    await browser.storage.local.remove('dayStartHour');
    await browser.storage.local.set({ matchMode: 'telepathy' });
    await storageChangesDelivered();
    expect(changes).toEqual([{ dayStartHour: 0 }, { matchMode: 'dictionaryGuess' }]);
  });

  it('po odłączeniu niczego nie przekazuje', async () => {
    const { changes, stop } = collectChanges();
    stop();
    await writeSettings({ paused: true });
    await storageChangesDelivered();
    expect(changes).toEqual([]);
  });
});
