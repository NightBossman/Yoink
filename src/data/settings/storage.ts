// Jedyne miejsce z `browser.storage` (DN-10, D-0041): odczyt, zapis i nasłuch ustawień w `storage.local`. Klucze
// to nazwy ustawień, a obok leży `settingsVersion`; brak wersji znaczy wersję 1. Odczyt migruje w pamięci, a zapis
// utrwala migrację razem ze zmianą, więc żadna część dodatku nie widzi ustawień w starym kształcie (D-0055).
import { DEFAULT_SETTINGS, sectionKeys, type SettingsSection, type Settings } from './defaults';
import { migrateSettings, SETTINGS_MIGRATIONS, type SettingsMigrationStep } from './migrations';
import { isSettingKey, isValidSetting, parseSettings, settingOrDefault, type ParsedSettings } from './parse';
import { toDataError } from '../problems';

/** Klucz wersji ustawień w storage, obok kluczy ustawień. */
const VERSION_KEY = 'settingsVersion';

/** Zawartość storage rozdzielona na wersję i zapisane wartości ustawień. */
interface StoredSettings {
  version: number;
  hasVersion: boolean;
  values: Record<string, unknown>;
}

async function readStored(): Promise<StoredSettings> {
  let items: Record<string, unknown>;
  try {
    items = await browser.storage.local.get(null);
  } catch (error) {
    throw toDataError(error, 'operationFailed');
  }
  const { [VERSION_KEY]: version, ...values } = items;
  const known = typeof version === 'number' && Number.isInteger(version) && version >= 1;
  return { version: known ? version : 1, hasVersion: known, values };
}

/** Wpisy, które migracja dodała albo zmieniła. */
function changedEntries(
  before: Record<string, unknown>,
  after: Readonly<Record<string, unknown>>,
): Record<string, unknown> {
  return Object.fromEntries(Object.entries(after).filter(([key, value]) => !Object.is(before[key], value)));
}

/** Bieżące ustawienia ze storage, po migracji w pamięci i sprawdzeniu wartości (DN-10). */
export async function readSettings(
  steps: readonly SettingsMigrationStep[] = SETTINGS_MIGRATIONS,
): Promise<ParsedSettings> {
  const stored = await readStored();
  return parseSettings(migrateSettings(stored.values, stored.version, steps));
}

/** Zapisuje zmiany jednym zapisem, utrwalając migrację; zła wartość to `RangeError`, nieudany zapis `DataError`. */
export async function writeSettings(
  patch: Partial<Settings>,
  steps: readonly SettingsMigrationStep[] = SETTINGS_MIGRATIONS,
): Promise<void> {
  for (const [key, value] of Object.entries(patch)) {
    if (!isSettingKey(key) || !isValidSetting(key, value))
      throw new RangeError(`Ustawienie ${key} nie dopuszcza ${JSON.stringify(value)}`);
  }
  const target = steps.length + 1;
  const stored = await readStored();
  let items: Record<string, unknown> = { ...patch };
  let obsolete: string[] = [];
  if (stored.version < target) {
    const migrated = migrateSettings(stored.values, stored.version, steps);
    items = { ...changedEntries(stored.values, migrated), ...patch, [VERSION_KEY]: target };
    obsolete = Object.keys(stored.values).filter((key) => !Object.hasOwn(migrated, key));
  } else if (!stored.hasVersion) {
    items[VERSION_KEY] = target;
  }
  try {
    await browser.storage.local.set(items);
    // Klucze usunięte przez migrację znikają po zapisie nowej wersji, więc przerwa między zapisami niczego nie psuje.
    if (obsolete.length > 0) await browser.storage.local.remove(obsolete);
  } catch (error) {
    throw toDataError(error, 'operationFailed');
  }
}

/** Wartości domyślne ustawień jednej sekcji, do „Przywróć domyślne” (DN-10). */
export function sectionDefaults(section: SettingsSection): Partial<Settings> {
  return Object.fromEntries(sectionKeys(section).map((key) => [key, DEFAULT_SETTINGS[key]]));
}

/** Nasłuch zmian ustawień w storage z dowolnej części dodatku; słuchacz dostaje sprawdzone nowe wartości. */
export function watchSettings(listener: (changes: Partial<Settings>) => void): () => void {
  const onChanged = (changes: Record<string, browser.storage.StorageChange>): void => {
    const settings: Partial<Settings> = {};
    for (const [key, change] of Object.entries(changes)) {
      if (isSettingKey(key)) Object.assign(settings, { [key]: settingOrDefault(key, change.newValue) });
    }
    if (Object.keys(settings).length > 0) listener(settings);
  };
  browser.storage.local.onChanged.addListener(onChanged);
  return () => {
    browser.storage.local.onChanged.removeListener(onChanged);
  };
}
