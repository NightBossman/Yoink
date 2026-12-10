// Testy faktów wycinków: zgarnięcie, usunięcie i przywrócenie zapisują wycinek, wpis dziennika, podsumowanie dnia
// i sumę „Od początku” w jednej transakcji, a błąd w dowolnym miejscu cofa całość; usunięcie niczego nie odejmuje
// od liczników, a fakt w trakcie zmiany granicy dnia dostaje dzień według nowej granicy (DN-04, DN-05, DN-06, DN-11).
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createConnection, type Connection, type YoinkDatabase } from '@/data/connection';
import { changeDayStartHour } from '@/data/rebuild';
import { capture, deleteSnippet, restoreSnippet, toSnippet, type Snippet } from '@/data/snippets';
import { readCounters } from '@/data/summaries';
import { now } from '@/time';
import { installFakeClock, restoreSystemClock, type FakeClock } from '../support/clock';
import { sampleId, sampleSnippet, useFreshIndexedDb } from '../support/database';
import { installIdQueue, queueIds, restoreRandomIds } from '../support/ids';

useFreshIndexedDb();

let connection: Connection;
let db: YoinkDatabase;
let clock: FakeClock;

beforeEach(async () => {
  clock = installFakeClock('2026-12-10T14:05:00+01:00', 'Europe/Warsaw');
  installIdQueue();
  connection = createConnection();
  db = await connection.open();
});

afterEach(() => {
  connection.close();
  restoreRandomIds();
  restoreSystemClock();
});

/** Wycinek numer `n` zgarnięty teraz; identyfikator wycinka `n`, a wpisu `1000 + n`. */
async function captureNow(n: number, overrides: Parameters<typeof sampleSnippet>[1] = {}): Promise<Snippet> {
  queueIds(sampleId(n), sampleId(1000 + n));
  const { at, timeZone } = now();
  return capture(db, toSnippet(sampleSnippet(n, { savedAt: at, timeZone, ...overrides })), 0);
}

describe('capture', () => {
  it('zapisuje wycinek, wpis capture, podsumowanie dnia i sumę „Od początku” razem', async () => {
    const snippet = await captureNow(1, { toExplore: 1 });

    expect(snippet).toMatchObject({ id: sampleId(1), day: '2026-12-10', updatedAt: snippet.savedAt, toExplore: true });
    expect(snippet).not.toHaveProperty('wordForms');
    expect(await db.get('snippets', sampleId(1))).toMatchObject({ day: '2026-12-10', toExplore: 1 });
    expect(await db.getAll('journal')).toEqual([
      {
        id: sampleId(1001),
        type: 'capture',
        at: '2026-12-10T14:05:00+01:00',
        timeZone: 'Europe/Warsaw',
        day: '2026-12-10',
        snippetId: sampleId(1),
        site: 'pl.wikipedia.org',
        siteFamily: 'wikipedia.org',
        kind: 'word',
        lang: 'pl',
        charCount: 7,
      },
    ]);
    const group = { site: 'pl.wikipedia.org', siteFamily: 'wikipedia.org', kind: 'word', lang: 'pl' };
    const tally = { captures: 1, deletes: 0, restores: 0, chars: 7 };
    expect(await db.getAll('dailySummaries')).toEqual([
      { day: '2026-12-10', ...tally, groups: [{ ...group, ...tally }] },
    ]);
    expect(await db.get('meta', 'allTime')).toEqual(tally);
  });

  it('daje zgarnięciu o 1:30 przy granicy 4:00 poprzedni dzień, a wpisowi ten sam', async () => {
    clock.set('2026-12-07T01:30:00+01:00');
    queueIds(sampleId(1), sampleId(1001));

    const snippet = await capture(db, toSnippet(sampleSnippet(1, { savedAt: now().at })), 4);

    expect(snippet.day).toBe('2026-12-06');
    expect(await db.get('journal', sampleId(1001))).toMatchObject({ day: '2026-12-06' });
    expect(await db.getAllKeys('dailySummaries')).toEqual(['2026-12-06']);
  });

  it('po błędzie w środku faktu nie zostawia ani wycinka, ani wpisu, ani zmienionych liczb', async () => {
    await captureNow(1);
    queueIds(sampleId(2), sampleId(1001));

    const failing = capture(db, toSnippet(sampleSnippet(2, { savedAt: now().at })), 0);

    await expect(failing).rejects.toMatchObject({ problem: { kind: 'operationFailed', errorName: 'ConstraintError' } });
    expect(await db.getAllKeys('snippets')).toEqual([sampleId(1)]);
    expect(await db.count('journal')).toBe(1);
    expect(await db.get('dailySummaries', '2026-12-10')).toMatchObject({ captures: 1 });
    expect(await db.get('meta', 'allTime')).toMatchObject({ captures: 1 });
  });

  it('w trakcie zmiany granicy dnia daje fakt nowej granicy, choć wołający podał starą', async () => {
    await changeDayStartHour(db, 0, 4);
    clock.set('2026-12-07T01:30:00+01:00');

    const snippet = await captureNow(1);

    expect(snippet.day).toBe('2026-12-06');
    expect(await db.get('journal', sampleId(1001))).toMatchObject({ day: '2026-12-06' });
  });
});

describe('deleteSnippet', () => {
  it('usuwa wycinek z treścią, dopisuje wpis delete i niczego nie odejmuje od liczników', async () => {
    const first = await captureNow(1);
    await captureNow(2);
    clock.advance(30_000);
    queueIds(sampleId(2001));

    const deleted = await deleteSnippet(db, first.id, 0);

    expect(deleted).toEqual(first);
    expect(await db.getAllKeys('snippets')).toEqual([sampleId(2)]);
    expect(await db.get('journal', sampleId(2001))).toMatchObject({
      type: 'delete',
      at: '2026-12-10T14:05:30+01:00',
      snippetId: first.id,
      charCount: 7,
    });
    expect(await db.get('dailySummaries', '2026-12-10')).toMatchObject({ captures: 2, deletes: 1, chars: 14 });
    expect(await readCounters(db, 0)).toEqual({ today: 2, month: 2, allTime: 2, rebuilding: false });
  });

  it('daje dzień usunięcia według chwili usunięcia, a nie zgarnięcia', async () => {
    const snippet = await captureNow(1);
    clock.set('2026-12-12T09:00:00+01:00');
    queueIds(sampleId(2001));

    await deleteSnippet(db, snippet.id, 0);

    expect(await db.get('dailySummaries', '2026-12-10')).toMatchObject({ captures: 1, deletes: 0 });
    expect(await db.get('dailySummaries', '2026-12-12')).toMatchObject({ captures: 0, deletes: 1, chars: 0 });
  });

  it('dla wycinka, którego już nie ma, zwraca null i nie dopisuje wpisu', async () => {
    expect(await deleteSnippet(db, sampleId(9), 0)).toBeNull();
    expect(await db.count('journal')).toBe(0);
    expect(await db.get('meta', 'allTime')).toBeUndefined();
  });
});

describe('restoreSnippet', () => {
  it('przywraca wycinek z tym samym identyfikatorem i polami i dopisuje wpis restore', async () => {
    const snippet = await captureNow(1, { note: 'Notatka', toExplore: 1 });
    const record = await db.get('snippets', snippet.id);
    clock.advance(10_000);
    queueIds(sampleId(2001));
    const deleted = await deleteSnippet(db, snippet.id, 0);
    clock.advance(3000);
    queueIds(sampleId(3001));

    const restored = await restoreSnippet(db, deleted ?? snippet, 0);

    expect(restored).toEqual(snippet);
    expect(await db.get('snippets', snippet.id)).toEqual(record);
    expect((await db.getAll('journal')).map((entry) => entry.type).sort()).toEqual(['capture', 'delete', 'restore']);
    expect(await db.get('dailySummaries', '2026-12-10')).toMatchObject({ captures: 1, deletes: 1, restores: 1 });
    expect(await db.get('meta', 'allTime')).toMatchObject({ captures: 1, deletes: 1, restores: 1 });
  });

  it('nie przywraca wycinka, który jest w magazynie, i niczego nie dopisuje', async () => {
    const snippet = await captureNow(1);
    queueIds(sampleId(3001));

    await expect(restoreSnippet(db, snippet, 0)).rejects.toMatchObject({ problem: { errorName: 'ConstraintError' } });
    expect(await db.count('journal')).toBe(1);
    expect(await db.get('meta', 'allTime')).toMatchObject({ captures: 1, restores: 0 });
  });
});
