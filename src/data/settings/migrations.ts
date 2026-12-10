// Kroki migracji ustawień: krok o indeksie n przenosi zapisane ustawienia z wersji n+1 do n+2, więc wersja ustawień
// to liczba kroków plus jeden (wersja 1 nie ma poprzedniczki). Krok to czysta funkcja na wartościach bez typów
// dzisiejszych ustawień; istniejącego kroku nigdy się nie zmienia, nowy dopisuje się na końcu (DN-09, DN-10, TE-08).

/** Zapisane ustawienia w kształcie z wersji, z której przychodzą: nazwy i wartości bez sprawdzania. */
export type StoredSettingValues = Readonly<Record<string, unknown>>;

/** Krok migracji: z ustawień jednej wersji robi ustawienia następnej, bez zmieniania argumentu. */
export type SettingsMigrationStep = (values: StoredSettingValues) => StoredSettingValues;

/** Wszystkie kroki migracji od wersji 1, po kolei. */
export const SETTINGS_MIGRATIONS: readonly SettingsMigrationStep[] = [];

/** Wersja ustawień, której oczekuje ten kod; trafia do storage i do kopii ustawień (FORMATY, `settingsVersion`). */
export const SETTINGS_VERSION = SETTINGS_MIGRATIONS.length + 1;

/** Przenosi ustawienia z wersji `fromVersion` do najnowszej znanej; ustawienia z nowszej wersji zostają bez zmian. */
export function migrateSettings(
  values: StoredSettingValues,
  fromVersion: number,
  steps: readonly SettingsMigrationStep[] = SETTINGS_MIGRATIONS,
): StoredSettingValues {
  let migrated = values;
  for (let version = Math.max(fromVersion, 1); version <= steps.length; version++) {
    const step = steps[version - 1];
    if (step !== undefined) migrated = step(migrated);
  }
  return migrated;
}
