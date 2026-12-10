// Testy modułu czasu z przypadkami kalendarza z TE-05: obie noce zmiany czasu, północ, granica dnia 4:00, sylwester,
// 29 lutego, przełom miesiąca i moment zapisany w innej strefie. Całość idzie dwa razy, przy strefie procesu
// Europe/Warsaw i UTC, a zegar testów ma własną strefę, więc wynik nie może zależeć od strefy komputera ani CI.
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { addDays, calendarNow, dayOf, epochMs, monthOf, now, wallClockMs } from '@/time';
import { installFakeClock, restoreSystemClock } from '../support/clock';

const QUARTER_MS = 15 * 60_000;

/** Dzień logiczny z obchodu zegara: od którego momentu trwał i ile kwadransów. */
type WalkedDay = [day: string, startsAt: string, quarters: number];

/** Przesuwa zegar co kwadrans i zapisuje, kiedy zmienia się „dziś”; doba z 23 albo 25 godzin ma 92 albo 100 kwadransów. */
function walkDays(from: string, timeZone: string, dayStartHour: number, quarters: number): WalkedDay[] {
  const clock = installFakeClock(from, timeZone);
  const days: WalkedDay[] = [];
  for (let step = 0; step < quarters; step += 1) {
    const { today } = calendarNow(dayStartHour);
    const last = days.at(-1);
    if (last?.[0] === today) last[2] += 1;
    else days.push([today, now().at, 1]);
    clock.advance(QUARTER_MS);
  }
  return days;
}

describe.each(['Europe/Warsaw', 'UTC'])('moduł czasu przy strefie procesu %s', (processZone) => {
  const previousZone = process.env.TZ;
  beforeAll(() => {
    process.env.TZ = processZone;
  });
  afterAll(() => {
    if (previousZone === undefined) delete process.env.TZ;
    else process.env.TZ = previousZone;
  });
  afterEach(restoreSystemClock);

  describe('bieżący moment', () => {
    it.each([
      ['Europe/Warsaw', '2026-12-07T01:30:00+01:00'],
      ['UTC', '2026-12-07T00:30:00+00:00'],
      ['America/New_York', '2026-12-06T19:30:00-05:00'],
      ['Asia/Kolkata', '2026-12-07T06:00:00+05:30'],
      ['America/St_Johns', '2026-12-06T21:00:00-03:30'],
    ])('w strefie %s to %s', (timeZone, at) => {
      installFakeClock('2026-12-07T00:30:00Z', timeZone);
      expect(now()).toEqual({ at, timeZone });
    });

    it.each([
      ['2026-03-29T00:59:59Z', 'Europe/Warsaw', '2026-03-29T01:59:59+01:00'],
      ['2026-03-29T01:00:00Z', 'Europe/Warsaw', '2026-03-29T03:00:00+02:00'],
      ['2026-10-25T00:30:00Z', 'Europe/Warsaw', '2026-10-25T02:30:00+02:00'],
      ['2026-10-25T01:30:00Z', 'Europe/Warsaw', '2026-10-25T02:30:00+01:00'],
      ['2026-03-29T01:00:00Z', 'UTC', '2026-03-29T01:00:00+00:00'],
      ['2026-10-25T01:30:00Z', 'UTC', '2026-10-25T01:30:00+00:00'],
    ])('w nocy zmiany czasu %s w strefie %s to %s', (instant, timeZone, at) => {
      installFakeClock(instant, timeZone);
      expect(now().at).toBe(at);
    });

    it('ucina ułamek sekundy w dół', () => {
      const clock = installFakeClock('2026-12-07T01:30:00+01:00', 'Europe/Warsaw');
      clock.advance(999);
      expect(now().at).toBe('2026-12-07T01:30:00+01:00');
      clock.advance(1);
      expect(now().at).toBe('2026-12-07T01:30:01+01:00');
    });

    it('znacznik wraca do tej samej chwili przez obie noce zmiany czasu, a powtórzona 2:30 ma dwa zapisy', () => {
      for (const from of ['2026-03-28T12:00:00+01:00', '2026-10-24T12:00:00+02:00']) {
        const clock = installFakeClock(from, 'Europe/Warsaw');
        const seen = new Set<string>();
        for (let step = 0; step < 96; step += 1) {
          const { at } = now();
          expect(epochMs(at)).toBe(epochMs(from) + step * QUARTER_MS);
          seen.add(at);
          clock.advance(QUARTER_MS);
        }
        expect(seen.size).toBe(96);
      }
    });
  });

  describe('dzień z granicą dnia', () => {
    it.each([
      ['2026-12-06T23:59:59+01:00', 0, '2026-12-06'],
      ['2026-12-07T00:00:00+01:00', 0, '2026-12-07'],
      ['2026-12-07T01:30:00+01:00', 4, '2026-12-06'],
      ['2026-12-07T03:59:59+01:00', 4, '2026-12-06'],
      ['2026-12-07T04:00:00+01:00', 4, '2026-12-07'],
      ['2026-03-29T01:59:59+01:00', 0, '2026-03-29'],
      ['2026-03-29T03:00:00+02:00', 0, '2026-03-29'],
      ['2026-03-29T03:30:00+02:00', 4, '2026-03-28'],
      ['2026-03-29T04:00:00+02:00', 4, '2026-03-29'],
      ['2026-10-25T02:30:00+02:00', 0, '2026-10-25'],
      ['2026-10-25T02:30:00+01:00', 0, '2026-10-25'],
      ['2026-10-25T02:30:00+02:00', 4, '2026-10-24'],
      ['2026-10-25T02:30:00+01:00', 4, '2026-10-24'],
      ['2026-10-25T02:30:00+01:00', 3, '2026-10-24'],
      ['2026-10-25T03:00:00+01:00', 3, '2026-10-25'],
      ['2026-12-31T23:59:59+01:00', 0, '2026-12-31'],
      ['2027-01-01T00:00:00+01:00', 0, '2027-01-01'],
      ['2027-01-01T01:30:00+01:00', 4, '2026-12-31'],
      ['2028-02-29T12:00:00+01:00', 0, '2028-02-29'],
      ['2028-03-01T01:30:00+01:00', 4, '2028-02-29'],
      ['2027-03-01T01:30:00+01:00', 4, '2027-02-28'],
      ['2026-12-01T02:00:00+01:00', 4, '2026-11-30'],
      ['2026-12-06T23:30:00-05:00', 0, '2026-12-06'],
      ['2026-12-07T07:30:00+09:00', 0, '2026-12-07'],
      ['2026-12-06T23:30:00+00:00', 0, '2026-12-06'],
      ['2026-12-06T23:30:00Z', 0, '2026-12-06'],
    ])('%s przy granicy %i należy do %s', (at, dayStartHour, day) => {
      expect(dayOf(at, dayStartHour)).toBe(day);
    });

    it.each([
      ['bez przesunięcia strefy', '2026-12-07T01:30:00'],
      ['ze spacją zamiast T', '2026-12-07 01:30:00+01:00'],
      ['bez sekund', '2026-12-07T01:30+01:00'],
      ['z nieistniejącą datą', '2026-02-30T10:00:00+01:00'],
      ['z godziną 24', '2026-12-07T24:00:00+01:00'],
      ['z przesunięciem ponad 18 godzin', '2026-12-07T01:30:00+19:00'],
    ])('odrzuca znacznik %s', (_name, at) => {
      expect(() => dayOf(at, 0)).toThrow(RangeError);
    });

    it.each([-1, 24, 1.5, Number.NaN])('odrzuca granicę dnia %s', (dayStartHour) => {
      expect(() => dayOf('2026-12-07T01:30:00+01:00', dayStartHour)).toThrow(RangeError);
    });
  });

  describe('dni i miesiące kalendarza', () => {
    it.each([
      ['2026-12-31', 1, '2027-01-01'],
      ['2027-01-01', -1, '2026-12-31'],
      ['2028-02-28', 1, '2028-02-29'],
      ['2028-03-01', -1, '2028-02-29'],
      ['2027-03-01', -1, '2027-02-28'],
      ['2026-03-29', 1, '2026-03-30'],
      ['2026-10-25', -1, '2026-10-24'],
      ['2026-01-31', 30, '2026-03-02'],
    ])('%s przesunięty o %i dni to %s', (day, days, expected) => {
      expect(addDays(day, days)).toBe(expected);
    });

    it('podaje miesiąc dnia i odrzuca niepoprawne dni', () => {
      expect(monthOf('2026-12-31')).toBe('2026-12');
      expect(monthOf('2028-02-29')).toBe('2028-02');
      expect(() => monthOf('2027-02-29')).toThrow(RangeError);
      expect(() => addDays('2026-12-7', 1)).toThrow(RangeError);
      expect(() => addDays('2026-12-07', 0.5)).toThrow(RangeError);
    });

    it('zegar ścienny zapisu jako chwila UTC, do formatowania daty i godziny z zapisu', () => {
      expect(wallClockMs('2026-12-07T01:30:00+01:00')).toBe(Date.UTC(2026, 11, 7, 1, 30));
      expect(wallClockMs('2026-12-06T19:30:00-05:00')).toBe(Date.UTC(2026, 11, 6, 19, 30));
      expect(wallClockMs('2026-10-25T02:30:00+01:00')).toBe(Date.UTC(2026, 9, 25, 2, 30));
      expect(wallClockMs('2028-02-29')).toBe(Date.UTC(2028, 1, 29));
      expect(() => wallClockMs('2027-02-29')).toThrow(RangeError);
      expect(() => wallClockMs('2026-12-07T25:00:00+01:00')).toThrow(RangeError);
    });
  });

  describe('dziś, wczoraj i ten miesiąc', () => {
    it.each([
      ['2027-01-01T10:00:00+01:00', 0, '2027-01-01', '2026-12-31', '2027-01'],
      ['2027-01-01T01:30:00+01:00', 4, '2026-12-31', '2026-12-30', '2026-12'],
      ['2028-03-01T09:00:00+01:00', 0, '2028-03-01', '2028-02-29', '2028-03'],
      ['2028-03-01T01:30:00+01:00', 4, '2028-02-29', '2028-02-28', '2028-02'],
      ['2027-03-01T09:00:00+01:00', 0, '2027-03-01', '2027-02-28', '2027-03'],
      ['2026-12-01T02:00:00+01:00', 4, '2026-11-30', '2026-11-29', '2026-11'],
      ['2026-12-01T04:00:00+01:00', 4, '2026-12-01', '2026-11-30', '2026-12'],
      ['2026-03-30T00:30:00+02:00', 0, '2026-03-30', '2026-03-29', '2026-03'],
      ['2026-03-30T04:30:00+02:00', 4, '2026-03-30', '2026-03-29', '2026-03'],
      ['2026-10-26T00:30:00+01:00', 0, '2026-10-26', '2026-10-25', '2026-10'],
    ])('o %s przy granicy %i dziś to %s, wczoraj %s, miesiąc %s', (at, dayStartHour, today, yesterday, month) => {
      installFakeClock(at, 'Europe/Warsaw');
      expect(calendarNow(dayStartHour)).toEqual({ today, yesterday, month });
    });

    it.each([
      ['Europe/Warsaw', 0, '2026-12-07'],
      ['Europe/Warsaw', 4, '2026-12-06'],
      ['UTC', 0, '2026-12-06'],
      ['America/New_York', 0, '2026-12-06'],
    ])('ta sama chwila w strefie %s przy granicy %i to dzień %s', (timeZone, dayStartHour, today) => {
      installFakeClock('2026-12-06T23:30:00Z', timeZone);
      expect(calendarNow(dayStartHour).today).toBe(today);
    });

    it('wycinek z wyjazdu należy do dnia z czasu lokalnego wyjazdu, a po powrocie to wczoraj', () => {
      const clock = installFakeClock('2026-12-06T23:30:00-05:00', 'America/New_York');
      const saved = now();
      expect(saved).toEqual({ at: '2026-12-06T23:30:00-05:00', timeZone: 'America/New_York' });
      clock.setTimeZone('Europe/Warsaw');
      expect(now().at).toBe('2026-12-07T05:30:00+01:00');
      expect(dayOf(saved.at, 0)).toBe(calendarNow(0).yesterday);
    });

    it.each<[string, string, number, WalkedDay[]]>([
      [
        'na czas letni',
        'Europe/Warsaw',
        0,
        [
          ['2026-03-28', '2026-03-28T00:00:00+01:00', 96],
          ['2026-03-29', '2026-03-29T00:00:00+01:00', 92],
          ['2026-03-30', '2026-03-30T00:00:00+02:00', 96],
        ],
      ],
      [
        'na czas letni',
        'Europe/Warsaw',
        2,
        [
          ['2026-03-28', '2026-03-28T02:00:00+01:00', 96],
          ['2026-03-29', '2026-03-29T03:00:00+02:00', 92],
          ['2026-03-30', '2026-03-30T02:00:00+02:00', 96],
        ],
      ],
      [
        'na czas letni',
        'Europe/Warsaw',
        4,
        [
          ['2026-03-28', '2026-03-28T04:00:00+01:00', 92],
          ['2026-03-29', '2026-03-29T04:00:00+02:00', 96],
          ['2026-03-30', '2026-03-30T04:00:00+02:00', 96],
        ],
      ],
      [
        'na czas zimowy',
        'Europe/Warsaw',
        0,
        [
          ['2026-10-24', '2026-10-24T00:00:00+02:00', 96],
          ['2026-10-25', '2026-10-25T00:00:00+02:00', 100],
          ['2026-10-26', '2026-10-26T00:00:00+01:00', 96],
        ],
      ],
      [
        'na czas zimowy',
        'Europe/Warsaw',
        2,
        [
          ['2026-10-24', '2026-10-24T02:00:00+02:00', 96],
          ['2026-10-25', '2026-10-25T02:00:00+02:00', 100],
          ['2026-10-26', '2026-10-26T02:00:00+01:00', 96],
        ],
      ],
      [
        'na czas zimowy',
        'Europe/Warsaw',
        4,
        [
          ['2026-10-24', '2026-10-24T04:00:00+02:00', 100],
          ['2026-10-25', '2026-10-25T04:00:00+01:00', 96],
          ['2026-10-26', '2026-10-26T04:00:00+01:00', 96],
        ],
      ],
      [
        'na czas letni',
        'UTC',
        4,
        [
          ['2026-03-28', '2026-03-28T04:00:00+00:00', 96],
          ['2026-03-29', '2026-03-29T04:00:00+00:00', 96],
          ['2026-03-30', '2026-03-30T04:00:00+00:00', 96],
        ],
      ],
      [
        'na czas zimowy',
        'UTC',
        0,
        [
          ['2026-10-24', '2026-10-24T00:00:00+00:00', 96],
          ['2026-10-25', '2026-10-25T00:00:00+00:00', 96],
          ['2026-10-26', '2026-10-26T00:00:00+00:00', 96],
        ],
      ],
    ])('noc zmiany %s w strefie %s przy granicy %i: dni zaczynają się o granicy', (_night, timeZone, hour, days) => {
      const quarters = days.reduce((sum, [, , count]) => sum + count, 0);
      const [, from] = days[0] ?? ['', '', 0];
      expect(walkDays(from, timeZone, hour, quarters)).toEqual(days);
    });
  });
});
