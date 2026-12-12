// Wielkie Testy P01-K02 (TE-09): fakty zgarnięć, usunięć i przywróceń zapisane przez warstwę danych w kilku dniach,
// łącznie z obiema nocami zmiany czasu, potem zmiana granicy dnia na 4:00. Podsumowania po przebudowie są równe bazie
// zapisanej od początku z granicą 4:00, trzy liczniki zgadzają się z dziennikiem, a ich tekst jest poprawnie odmieniony.
import { afterEach, describe, expect, it } from 'vitest';
import { createConnection, type YoinkDatabase } from '@/data/connection';
import { readMeta } from '@/data/meta';
import { changeDayStartHour, continueRebuild } from '@/data/rebuild';
import type { DailySummaryRecord, JournalEntryRecord, Tally } from '@/data/schema';
import { capture, deleteSnippet, restoreSnippet, toSnippet, type Snippet } from '@/data/snippets';
import { readCounters, type Counters } from '@/data/summaries';
import { inMonth, upperFirst } from '@/i18n/calendar';
import { NOUNS } from '@/i18n/nouns';
import { countParts } from '@/i18n/numbers';
import { calendarNow, type Timestamp } from '@/time';
import { useBrowserMock } from '../support/browser';
import { installFakeClock, restoreSystemClock } from '../support/clock';
import { resetIndexedDb, sampleSnippet, useFreshIndexedDb } from '../support/database';

useFreshIndexedDb();
useBrowserMock();

/** Chwila odczytu liczników: 1 grudnia, 2:30 w nocy, czyli przed granicą 4:00 jeszcze 30 listopada. */
const NOW = '2026-12-01T02:30:00+01:00';
const NOVEMBER_CAPTURES = 19;

type Fact = { at: Timestamp; type: 'capture' | 'delete' | 'restore'; n: number };

/** Historia właściciela: obie noce zmiany czasu, „Cofnij” po usunięciu, pracowity dzień i noc z 30 listopada na 1 grudnia. */
const STORY: readonly Fact[] = [
  { at: '2026-03-29T01:30:00+01:00', type: 'capture', n: 1 },
  { at: '2026-03-29T03:30:00+02:00', type: 'capture', n: 2 },
  { at: '2026-03-29T04:30:00+02:00', type: 'capture', n: 3 },
  { at: '2026-10-25T02:30:00+02:00', type: 'capture', n: 4 },
  { at: '2026-10-25T02:30:00+01:00', type: 'capture', n: 5 },
  { at: '2026-10-25T09:00:00+01:00', type: 'delete', n: 4 },
  ...Array.from({ length: NOVEMBER_CAPTURES }, (_, i): Fact => {
    const minute = String(10 + i).padStart(2, '0');
    return { at: `2026-11-12T10:${minute}:00+01:00`, type: 'capture', n: 100 + i };
  }),
  { at: '2026-11-12T11:00:00+01:00', type: 'delete', n: 100 },
  { at: '2026-11-12T11:00:10+01:00', type: 'restore', n: 100 },
  { at: '2026-11-30T23:30:00+01:00', type: 'capture', n: 200 },
  { at: '2026-12-01T01:30:00+01:00', type: 'capture', n: 201 },
];

let close: (() => void) | null = null;

afterEach(() => {
  close?.();
  close = null;
  restoreSystemClock();
});

async function openDatabase(): Promise<YoinkDatabase> {
  const connection = createConnection();
  const db = await connection.open();
  close = () => {
    connection.close();
  };
  return db;
}

/** Zapisuje historię funkcjami warstwy danych, z zegarem ustawionym na chwilę każdego faktu. */
async function recordStory(db: YoinkDatabase, dayStartHour: number): Promise<void> {
  const clock = installFakeClock(STORY[0]?.at ?? NOW, 'Europe/Warsaw');
  const deleted = new Map<number, Snippet>();
  const ids = new Map<number, string>();
  for (const { at, type, n } of STORY) {
    clock.set(at);
    if (type === 'capture') {
      const saved = await capture(db, toSnippet(sampleSnippet(n, { savedAt: at, updatedAt: at })), dayStartHour);
      ids.set(n, saved.id);
    } else if (type === 'delete') {
      const removed = await deleteSnippet(db, ids.get(n) ?? '', dayStartHour);
      if (removed !== null) deleted.set(n, removed);
    } else {
      const snippet = deleted.get(n);
      if (snippet === undefined) throw new Error(`Nie ma czego przywrócić: ${String(n)}`);
      await restoreSnippet(db, snippet, dayStartHour);
    }
  }
  clock.set(NOW);
}

/** Podsumowania i suma „Od początku”, do porównania dwóch baz. */
async function summaries(db: YoinkDatabase): Promise<{ days: DailySummaryRecord[]; allTime: Tally | undefined }> {
  const days = await db.getAll('dailySummaries');
  const allTime = await readMeta(db.transaction('meta').objectStore('meta'), 'allTime');
  return { days, allTime };
}

/** Liczby dni policzone wprost z dziennika, bez kodu podsumowań. */
function tallyByDay(journal: readonly JournalEntryRecord[]): Map<string, Omit<Tally, 'chars'>> {
  const days = new Map<string, Omit<Tally, 'chars'>>();
  for (const { day, type } of journal) {
    const tally = days.get(day) ?? { captures: 0, deletes: 0, restores: 0 };
    if (type === 'capture') tally.captures += 1;
    else if (type === 'delete') tally.deletes += 1;
    else tally.restores += 1;
    days.set(day, tally);
  }
  return days;
}

/** Trzy liczniki okienka tak, jak je przeczyta człowiek: etykieta, liczba i rzeczownik pod nią (KONCEPCJA, „Okienko”). */
function counterTexts(counters: Counters, dayStartHour: number): string[] {
  const { month } = calendarNow(dayStartHour);
  const text = (count: number): string => {
    const parts = countParts(count, NOUNS.snippet);
    return `${parts.number} ${parts.noun}`;
  };
  return [
    `Dziś: ${text(counters.today)}`,
    `${upperFirst(inMonth(month))}: ${text(counters.month)}`,
    `Od początku: ${text(counters.allTime)}`,
  ];
}

describe('fakty w kilku dniach i zmiana granicy dnia na 4:00', () => {
  it('przebudowa, liczniki z dziennika i ich odmieniony tekst', async () => {
    const db = await openDatabase();
    await recordStory(db, 0);
    const before = await readCounters(db, 0);
    expect(before).toEqual({ today: 1, month: 1, allTime: 26, rebuilding: false });
    expect(counterTexts(before, 0)).toEqual(['Dziś: 1 wycinek', 'W grudniu: 1 wycinek', 'Od początku: 26 wycinków']);

    await changeDayStartHour(db, 0, 4);
    expect(await readCounters(db, 4)).toEqual({ ...before, rebuilding: true });
    expect(await continueRebuild(db, { batchSize: 7 })).not.toBeNull();

    const after = await readCounters(db, 4);
    expect(after).toEqual({ today: 2, month: 21, allTime: 26, rebuilding: false });
    expect(counterTexts(after, 4)).toEqual([
      'Dziś: 2 wycinki',
      'W listopadzie: 21 wycinków',
      'Od początku: 26 wycinków',
    ]);

    const journal = await db.getAll('journal');
    const captures = journal.filter((entry) => entry.type === 'capture');
    const { today, month } = calendarNow(4);
    expect(after.today).toBe(captures.filter((entry) => entry.day === today).length);
    expect(after.month).toBe(captures.filter((entry) => entry.day.startsWith(`${month}-`)).length);
    expect(after.allTime).toBe(captures.length);

    const days = new Map((await db.getAll('snippets')).map((snippet) => [snippet.plainText, snippet.day]));
    expect(days.get('próbka1')).toBe('2026-03-28');
    expect(days.get('próbka2')).toBe('2026-03-28');
    expect(days.get('próbka3')).toBe('2026-03-29');
    expect(days.has('próbka4')).toBe(false);
    expect(days.get('próbka5')).toBe('2026-10-24');
    expect(days.get('próbka201')).toBe('2026-11-30');

    const rebuilt = await summaries(db);
    const counted = tallyByDay(journal);
    expect(
      new Map(rebuilt.days.map(({ day, captures: c, deletes, restores }) => [day, { captures: c, deletes, restores }])),
    ).toEqual(counted);
    expect(counted.get('2026-10-24')).toEqual({ captures: 2, deletes: 0, restores: 0 });
    expect(counted.get('2026-10-25')).toEqual({ captures: 0, deletes: 1, restores: 0 });
    close?.();

    resetIndexedDb();
    const fresh = await openDatabase();
    await recordStory(fresh, 4);
    expect(rebuilt).toEqual(await summaries(fresh));
  });
});
