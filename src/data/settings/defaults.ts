// Jedyny plik wartości domyślnych ustawień Yoinka: każde ustawienie z sekcją karty, wartością domyślną
// i dozwolonymi wartościami. Wartości są przepisane z KONCEPCJI („Założenia przyjęte domyślnie” i opisy funkcji),
// a powody są w D-0008 i D-0009; ozdoby bez wartości w KONCEPCJI mają ją z DECYZJI etapu, który je wprowadza.
// Nigdzie indziej w kodzie wartości domyślnych nie ma (DN-10, AGENTS).

/** Sekcja karty ustawień z KONCEPCJI („Ustawienia”); „Przywróć domyślne” działa zawsze na jedną sekcję (DN-10). */
export type SettingsSection =
  | 'capture'
  | 'library'
  | 'highlighting'
  | 'exportBackups'
  | 'popupStatus'
  | 'appearanceSound';

/** Ustawienie z listą wartości do wyboru. */
interface ChoiceDefinition {
  section: SettingsSection;
  type: 'choice';
  choices: readonly string[];
  default: string;
}

/** Ustawienie liczbowe: liczba całkowita z zakresu od `min` do `max` włącznie. */
interface IntegerDefinition {
  section: SettingsSection;
  type: 'integer';
  min: number;
  max: number;
  default: number;
}

/** Ustawienie włączone albo wyłączone. */
interface BooleanDefinition {
  section: SettingsSection;
  type: 'boolean';
  default: boolean;
}

/** Opis jednego ustawienia: sekcja, rodzaj wartości, dozwolone wartości i wartość domyślna. */
export type SettingDefinition = ChoiceDefinition | IntegerDefinition | BooleanDefinition;

/** Wszystkie ustawienia, w kolejności sekcji z KONCEPCJI; klucz to nazwa ustawienia w kodzie i w kopii ustawień. */
export const SETTING_DEFINITIONS = {
  paused: { section: 'capture', type: 'boolean', default: false },
  menuItems: { section: 'capture', type: 'choice', choices: ['single', 'split'], default: 'single' },
  wordThreshold: { section: 'capture', type: 'integer', min: 1, max: 10, default: 3 },
  contextScope: { section: 'capture', type: 'choice', choices: ['sentence', 'withNeighbours'], default: 'sentence' },
  stripReferenceMarks: { section: 'capture', type: 'boolean', default: true },
  captureToastSeconds: { section: 'capture', type: 'integer', min: 2, max: 30, default: 5 },

  pageRangeSize: { section: 'library', type: 'integer', min: 10, max: 100, default: 20 },
  sitesOrder: {
    section: 'library',
    type: 'choice',
    choices: ['recentActivity', 'alphabetical', 'snippetCount'],
    default: 'recentActivity',
  },
  bagMarksSeen: { section: 'library', type: 'boolean', default: false },
  searchIgnoresDiacritics: { section: 'library', type: 'boolean', default: true },
  dayStartHour: { section: 'library', type: 'integer', min: 0, max: 23, default: 0 },

  highlightEnabled: { section: 'highlighting', type: 'boolean', default: true },
  highlightAllSources: { section: 'highlighting', type: 'boolean', default: false },
  matchMode: {
    section: 'highlighting',
    type: 'choice',
    choices: ['exact', 'dictionary', 'dictionaryGuess'],
    default: 'dictionaryGuess',
  },

  exportOrder: {
    section: 'exportBackups',
    type: 'choice',
    choices: ['oldestFirst', 'newestFirst'],
    default: 'oldestFirst',
  },
  txtFootnotes: { section: 'exportBackups', type: 'boolean', default: true },
  txtWrap: { section: 'exportBackups', type: 'boolean', default: false },
  autoBackup: { section: 'exportBackups', type: 'boolean', default: false },
  autoBackupIntervalDays: { section: 'exportBackups', type: 'integer', min: 1, max: 90, default: 7 },
  autoBackupFiles: { section: 'exportBackups', type: 'integer', min: 1, max: 50, default: 5 },
  backupReminderDays: { section: 'exportBackups', type: 'integer', min: 7, max: 365, default: 30 },

  actionBadge: {
    section: 'popupStatus',
    type: 'choice',
    choices: ['onProblem', 'todayCount', 'none'],
    default: 'onProblem',
  },

  // Prośba systemu o ograniczony ruch działa niezależnie od tego ustawienia (D-0009, D-0057).
  reduceMotion: { section: 'appearanceSound', type: 'boolean', default: false },
  soundProfile: {
    section: 'appearanceSound',
    type: 'choice',
    choices: ['silent', 'problemsOnly', 'full'],
    default: 'full',
  },
  soundSet: { section: 'appearanceSound', type: 'choice', choices: ['glass', 'bubble', 'wood'], default: 'bubble' },
  // „Cicho” z KONCEPCJI to 30 na suwaku 0–100 (DZ-05).
  soundVolume: { section: 'appearanceSound', type: 'integer', min: 0, max: 100, default: 30 },
} as const satisfies Record<string, SettingDefinition>;

type Definitions = typeof SETTING_DEFINITIONS;

/** Nazwa ustawienia w kodzie. */
export type SettingKey = keyof Definitions;

/** Typ wartości ustawienia według jego opisu: jedna z wartości listy, liczba albo prawda/fałsz. */
type ValueOf<Definition> = Definition extends { type: 'choice'; choices: readonly (infer Choice)[] }
  ? Choice
  : Definition extends { type: 'integer' }
    ? number
    : boolean;

/** Komplet ustawień: każde ustawienie z wartością dozwoloną dla niego. */
export type Settings = { -readonly [Key in SettingKey]: ValueOf<Definitions[Key]> };

/** Nazwy wszystkich ustawień, w kolejności opisów. */
export const SETTING_KEYS = Object.keys(SETTING_DEFINITIONS) as SettingKey[];

/** Wartości, z którymi startuje każde ustawienie; obiekt zamrożony, więc kopię do zmian robi się rozwinięciem. */
export const DEFAULT_SETTINGS: Readonly<Settings> = Object.freeze(
  Object.fromEntries(SETTING_KEYS.map((key) => [key, SETTING_DEFINITIONS[key].default])) as Settings,
);

/** Ustawienia jednej sekcji, w kolejności opisów. */
export function sectionKeys(section: SettingsSection): SettingKey[] {
  return SETTING_KEYS.filter((key) => SETTING_DEFINITIONS[key].section === section);
}
