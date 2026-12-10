// Sprawdzanie zapisanych ustawień: nieznane pominięte, brakujące i niedozwolone z wartością domyślną (DN-10).
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '@/data/settings/defaults';
import { isSettingKey, isValidSetting, parseSettings, settingOrDefault } from '@/data/settings/parse';

describe('isValidSetting', () => {
  it('przyjmuje z listy tylko wartości z listy', () => {
    expect(isValidSetting('soundSet', 'wood')).toBe(true);
    expect(isValidSetting('soundSet', 'Wood')).toBe(false);
    expect(isValidSetting('soundSet', 1)).toBe(false);
  });

  it('przyjmuje liczby całkowite z zakresu włącznie z jego krańcami', () => {
    expect(isValidSetting('dayStartHour', 0)).toBe(true);
    expect(isValidSetting('dayStartHour', 23)).toBe(true);
    expect(isValidSetting('dayStartHour', 24)).toBe(false);
    expect(isValidSetting('dayStartHour', -1)).toBe(false);
    expect(isValidSetting('dayStartHour', 4.5)).toBe(false);
    expect(isValidSetting('dayStartHour', '4')).toBe(false);
    expect(isValidSetting('dayStartHour', Number.NaN)).toBe(false);
  });

  it('przyjmuje w przełączniku tylko prawdę i fałsz', () => {
    expect(isValidSetting('paused', true)).toBe(true);
    expect(isValidSetting('paused', 1)).toBe(false);
    expect(isValidSetting('paused', 'false')).toBe(false);
  });
});

describe('parseSettings', () => {
  it('bez zapisanych wartości daje wartości domyślne', () => {
    expect(parseSettings({})).toEqual({ settings: DEFAULT_SETTINGS, unknown: [], invalid: [] });
  });

  it('bierze zapisane wartości, pomija nieznane i zastępuje niedozwolone domyślnymi', () => {
    const parsed = parseSettings({ dayStartHour: 4, soundSet: 'harp', fromNewerVersion: true, paused: true });
    expect(parsed.settings).toEqual({ ...DEFAULT_SETTINGS, dayStartHour: 4, paused: true });
    expect(parsed.unknown).toEqual(['fromNewerVersion']);
    expect(parsed.invalid).toEqual(['soundSet']);
  });

  it('nie bierze nazw z prototypu obiektu za ustawienia', () => {
    expect(isSettingKey('toString')).toBe(false);
    expect(parseSettings({ constructor: 1 }).unknown).toEqual(['constructor']);
  });

  it('daje osobny obiekt, który można zmieniać bez ruszania wartości domyślnych', () => {
    const { settings } = parseSettings({});
    settings.dayStartHour = 5;
    expect(DEFAULT_SETTINGS.dayStartHour).toBe(0);
  });
});

describe('settingOrDefault', () => {
  it('daje wartość domyślną, gdy wartości nie ma albo jest niedozwolona', () => {
    expect(settingOrDefault('captureToastSeconds', 8)).toBe(8);
    expect(settingOrDefault('captureToastSeconds', undefined)).toBe(5);
    expect(settingOrDefault('captureToastSeconds', 600)).toBe(5);
  });
});
