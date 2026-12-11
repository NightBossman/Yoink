// Plik wartości domyślnych wobec KONCEPCJI: każda wartość z listy „Założenia przyjęte domyślnie” i z opisów funkcji
// ma swoje ustawienie z tą wartością, każde ustawienie ma źródło w KONCEPCJI albo, jako ozdoba bez wartości
// w KONCEPCJI, w DECYZJACH (D-0009), a nazwy wartości zgadzają się ze SŁOWNIKIEM (DN-10, AGENTS „Jedno źródło prawdy”).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SETTINGS,
  SETTING_DEFINITIONS,
  SETTING_KEYS,
  sectionKeys,
  type SettingKey,
  type Settings,
} from '@/data/settings/defaults';
import { isValidSetting } from '@/data/settings/parse';

const DOCS = resolve(import.meta.dirname, '..', '..', '..', 'docs');
const CONCEPT = readFileSync(resolve(DOCS, 'KONCEPCJA.md'), 'utf8');
const DECISIONS = readFileSync(resolve(DOCS, 'DECYZJE.md'), 'utf8');
const GLOSSARY = readFileSync(resolve(DOCS, 'SLOWNIK.md'), 'utf8');
const DEFAULTS_LINE = '- Domyślne wartości opcji z tego pliku: ';

/** Pozycje listy wartości domyślnych z KONCEPCJI i ustawienia, które z nich wynikają. */
const DEFAULTS_LIST: Record<string, Partial<Settings>> = {
  'menu z jedną pozycją': { menuItems: 'single' },
  'próg słówka 3 słowa': { wordThreshold: 3 },
  'kontekst jako samo zdanie': { contextScope: 'sentence' },
  'pasek po zgarnięciu przez 5 s': { captureToastSeconds: 5 },
  '20 wpisów na stronę magazynu': { pageRangeSize: 20 },
  'kolejność w eksporcie od najstarszego': { exportOrder: 'oldestFirst' },
  'przypisy w TXT włączone': { txtFootnotes: true },
  'zawijanie w TXT wyłączone': { txtWrap: false },
  'usuwanie odnośników `[12]` włączone': { stripReferenceMarks: true },
  'podświetlanie z tej samej strony': { highlightAllSources: false },
  'tryb dopasowania „Odmiany i zgadywanie nieznanych słów”': { matchMode: 'dictionaryGuess' },
  'automatyczne kopie wyłączone': { autoBackup: false },
  'próg przypomnienia o kopii 30 dni': { backupReminderDays: 30 },
  'wyszukiwanie bez polskich znaków włączone': { searchIgnoresDiacritics: true },
  'granica dnia o północy': { dayStartHour: 0 },
  // „Cicho” to 30 na suwaku 0–100 (DZ-05).
  'dźwięki „Pełne” cicho w charakterze Bąbel': { soundProfile: 'full', soundVolume: 30, soundSet: 'bubble' },
  'plakietka na ikonie „przy problemie”': { actionBadge: 'onProblem' },
};

/** Wartości domyślne z opisów funkcji w KONCEPCJI: dosłowny fragment tekstu i ustawienia, które z niego wynikają. */
const FUNCTION_DESCRIPTIONS: Record<string, Partial<Settings>> = {
  'Wstrzymany Yoink nie pokazuje pozycji w menu kontekstowym': { paused: false },
  'Sortowanie według ostatniej aktywności, z opcją alfabetycznie albo według liczby wycinków': {
    sitesOrder: 'recentActivity',
  },
  'opcja „Przeglądanie Worka oznacza jako widziane”, domyślnie wyłączona': { bagMarksSeen: false },
  'Globalny przełącznik, domyślnie włączony': { highlightEnabled: true },
  'Opcja, domyślnie wyłączona (co 7 dni, 5 plików)': { autoBackupIntervalDays: 7, autoBackupFiles: 5 },
};

/** Ozdoby, których wartości KONCEPCJA nie ustala (D-0009): dosłowny fragment decyzji i ustawienia z niego. */
const DECIDED_DEFAULTS: Record<string, Partial<Settings>> = {
  '„Ogranicz ruch” startuje wyłączone': { reduceMotion: false },
};

/** Pozycje listy wartości domyślnych z sekcji „Założenia przyjęte domyślnie”. */
function conceptDefaults(): string[] {
  const line = CONCEPT.split('\n').find((text) => text.startsWith(DEFAULTS_LINE));
  if (line === undefined) throw new Error('KONCEPCJA nie ma już listy wartości domyślnych');
  return line.slice(DEFAULTS_LINE.length).replace(/\.$/, '').split(', ');
}

/** Wartości pojęcia z wiersza SŁOWNIKA w rodzaju „`soundSet` (`glass`, `bubble`, `wood`)”. */
function glossaryValues(code: string): string[] {
  const match = new RegExp(`\`${code}\` \\(([^)]+)\\)`).exec(GLOSSARY);
  if (match?.[1] === undefined) throw new Error(`SŁOWNIK nie ma wartości pojęcia ${code}`);
  return [...match[1].matchAll(/`([^`]+)`/g)].map((value) => value[1] ?? '');
}

describe('wartości domyślne wobec KONCEPCJI', () => {
  it('lista z „Założeń przyjętych domyślnie” jest w teście cała, pozycja w pozycję', () => {
    expect(conceptDefaults().sort()).toEqual(Object.keys(DEFAULTS_LIST).sort());
  });

  it('opisy funkcji, z których pochodzą pozostałe wartości, są w KONCEPCJI dosłownie', () => {
    for (const fragment of Object.keys(FUNCTION_DESCRIPTIONS)) expect(CONCEPT).toContain(fragment);
  });

  it('wartości ozdób, których KONCEPCJA nie ustala, są w DECYZJACH dosłownie', () => {
    for (const fragment of Object.keys(DECIDED_DEFAULTS)) expect(DECISIONS).toContain(fragment);
  });

  const allSources = [
    ...Object.values(DEFAULTS_LIST),
    ...Object.values(FUNCTION_DESCRIPTIONS),
    ...Object.values(DECIDED_DEFAULTS),
  ];

  it('każda wartość z KONCEPCJI i z DECYZJI jest wartością domyślną swojego ustawienia', () => {
    for (const expected of allSources) expect(DEFAULT_SETTINGS).toMatchObject(expected);
  });

  it('każde ustawienie ma źródło wartości domyślnej, a żadne źródło nie mówi o dwóch wartościach', () => {
    const sourced = allSources.flatMap((expected) => Object.keys(expected) as SettingKey[]);
    expect([...new Set(sourced)].sort()).toEqual([...SETTING_KEYS].sort());
    expect(sourced).toHaveLength(SETTING_KEYS.length);
  });
});

describe('opisy ustawień', () => {
  it('wartość domyślna każdego ustawienia jest dozwolona przez jego opis', () => {
    expect(SETTING_KEYS.filter((key) => !isValidSetting(key, DEFAULT_SETTINGS[key]))).toEqual([]);
  });

  it('wartości z listy mają nazwy ze SŁOWNIKA', () => {
    expect(SETTING_DEFINITIONS.matchMode.choices).toEqual(glossaryValues('matchMode'));
    expect(SETTING_DEFINITIONS.soundSet.choices).toEqual(glossaryValues('soundSet'));
    expect(SETTING_DEFINITIONS.soundProfile.choices).toEqual(glossaryValues('soundProfile'));
  });

  it('wartości domyślnych nie da się zmienić w miejscu', () => {
    expect(Object.isFrozen(DEFAULT_SETTINGS)).toBe(true);
  });

  it('sekcje dzielą ustawienia bez reszty i bez powtórzeń', () => {
    const sections = ['capture', 'library', 'highlighting', 'exportBackups', 'popupStatus', 'appearanceSound'] as const;
    expect(sections.flatMap((section) => sectionKeys(section))).toEqual(SETTING_KEYS);
    expect(sectionKeys('library')).toEqual([
      'pageRangeSize',
      'sitesOrder',
      'bagMarksSeen',
      'searchIgnoresDiacritics',
      'dayStartHour',
    ]);
  });
});
