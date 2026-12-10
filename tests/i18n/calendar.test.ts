// Testy miesięcy i dni tygodnia z przyimkiem („we wrześniu”, „we wtorek”, PL-06) oraz dat i godzin z Intl (PL-07,
// FM-01). Data i godzina pochodzą z zapisu, więc wynik nie może zależeć od strefy procesu: całość idzie przy
// Europe/Warsaw i UTC, także dla znacznika zapisanego w innej strefie (TE-05, DN-11).
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { formatClock, formatClockWithNight, formatDay, inMonth, onWeekday, upperFirst } from '@/i18n/calendar';

const MONTHS = [
  'w styczniu',
  'w lutym',
  'w marcu',
  'w kwietniu',
  'w maju',
  'w czerwcu',
  'w lipcu',
  'w sierpniu',
  'we wrześniu',
  'w październiku',
  'w listopadzie',
  'w grudniu',
];
const WEEKDAYS = ['w poniedziałek', 'we wtorek', 'w środę', 'w czwartek', 'w piątek', 'w sobotę', 'w niedzielę'];

describe.each(['Europe/Warsaw', 'UTC'])('kalendarz po polsku przy strefie procesu %s', (processZone) => {
  const previousZone = process.env.TZ;
  beforeAll(() => {
    process.env.TZ = processZone;
  });
  afterAll(() => {
    if (previousZone === undefined) delete process.env.TZ;
    else process.env.TZ = previousZone;
  });

  it('miesiące w miejscowniku z przyimkiem, „we wrześniu” (HAK-061)', () => {
    const months = MONTHS.map((_, index) => inMonth(`2026-${String(index + 1).padStart(2, '0')}`));
    expect(months).toEqual(MONTHS);
    expect(upperFirst(inMonth('2026-09'))).toBe('We wrześniu');
  });

  it('dni tygodnia z przyimkiem od poniedziałku, „we wtorek”', () => {
    expect([1, 2, 3, 4, 5, 6, 7].map(onWeekday)).toEqual(WEEKDAYS);
  });

  it('odrzuca miesiąc i dzień tygodnia spoza zakresu', () => {
    for (const month of ['2026-00', '2026-13', '2026-9', 'wrzesień']) expect(() => inMonth(month)).toThrow(RangeError);
    for (const weekday of [0, 8, 1.5]) expect(() => onWeekday(weekday)).toThrow(RangeError);
  });

  it('dzień z miesiącem w dopełniaczu, z dniem tygodnia i rokiem na żądanie', () => {
    expect(formatDay('2026-12-02')).toBe('2 grudnia');
    expect(formatDay('2026-12-02', { weekday: true })).toBe('środa, 2 grudnia');
    expect(formatDay('2026-12-02', { year: true })).toBe('2 grudnia 2026');
    expect(upperFirst(formatDay('2026-12-02', { weekday: true, year: true }))).toBe('Środa, 2 grudnia 2026');
    expect(formatDay('2028-02-29', { weekday: true, year: true })).toBe('wtorek, 29 lutego 2028');
    expect(formatDay('2026-12-31', { weekday: true })).toBe('czwartek, 31 grudnia');
    expect(formatDay('2026-01-01', { weekday: true })).toBe('czwartek, 1 stycznia');
    expect(formatDay('2026-09-15', { weekday: true })).toBe('wtorek, 15 września');
  });

  it('godzina z zapisu z zerem wiodącym, także zapisana w innej strefie i w nocach zmiany czasu', () => {
    expect(formatClock('2026-12-07T01:30:00+01:00')).toBe('01:30');
    expect(formatClock('2026-12-06T19:30:00-05:00')).toBe('19:30');
    expect(formatClock('2026-03-29T03:00:00+02:00')).toBe('03:00');
    expect(formatClock('2026-10-25T02:30:00+01:00')).toBe('02:30');
    expect(formatClock('2026-12-31T23:59:59+00:00')).toBe('23:59');
  });

  it.each([
    ['2026-12-07T01:30:00+01:00', 4, '01:30, w nocy z 6 na 7 grudnia'],
    ['2026-12-01T02:00:00+01:00', 4, '02:00, w nocy z 30 listopada na 1 grudnia'],
    ['2027-01-01T03:59:00+01:00', 4, '03:59, w nocy z 31 grudnia na 1 stycznia'],
    ['2026-03-29T03:30:00+02:00', 4, '03:30, w nocy z 28 na 29 marca'],
    ['2026-12-06T01:30:00-05:00', 4, '01:30, w nocy z 5 na 6 grudnia'],
    ['2026-12-07T04:00:00+01:00', 4, '04:00'],
    ['2026-12-07T01:30:00+01:00', 0, '01:30'],
  ])('godzina %s przy granicy dnia %i: „%s”', (at, dayStartHour, expected) => {
    expect(formatClockWithNight(at, dayStartHour)).toBe(expected);
  });
});
