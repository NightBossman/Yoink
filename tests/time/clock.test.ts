// Testy zegara modułu czasu: zegar systemu podaje strefę procesu i bieżącą chwilę, a zegar podstawiony w testach
// zastępuje go do chwili przywrócenia. Strefa procesu zmienia się w trakcie testu, jak u właściciela w podróży.
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { epochMs, now } from '@/time';
import { installFakeClock, restoreSystemClock } from '../support/clock';

describe.each([
  ['Europe/Warsaw', /\+0[12]:00$/],
  ['UTC', /\+00:00$/],
])('zegar przy strefie procesu %s', (processZone, offset) => {
  const previousZone = process.env.TZ;
  beforeAll(() => {
    process.env.TZ = processZone;
  });
  afterAll(() => {
    if (previousZone === undefined) delete process.env.TZ;
    else process.env.TZ = previousZone;
  });
  afterEach(restoreSystemClock);

  it('zegar systemu podaje strefę procesu i bieżącą chwilę z dokładnością do sekundy', () => {
    const before = Date.now();
    const moment = now();
    const after = Date.now();
    expect(moment.timeZone).toBe(processZone);
    expect(moment.at).toMatch(offset);
    expect(epochMs(moment.at)).toBeGreaterThan(before - 1000);
    expect(epochMs(moment.at)).toBeLessThanOrEqual(after);
  });

  it('zegar podstawiony zastępuje zegar systemu, a przywrócenie go oddaje', () => {
    installFakeClock('2026-12-07T01:30:00+01:00', 'America/New_York');
    expect(now()).toEqual({ at: '2026-12-06T19:30:00-05:00', timeZone: 'America/New_York' });
    restoreSystemClock();
    expect(now().timeZone).toBe(processZone);
  });
});
