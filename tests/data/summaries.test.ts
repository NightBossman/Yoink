// Testy podsumowań i liczników: grupy w stałej kolejności niezależnie od kolejności wpisów, trzy liczniki z podsumowań
// z granicą dnia i przełomem miesiąca, bez dotykania dziennika (podgląd zapytań), i stan sprzed zmiany granicy
// w trakcie przebudowy (DN-05, DN-11, WD-08).
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createConnection, type Connection, type YoinkDatabase } from '@/data/connection';
import { changeDayStartHour } from '@/data/rebuild';
import type { JournalEntryRecord } from '@/data/schema';
import { capture, toSnippet } from '@/data/snippets';
import { readCounters, summarize } from '@/data/summaries';
import { installFakeClock, restoreSystemClock, type FakeClock } from '../support/clock';
import { sampleJournalEntry, sampleSnippet, useFreshIndexedDb, watchQueries } from '../support/database';

useFreshIndexedDb();

/** Wpis numer `n` o fakcie `type` z podanej strony, rodzaju i języka. */
function entry(n: number, overrides: Partial<JournalEntryRecord>): JournalEntryRecord {
  return { ...sampleJournalEntry(n, sampleSnippet(n)), ...overrides };
}

describe('summarize', () => {
  it('liczy dni i grupy, a kolejność grup nie zależy od kolejności wpisów', () => {
    const entries = [
      entry(1, { site: 'sjp.pwn.pl', siteFamily: 'pwn.pl', lang: 'pl' }),
      entry(2, { site: 'example.org', siteFamily: 'example.org', lang: null, kind: 'fragment', charCount: 40 }),
      entry(3, { type: 'delete', site: 'sjp.pwn.pl', siteFamily: 'pwn.pl', lang: 'pl' }),
      entry(4, { site: 'example.org', siteFamily: 'example.org', lang: 'en', day: '2026-12-01' }),
      entry(5, { type: 'restore', site: 'sjp.pwn.pl', siteFamily: 'pwn.pl', lang: 'pl' }),
    ];

    const summaries = summarize(entries);

    expect(summarize(entries.toReversed())).toEqual(summaries);
    expect(summaries.map((summary) => summary.day)).toEqual(['2026-12-01', '2026-12-02']);
    expect(summaries[1]).toMatchObject({ captures: 2, deletes: 1, restores: 1, chars: 47 });
    expect(summaries[1]?.groups).toEqual([
      {
        site: 'example.org',
        siteFamily: 'example.org',
        kind: 'fragment',
        lang: null,
        captures: 1,
        deletes: 0,
        restores: 0,
        chars: 40,
      },
      {
        site: 'sjp.pwn.pl',
        siteFamily: 'pwn.pl',
        kind: 'word',
        lang: 'pl',
        captures: 1,
        deletes: 1,
        restores: 1,
        chars: 7,
      },
    ]);
  });
});

describe('readCounters', () => {
  let connection: Connection;
  let db: YoinkDatabase;
  let clock: FakeClock;

  beforeEach(async () => {
    clock = installFakeClock('2026-12-10T14:05:00+01:00', 'Europe/Warsaw');
    connection = createConnection();
    db = await connection.open();
  });

  afterEach(() => {
    connection.close();
    restoreSystemClock();
  });

  /** Zgarnięcie wycinka numer `n` w chwili `at`, z granicą dnia `hour`. */
  async function captureAt(n: number, at: string, hour = 0): Promise<void> {
    await capture(db, toSnippet(sampleSnippet(n, { savedAt: at })), hour);
  }

  it('daje zera dla pustej bazy', async () => {
    expect(await readCounters(db, 0)).toEqual({ today: 0, month: 0, allTime: 0, rebuilding: false });
  });

  it('liczy dziś, bieżący miesiąc i wszystko od początku', async () => {
    await captureAt(1, '2026-12-10T08:00:00+01:00');
    await captureAt(2, '2026-12-10T13:59:00+01:00');
    await captureAt(3, '2026-12-01T00:00:00+01:00');
    await captureAt(4, '2026-11-30T23:59:59+01:00');
    await captureAt(5, '2025-12-10T12:00:00+01:00');

    expect(await readCounters(db, 0)).toEqual({ today: 2, month: 3, allTime: 5, rebuilding: false });
  });

  it('liczy według granicy dnia: 1 grudnia o 2:00 przy granicy 4:00 to jeszcze listopad', async () => {
    clock.set('2026-12-01T02:00:00+01:00');
    await captureAt(1, '2026-12-01T01:00:00+01:00', 4);
    await captureAt(2, '2026-11-15T12:00:00+01:00', 4);

    expect(await readCounters(db, 4)).toEqual({ today: 1, month: 2, allTime: 2, rebuilding: false });
    expect(await readCounters(db, 0)).toMatchObject({ today: 0, month: 0 });
  });

  it('nie dotyka dziennika: czyta tylko podsumowania i sumę „Od początku”', async () => {
    await captureAt(1, '2026-12-10T08:00:00+01:00');

    const log = await watchQueries(() => readCounters(db, 0));

    expect(log.transactions).toEqual([['dailySummaries', 'meta']]);
    expect(log.requests.toSorted()).toEqual(['dailySummaries', 'dailySummaries', 'meta', 'meta']);
  });

  it('w trakcie przebudowy po zmianie granicy liczy według granicy sprzed zmiany', async () => {
    clock.set('2026-12-10T02:00:00+01:00');
    await captureAt(1, '2026-12-10T01:00:00+01:00');
    await changeDayStartHour(db, 0, 4);

    expect(await readCounters(db, 4)).toEqual({ today: 1, month: 1, allTime: 1, rebuilding: true });
  });
});
