// Testy generatora danych testowych: skala testowa z KONCEPCJI co do rekordu, spójność faktów z magazynem, dni
// z granicą dnia, przypadki szczególne z TE-14 i TE-05 oraz te same dane dla tego samego ziarna (TE-06).
import { describe, expect, it } from 'vitest';
import { charCount } from '@/catalog/charCount';
import { dayOf, epochMs } from '@/time';
import { generateLibrary, TEST_SCALE, type GeneratedLibrary } from './index';

const SEED = 20_261_210;
const MINUTE_MS = 60_000;

/** Przypadek szczególny po nazwie; brak to błąd testu. */
function caseSnippet(library: GeneratedLibrary, name: string) {
  const found = library.cases.get(name);
  if (found === undefined) throw new Error(`Brak przypadku ${name}`);
  return found;
}

describe('generateLibrary w skali testowej', () => {
  const library = generateLibrary({ seed: SEED, ...TEST_SCALE });

  it('daje dokładnie 50 000 wycinków i 250 000 wpisów, spójnych z faktami', () => {
    expect(library.snippets).toHaveLength(50_000);
    expect(library.journal).toHaveLength(250_000);

    const present = new Set<string>();
    const impossible = library.facts.filter(({ entry, snippet }) => {
      const wasPresent = entry.type === 'delete' ? present.delete(snippet.id) : !present.has(snippet.id);
      if (entry.type !== 'delete') present.add(snippet.id);
      return !wasPresent || entry.snippetId !== snippet.id;
    });
    expect(impossible).toEqual([]);
    expect([...present].sort()).toEqual(library.snippets.map((snippet) => snippet.id));
    expect(new Set(library.journal.map((entry) => entry.id)).size).toBe(250_000);
  });

  it('ma fakty po kolei chwil, dni według granicy i wszystkie rodzaje faktów', () => {
    const moments = library.journal.map((entry) => epochMs(entry.at));
    expect(moments.every((ms, i) => i === 0 || ms >= (moments[i - 1] ?? ms))).toBe(true);
    expect(library.journal.every((entry) => entry.day === dayOf(entry.at, 0))).toBe(true);
    expect(library.snippets.every((snippet) => snippet.day === dayOf(snippet.savedAt, 0))).toBe(true);

    const types = new Map<string, number>();
    for (const entry of library.journal) types.set(entry.type, (types.get(entry.type) ?? 0) + 1);
    expect(types.get('restore')).toBe(20_000);
    expect(types.get('delete')).toBe(100_000);
    expect(types.get('capture')).toBe(130_000);

    const captured = new Map(library.facts.filter((f) => f.entry.type === 'capture').map((f) => [f.snippet.id, f]));
    const quickUndos = library.facts.filter((fact) => {
      const capture = captured.get(fact.snippet.id);
      return (
        fact.entry.type === 'delete' &&
        capture !== undefined &&
        epochMs(fact.entry.at) - epochMs(capture.entry.at) < MINUTE_MS
      );
    });
    expect(quickUndos.length).toBeGreaterThan(1000);
    const zones = new Set(library.journal.map((entry) => entry.timeZone));
    expect(zones.size).toBeGreaterThan(1);
  });

  it('zawiera dane skrajne z TE-14', () => {
    expect(caseSnippet(library, 'longSnippet').snippet.charCount).toBe(50_000);
    expect(charCount(caseSnippet(library, 'longSnippet').snippet.plainText)).toBe(50_000);
    expect(caseSnippet(library, 'longSiteName').snippet.site.length).toBeGreaterThan(60);
    expect(caseSnippet(library, 'longPageTitle').snippet.pageTitle?.length).toBeGreaterThan(200);

    const trailing = caseSnippet(library, 'trailingSpace');
    expect(trailing.selection).toBe('palimpsest ');
    expect(trailing.snippet.toggleKey).toBe('palimpsest');

    const composed = caseSnippet(library, 'polishComposed').snippet;
    const decomposed = caseSnippet(library, 'polishDecomposed').snippet;
    expect(decomposed.toggleKey).not.toBe(composed.toggleKey);
    expect(decomposed.toggleKey.normalize('NFC')).toBe(composed.toggleKey);
    expect(decomposed.charCount).toBe(composed.charCount);

    expect(caseSnippet(library, 'emoji').snippet.plainText).toContain(String.fromCodePoint(0x200d));
    expect(caseSnippet(library, 'rightToLeft').snippet.lang).toBe('he');
    expect(caseSnippet(library, 'hardSpaces').snippet.plainText).toContain(String.fromCodePoint(0xa0));
    expect(caseSnippet(library, 'untitledPage').snippet).toMatchObject({ pageTitle: null, lang: null });
    expect(library.snippets.some((snippet) => snippet.fallbackCapture && snippet.textFragmentUrl === null)).toBe(true);
  });

  it('zawiera chwile z kalendarza z TE-05, w tym zgarnięcie o 1:30', () => {
    expect(caseSnippet(library, 'nightCapture').snippet).toMatchObject({
      savedAt: '2026-12-07T01:30:00+01:00',
      day: '2026-12-07',
    });
    expect(caseSnippet(library, 'fallBackFirst').snippet.savedAt).toBe('2026-10-25T02:30:00+02:00');
    expect(caseSnippet(library, 'fallBackSecond').snippet.savedAt).toBe('2026-10-25T02:30:00+01:00');
    expect(caseSnippet(library, 'abroad').snippet.timeZone).toBe('America/New_York');
    expect(caseSnippet(library, 'leapDay').snippet.day).toBe('2024-02-29');
  });
});

describe('generateLibrary z ziarnem', () => {
  it('daje te same dane dla tego samego ziarna, a inne dla innego', () => {
    const options = { snippets: 300, journalEntries: 1000 };
    const first = generateLibrary({ seed: 7, ...options });

    expect(generateLibrary({ seed: 7, ...options })).toEqual(first);
    expect(generateLibrary({ seed: 8, ...options }).snippets).not.toEqual(first.snippets);
  });

  it('liczy dni według podanej granicy dnia', () => {
    const library = generateLibrary({ seed: 7, snippets: 100, journalEntries: 300, dayStartHour: 4 });

    expect(library.journal.every((entry) => entry.day === dayOf(entry.at, 4))).toBe(true);
    expect(caseSnippet(library, 'nightCapture').snippet.day).toBe('2026-12-06');
  });

  it('odrzuca skalę, której nie da się złożyć z par faktów', () => {
    expect(() => generateLibrary({ seed: 7, snippets: 100, journalEntries: 301 })).toThrow(RangeError);
    expect(() => generateLibrary({ seed: 7, snippets: 100, journalEntries: 50 })).toThrow(RangeError);
    expect(() => generateLibrary({ seed: 7, snippets: 5, journalEntries: 5 })).toThrow(RangeError);
  });
});
