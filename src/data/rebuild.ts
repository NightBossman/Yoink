// Przebudowa podsumowań od zera z dziennika i przeliczenie dni po zmianie granicy dnia, w paczkach po kilkaset rekordów.
// Stan leży w `meta` i zmienia się w transakcji każdej paczki, więc przerwana przebudowa rusza od miejsca przerwania,
// a dwie części dodatku nie przerobią tej samej paczki dwa razy. Paczka podsumowań liczy całe dni od nowa w jednej
// transakcji, więc fakty zapisane w trakcie nie gubią się ani nie liczą podwójnie (D-0053).
// Zasady: DN-05, DN-07, DN-11, WD-08.
import { assertDayStartHour, dayOf, now, type DayKey, type Timestamp } from '@/time';
import type { YoinkDatabase } from './connection';
import { deleteMeta, readMeta, writeMeta, type MetaWriter } from './meta';
import type { RebuildPhase, RebuildReason, RebuildState } from './schema';
import { addTally, emptyTally, summarize } from './summaries';
import { inTransaction } from './transaction';

/** Zdarzenie dodatku: podsumowania dzienne policzone od nowa z dziennika (ZDARZENIA). */
export interface SummariesRebuilt {
  readonly kind: 'summariesRebuilt';
  readonly at: Timestamp;
  readonly reason: RebuildReason;
}

/** Postęp przebudowy: rekordy przerobione ze wszystkich zaplanowanych, przez wszystkie etapy. */
export interface RebuildProgress {
  readonly phase: RebuildPhase;
  readonly done: number;
  readonly total: number;
}

/** Ustawienia przebiegu przebudowy. */
export interface RebuildOptions {
  /** Liczba rekordów w paczce; paczka podsumowań zawsze kończy rozpoczęty dzień. */
  readonly batchSize?: number;
  /** Przerwanie między paczkami; stan zostaje w bazie, a kolejne `continueRebuild` rusza dalej. */
  readonly signal?: AbortSignal;
  /** Wołane po każdej paczce, także ostatniej. */
  readonly onProgress?: (progress: RebuildProgress) => void;
}

/** Wynik paczki: postęp i zdarzenie, gdy paczka była ostatnia. */
interface BatchResult {
  progress: RebuildProgress;
  event: SummariesRebuilt | null;
}

const DEFAULT_BATCH_SIZE = 500;

function progressOf(state: RebuildState): RebuildProgress {
  return { phase: state.phase, done: Math.min(state.done, state.total), total: state.total };
}

/** Paczka, która zastała inny etap (inna część dodatku przerobiła go pierwsza): tylko postęp. */
function unchanged(state: RebuildState | undefined): BatchResult | null {
  return state === undefined ? null : { progress: progressOf(state), event: null };
}

/** Klucze za ostatnim przerobionym; `null` to cały magazyn. */
function keysAfter(after: string | null): IDBKeyRange | null {
  return after === null ? null : IDBKeyRange.lowerBound(after, true);
}

/** Dni paczki podsumowań: od dnia za `after` do `last` włącznie, a bez `last` do końca. */
function daysBetween(after: DayKey | null, last: DayKey | null): IDBKeyRange | null {
  if (last === null) return keysAfter(after);
  return after === null ? IDBKeyRange.upperBound(last) : IDBKeyRange.bound(after, last, true, false);
}

/** Nowa granica dnia przebudowy, która przelicza dni. */
function targetHour(state: RebuildState): number {
  if (state.dayStart === null) throw new RangeError('Przeliczenie dni bez nowej granicy dnia');
  return state.dayStart.to;
}

/** Zapisuje stan po paczce przeliczenia dni; paczka niepełna kończy etap i otwiera następny. */
async function advanceDays(
  meta: MetaWriter,
  state: RebuildState,
  keys: readonly string[],
  batchSize: number,
  next: RebuildPhase,
): Promise<BatchResult> {
  const finished = keys.length < batchSize;
  const updated: RebuildState = {
    ...state,
    phase: finished ? next : state.phase,
    after: finished ? null : (keys.at(-1) ?? null),
    done: state.done + keys.length,
  };
  await writeMeta(meta, 'rebuild', updated);
  return { progress: progressOf(updated), event: null };
}

async function recomputeSnippetDays(db: YoinkDatabase, batchSize: number): Promise<BatchResult | null> {
  return inTransaction(db, ['snippets', 'meta'], 'readwrite', async (tx) => {
    const meta = tx.objectStore('meta');
    const state = await readMeta(meta, 'rebuild');
    if (state?.phase !== 'snippetDays') return unchanged(state);
    const hour = targetHour(state);
    const store = tx.objectStore('snippets');
    const records = await store.getAll(keysAfter(state.after), batchSize);
    const moved = records.map((record) => ({ ...record, day: dayOf(record.savedAt, hour) }));
    await Promise.all(moved.filter((record, i) => record.day !== records[i]?.day).map((record) => store.put(record)));
    return advanceDays(
      meta,
      state,
      records.map((record) => record.id),
      batchSize,
      'journalDays',
    );
  });
}

async function recomputeJournalDays(db: YoinkDatabase, batchSize: number): Promise<BatchResult | null> {
  return inTransaction(db, ['journal', 'meta'], 'readwrite', async (tx) => {
    const meta = tx.objectStore('meta');
    const state = await readMeta(meta, 'rebuild');
    if (state?.phase !== 'journalDays') return unchanged(state);
    const hour = targetHour(state);
    const store = tx.objectStore('journal');
    const entries = await store.getAll(keysAfter(state.after), batchSize);
    const moved = entries.map((entry) => ({ ...entry, day: dayOf(entry.at, hour) }));
    await Promise.all(moved.filter((entry, i) => entry.day !== entries[i]?.day).map((entry) => store.put(entry)));
    return advanceDays(
      meta,
      state,
      entries.map((entry) => entry.id),
      batchSize,
      'summaries',
    );
  });
}

/** Paczka podsumowań: całe dni od dnia za `after`, policzone od nowa z dziennika; ostatnia liczy też sumę „Od początku”. */
async function rebuildSummaries(db: YoinkDatabase, batchSize: number): Promise<BatchResult | null> {
  return inTransaction(db, ['journal', 'dailySummaries', 'meta'], 'readwrite', async (tx) => {
    const meta = tx.objectStore('meta');
    const state = await readMeta(meta, 'rebuild');
    if (state?.phase !== 'summaries') return unchanged(state);
    const byDay = tx.objectStore('journal').index('day');
    let entries = await byDay.getAll(keysAfter(state.after), batchSize);
    const last = entries.length === batchSize ? (entries.at(-1)?.day ?? null) : null;
    if (last !== null) {
      // Paczka kończy rozpoczęty dzień, patrz HAK-078.
      const lastDay = await byDay.getAll(IDBKeyRange.only(last));
      entries = [...entries.filter((entry) => entry.day !== last), ...lastDay];
    }
    const store = tx.objectStore('dailySummaries');
    const days = daysBetween(state.after, last);
    await (days === null ? store.clear() : store.delete(days));
    await Promise.all(summarize(entries).map((summary) => store.put(summary)));
    const updated: RebuildState = { ...state, after: last, done: state.done + entries.length };
    if (last !== null) {
      await writeMeta(meta, 'rebuild', updated);
      return { progress: progressOf(updated), event: null };
    }
    const allTime = emptyTally();
    for (const summary of await store.getAll()) addTally(allTime, summary);
    await writeMeta(meta, 'allTime', allTime);
    await deleteMeta(meta, 'rebuild');
    const event: SummariesRebuilt = { kind: 'summariesRebuilt', at: now().at, reason: state.reason };
    return { progress: { phase: 'summaries', done: updated.total, total: updated.total }, event };
  });
}

async function runBatch(db: YoinkDatabase, batchSize: number): Promise<BatchResult | null> {
  const state = await inTransaction(db, ['meta'], 'readonly', (tx) => readMeta(tx.objectStore('meta'), 'rebuild'));
  switch (state?.phase) {
    case undefined:
      return null;
    case 'snippetDays':
      return recomputeSnippetDays(db, batchSize);
    case 'journalDays':
      return recomputeJournalDays(db, batchSize);
    case 'summaries':
      return rebuildSummaries(db, batchSize);
  }
}

/** Zleca przebudowę podsumowań od zera (import kopii, wykryta niezgodność); trwające przeliczenie dni i tak ją zrobi. */
export async function requestSummariesRebuild(
  db: YoinkDatabase,
  reason: Exclude<RebuildReason, 'dayBoundary'>,
): Promise<void> {
  await inTransaction(db, ['journal', 'meta'], 'readwrite', async (tx) => {
    const meta = tx.objectStore('meta');
    const pending = await readMeta(meta, 'rebuild');
    if (pending !== undefined && pending.phase !== 'summaries') return;
    const total = await tx.objectStore('journal').count();
    const dayStart = pending?.dayStart ?? null;
    await writeMeta(meta, 'rebuild', { reason, phase: 'summaries', after: null, dayStart, done: 0, total });
  });
}

/**
 * Zleca zmianę granicy dnia z `from` na `to`: przeliczenie dni wycinków i wpisów dziennika, potem podsumowań (DN-11).
 * Do końca przebudowy liczniki liczą się według granicy sprzed pierwszej niedokończonej zmiany.
 */
export async function changeDayStartHour(db: YoinkDatabase, from: number, to: number): Promise<void> {
  await inTransaction(db, ['snippets', 'journal', 'meta'], 'readwrite', async (tx) => {
    assertDayStartHour(from);
    assertDayStartHour(to);
    const meta = tx.objectStore('meta');
    const pending = await readMeta(meta, 'rebuild');
    if ((pending?.dayStart?.to ?? from) === to) return;
    const [snippets, journal] = await Promise.all([
      tx.objectStore('snippets').count(),
      tx.objectStore('journal').count(),
    ]);
    await writeMeta(meta, 'rebuild', {
      reason: 'dayBoundary',
      phase: 'snippetDays',
      after: null,
      dayStart: { from: pending?.dayStart?.from ?? from, to },
      done: 0,
      total: snippets + 2 * journal,
    });
  });
}

/**
 * Prowadzi zleconą przebudowę paczka po paczce do końca albo do przerwania. Zwraca zdarzenie `summariesRebuilt`, gdy
 * ten przebieg ją skończył, a `null`, gdy nie było czego przebudowywać albo przebieg przerwano.
 */
export async function continueRebuild(
  db: YoinkDatabase,
  options: RebuildOptions = {},
): Promise<SummariesRebuilt | null> {
  // Zero w getAll znaczy „bez limitu”, patrz HAK-077.
  const batchSize = Math.max(1, Math.floor(options.batchSize ?? DEFAULT_BATCH_SIZE));
  while (options.signal?.aborted !== true) {
    const result = await runBatch(db, batchSize);
    if (result === null) return null;
    options.onProgress?.(result.progress);
    if (result.event !== null) return result.event;
  }
  return null;
}
