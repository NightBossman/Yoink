// Testy przebudowy na danych z generatora: przebudowa od zera daje podsumowania identyczne z przyrostowymi i z liczonymi
// wprost z dziennika, po zmianie granicy na 4:00 wpisy z 1:30 przechodzą do poprzedniego dnia, przerwana przebudowa
// rusza dalej, fakty zapisane w trakcie nie gubią się ani nie liczą podwójnie, a koniec przebudowy idzie drogą
// zdarzeń do słuchaczy i innych części dodatku (DN-05, DN-11, TE-02, TE-06, ZDARZENIA).
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createConnection, type Connection, type YoinkDatabase } from '@/data/connection';
import { changeDayStartHour, continueRebuild, requestSummariesRebuild, type RebuildProgress } from '@/data/rebuild';
import type { JournalEntryRecord, Tally } from '@/data/schema';
import { capture, toSnippet } from '@/data/snippets';
import { subscribe } from '@/messages/bus';
import type { SummariesRebuiltEvent } from '@/messages/events';
import { dayOf } from '@/time';
import type { BrowserMockCall } from '../support/browserMock';
import { useBrowserMock } from '../support/browser';
import { installFakeClock, restoreSystemClock } from '../support/clock';
import { dumpDatabase, resetIndexedDb, sampleSnippet, useFreshIndexedDb } from '../support/database';
import { generateLibrary, type GeneratedLibrary } from '../support/generator';
import { replayFacts } from '../support/generator/replay';

useFreshIndexedDb();
useBrowserMock();

const SEED = 4_242;
const SCALE = { snippets: 240, journalEntries: 900 };
const END_AT = '2026-12-10T21:00:00+01:00';

let library: GeneratedLibrary;
let connection: Connection;
let db: YoinkDatabase;

beforeAll(() => {
  library = generateLibrary({ seed: SEED, ...SCALE, endAt: END_AT });
});

beforeEach(async () => {
  connection = createConnection();
  db = await connection.open();
  await replayFacts(db, library.facts, 0);
  installFakeClock(END_AT, 'Europe/Warsaw');
});

afterEach(() => {
  connection.close();
  restoreSystemClock();
});

/** Liczby dni policzone wprost z dziennika, bez kodu podsumowań: niezależny wzorzec. */
function countedFromJournal(journal: readonly JournalEntryRecord[]): Map<string, Tally> {
  const days = new Map<string, Tally>();
  for (const { day, type, charCount } of journal) {
    const tally = days.get(day) ?? { captures: 0, deletes: 0, restores: 0, chars: 0 };
    if (type === 'capture') {
      tally.captures += 1;
      tally.chars += charCount;
    } else if (type === 'delete') tally.deletes += 1;
    else tally.restores += 1;
    days.set(day, tally);
  }
  return days;
}

/** Liczby dni z podsumowań w bazie. */
async function storedTallies(): Promise<Map<string, Tally>> {
  const summaries = await db.getAll('dailySummaries');
  return new Map(
    summaries.map(({ day, captures, deletes, restores, chars }) => [day, { captures, deletes, restores, chars }]),
  );
}

describe('zapis przyrostowy', () => {
  it('daje bazę równą danym z generatora i podsumowania równe liczonym wprost z dziennika', async () => {
    expect(await db.getAll('snippets')).toEqual(library.snippets);
    expect((await db.getAll('journal')).toSorted((a, b) => (a.id < b.id ? -1 : 1))).toEqual(
      library.journal.toSorted((a, b) => (a.id < b.id ? -1 : 1)),
    );
    expect(await storedTallies()).toEqual(countedFromJournal(library.journal));
    expect(await db.get('meta', 'allTime')).toMatchObject({
      captures: library.journal.filter((entry) => entry.type === 'capture').length,
    });
  });
});

describe('continueRebuild', () => {
  it('przebudowa od zera daje podsumowania i sumę „Od początku” identyczne z przyrostowymi', async () => {
    const incremental = await dumpDatabase();
    await db.clear('dailySummaries');
    await db.put('meta', { captures: -1, deletes: -1, restores: -1, chars: -1 }, 'allTime');
    await requestSummariesRebuild(db, 'mismatch');
    const progress: RebuildProgress[] = [];
    const heard: SummariesRebuiltEvent[] = [];
    subscribe('summariesRebuilt', (rebuilt) => heard.push(rebuilt));

    const event = await continueRebuild(db, { batchSize: 37, onProgress: (step) => progress.push(step) });

    expect(event).toEqual({ kind: 'summariesRebuilt', at: END_AT, reason: 'mismatch' });
    expect(heard).toEqual([event]);
    const calls = (globalThis as typeof globalThis & { browserMockCalls: BrowserMockCall[] }).browserMockCalls;
    expect(calls).toContainEqual(['runtime.sendMessage', { type: 'event', chain: 1, event }]);
    expect(await dumpDatabase()).toEqual(incremental);
    expect(progress.length).toBeGreaterThan(10);
    expect(progress.every((step, i) => i === 0 || step.done >= (progress[i - 1]?.done ?? 0))).toBe(true);
    expect(progress.at(-1)).toEqual({ phase: 'summaries', done: SCALE.journalEntries, total: SCALE.journalEntries });
    expect(await continueRebuild(db)).toBeNull();
  });

  it('po zmianie granicy na 4:00 daje bazę równą zapisanej od początku z granicą 4:00', async () => {
    const night = library.cases.get('nightCapture')?.snippet;
    expect(night?.day).toBe('2026-12-07');
    await changeDayStartHour(db, 0, 4);

    const event = await continueRebuild(db, { batchSize: 50 });

    expect(event).toMatchObject({ kind: 'summariesRebuilt', reason: 'dayBoundary' });
    expect(await db.get('snippets', night?.id ?? '')).toMatchObject({ day: '2026-12-06' });
    expect(await db.getAllFromIndex('journal', 'snippetId', night?.id)).toMatchObject([{ day: '2026-12-06' }]);
    const recomputed = await dumpDatabase();
    expect((await db.getAll('journal')).every((entry) => entry.day === dayOf(entry.at, 4))).toBe(true);

    connection.close();
    resetIndexedDb();
    const born4 = generateLibrary({ seed: SEED, ...SCALE, endAt: END_AT, dayStartHour: 4 });
    connection = createConnection();
    db = await connection.open();
    await replayFacts(db, born4.facts, 4);

    expect(await dumpDatabase()).toEqual(recomputed);
  });

  it('przerwana między paczkami rusza dalej w nowym połączeniu i kończy z tym samym wynikiem', async () => {
    const incremental = await dumpDatabase();
    await changeDayStartHour(db, 0, 4);
    await continueRebuild(db, { batchSize: 40 });
    const expected = await dumpDatabase();
    await changeDayStartHour(db, 4, 0);
    const controller = new AbortController();

    const stopped = await continueRebuild(db, {
      batchSize: 40,
      signal: controller.signal,
      onProgress: () => {
        controller.abort();
      },
    });

    expect(stopped).toBeNull();
    const paused = await db.get('meta', 'rebuild');
    expect(paused).toMatchObject({ phase: 'snippetDays' });
    expect(paused && 'after' in paused ? paused.after : null).not.toBeNull();
    connection.close();
    connection = createConnection();
    db = await connection.open();
    expect(await continueRebuild(db, { batchSize: 40 })).toMatchObject({ reason: 'dayBoundary' });
    expect(await dumpDatabase()).toEqual(incremental);
    expect(expected).not.toEqual(incremental);
  });

  it('liczy fakty zapisane w trakcie dokładnie raz, przed miejscem przebudowy i za nim', async () => {
    await requestSummariesRebuild(db, 'import');
    const early = sampleSnippet(1, { savedAt: '2024-01-02T10:00:00+01:00' });
    const late = sampleSnippet(2, { savedAt: '2026-12-10T20:00:00+01:00' });
    const writes: Promise<unknown>[] = [];

    await continueRebuild(db, {
      batchSize: 60,
      onProgress: (step) => {
        if (step.done > 300 && writes.length === 0) {
          writes.push(capture(db, toSnippet(early), 0), capture(db, toSnippet(late), 0));
        }
      },
    });
    await Promise.all(writes);

    const journal = await db.getAll('journal');
    expect(journal).toHaveLength(SCALE.journalEntries + 2);
    expect(await storedTallies()).toEqual(countedFromJournal(journal));
    expect(await db.get('meta', 'allTime')).toMatchObject({
      captures: journal.filter((entry) => entry.type === 'capture').length,
    });
  });

  it('zlecona przebudowa podsumowań nie przerywa trwającego przeliczenia dni', async () => {
    await changeDayStartHour(db, 0, 4);
    await requestSummariesRebuild(db, 'import');

    expect(await db.get('meta', 'rebuild')).toMatchObject({ reason: 'dayBoundary', phase: 'snippetDays' });
    await changeDayStartHour(db, 0, 4);
    expect(await db.get('meta', 'rebuild')).toMatchObject({ dayStart: { from: 0, to: 4 } });
  });

  it('nie zleca niczego przy tej samej granicy, a niepoprawną odrzuca jako problem z danymi', async () => {
    await changeDayStartHour(db, 3, 3);

    expect(await db.get('meta', 'rebuild')).toBeUndefined();
    await expect(changeDayStartHour(db, 0, 24)).rejects.toMatchObject({ problem: { errorName: 'RangeError' } });
    expect(await continueRebuild(db)).toBeNull();
  });
});
