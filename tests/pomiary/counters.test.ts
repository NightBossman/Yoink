// Pomiar odczytu trzech liczników przy skali testowej (WD-09, D-0062): zbudowany dodatek w Firefoksie Beta, baza dodatku
// wypełniona generatorem przez paczkę pomiarową w karcie ustawień, a wynik na ekran i do .cache/pomiary/liczniki.json.
// Tylko lokalnie i na nieobciążonym komputerze: npm run measure (ogranicznik z --measure, SR-13), nigdy w CI.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { build, type Rolldown } from 'vite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import manifest from '@/manifest.json' with { type: 'json' };
import { FirefoxSession, waitUntil } from '../support/firefox';
import { TEST_SCALE } from '../support/generator';
import type { CounterTimes, FillResult } from './browserLoad';

const ROOT = resolve(import.meta.dirname, '..', '..');
const RESULT_DIR = join(ROOT, '.cache', 'pomiary');
const RUNS = 50;
const LONG_LIMIT_MS = 600_000;

/** Paczka pomiarowa jako jeden skrypt, zbudowana z tym samym aliasem `@` co dodatek, w trybie produkcyjnym. */
async function bundleCode(): Promise<string> {
  const output = (await build({
    configFile: false,
    logLevel: 'warn',
    resolve: { alias: { '@': join(ROOT, 'src') } },
    build: {
      write: false,
      target: 'firefox140',
      lib: { entry: join(import.meta.dirname, 'browserLoad.ts'), formats: ['iife'], name: 'yoinkMeasure' },
    },
  })) as Rolldown.RolldownOutput[];
  const chunk = output[0]?.output[0];
  if (chunk?.type !== 'chunk') throw new Error('Paczka pomiarowa nie powstała.');
  return chunk.code;
}

/** Mediana, 95. percentyl i najgorszy przebieg, w milisekundach z dokładnością do setnych. */
function stats(times: readonly number[]): { median: number; p95: number; max: number } {
  const sorted = [...times].sort((a, b) => a - b);
  const at = (q: number): number => sorted[Math.min(sorted.length - 1, Math.ceil(q * sorted.length) - 1)] ?? NaN;
  const round = (ms: number): number => Math.round(ms * 100) / 100;
  return { median: round(at(0.5)), p95: round(at(0.95)), max: round(sorted.at(-1) ?? NaN) };
}

/** Wywołuje funkcję paczki w tle strony i czeka na jej wynik, bo jedno polecenie BiDi ma limit 30 s. */
async function runLong<T>(firefox: FirefoxSession, tab: string, call: string): Promise<T> {
  await firefox.page(
    `globalThis.yoinkResult = undefined;
    globalThis.yoinkMeasure.${call}.then((value) => { globalThis.yoinkResult = { value }; },
      (error) => { globalThis.yoinkResult = { error: String(error) }; });`,
    tab,
  );
  await waitUntil(
    async () => firefox.page<boolean>('return globalThis.yoinkResult !== undefined;', tab),
    call,
    LONG_LIMIT_MS,
  );
  const outcome = await firefox.page<{ value?: T; error?: string }>('return globalThis.yoinkResult;', tab);
  if (outcome.error !== undefined) throw new Error(outcome.error);
  return outcome.value as T;
}

describe('pomiar odczytu liczników przy skali testowej', () => {
  let firefox: FirefoxSession;
  let tab: string;

  beforeAll(async () => {
    const code = await bundleCode();
    firefox = await FirefoxSession.launch();
    tab = await firefox.openTab(firefox.addonUrl(manifest.options_ui.page));
    await firefox.page(code, tab);
    await waitUntil(async () => firefox.page<boolean>('return "yoinkMeasure" in globalThis;', tab), 'paczka');
  });

  afterAll(async () => {
    await firefox.close();
  });

  it('trzy liczniki z podsumowań przy 50 000 wycinków i 250 000 wpisów', async () => {
    const filled = await runLong<FillResult>(firefox, tab, 'fill()');
    expect(filled.snippets).toBe(TEST_SCALE.snippets);
    expect(filled.journal).toBe(TEST_SCALE.journalEntries);
    // Odczyty trwają sekundy, więc idą jednym poleceniem: sprawdzanie wyniku w tle zaburzałoby czasy.
    const times = await firefox.page<CounterTimes>(
      `return globalThis.yoinkMeasure.measureCounters(${String(RUNS)});`,
      tab,
    );
    expect(times.counters.allTime).toBeGreaterThan(0);

    const result = {
      runs: RUNS,
      counters: times.counters,
      warm: stats(times.warm),
      fresh: stats(times.fresh),
      fill: filled,
    };
    mkdirSync(RESULT_DIR, { recursive: true });
    writeFileSync(join(RESULT_DIR, 'liczniki.json'), `${JSON.stringify(result, null, 2)}\n`);
    console.log(JSON.stringify(result, null, 2));
    expect(await firefox.addonErrors()).toEqual([]);
  });
});
