// Sprawdzanie zapisanych ustawień: wartość spoza dozwolonych dostaje wartość domyślną, ustawienie nieznane
// (np. z nowszej wersji Yoinka) jest pomijane, a brakujące dostaje wartość domyślną (DN-10). Odczyt ze storage
// i import kopii ustawień idą przez te same funkcje, więc obie drogi rozumieją ustawienia tak samo.
import { DEFAULT_SETTINGS, SETTING_DEFINITIONS, type SettingKey, type Settings } from './defaults';

/** Ustawienia po sprawdzeniu, z listami tego, co pominięto i co zastąpiono wartością domyślną. */
export interface ParsedSettings {
  settings: Settings;
  /** Klucze, których ta wersja Yoinka nie zna; pominięte, do komunikatu po imporcie. */
  unknown: string[];
  /** Ustawienia z wartością spoza dozwolonych, zastąpioną domyślną. */
  invalid: SettingKey[];
}

/** Czy napis jest nazwą ustawienia tej wersji Yoinka. */
export function isSettingKey(key: string): key is SettingKey {
  return Object.hasOwn(SETTING_DEFINITIONS, key);
}

/** Czy wartość jest dozwolona dla ustawienia: z listy, liczba całkowita z zakresu albo prawda/fałsz. */
export function isValidSetting<Key extends SettingKey>(key: Key, value: unknown): value is Settings[Key] {
  const definition = SETTING_DEFINITIONS[key];
  switch (definition.type) {
    case 'choice':
      return (definition.choices as readonly unknown[]).includes(value);
    case 'integer':
      return Number.isInteger(value) && (value as number) >= definition.min && (value as number) <= definition.max;
    case 'boolean':
      return typeof value === 'boolean';
  }
}

/** Sprawdza wartość jednego ustawienia; brak wartości albo wartość niedozwolona daje domyślną. */
export function settingOrDefault<Key extends SettingKey>(key: Key, value: unknown): Settings[Key] {
  return isValidSetting(key, value) ? value : DEFAULT_SETTINGS[key];
}

/** Komplet ustawień z zapisanych wartości: nieznane pominięte, brakujące i niedozwolone z wartością domyślną. */
export function parseSettings(values: Readonly<Record<string, unknown>>): ParsedSettings {
  const settings: Settings = { ...DEFAULT_SETTINGS };
  const unknown: string[] = [];
  const invalid: SettingKey[] = [];
  for (const [key, value] of Object.entries(values)) {
    if (!isSettingKey(key)) unknown.push(key);
    else if (isValidSetting(key, value)) Object.assign(settings, { [key]: value });
    else invalid.push(key);
  }
  return { settings, unknown, invalid };
}
