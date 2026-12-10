// Jedyne źródło czasu w Yoinku: bieżący moment ze strefą, znaczniki ISO 8601 z przesunięciem strefy i dzień liczony
// z granicą „Dzień zaczyna się o…”. Dzień bierze się z czasu lokalnego zapisanego w znaczniku, a nie z obecnej strefy,
// więc wyjazd właściciela i obie noce zmiany czasu nie potrzebują wyjątków, a dni nie liczy się z milisekund (HAK-063).
// Zasady: DN-11, TE-05, FM-01.
import { currentClock } from './clock';

/** Znacznik ISO 8601 z sekundami i przesunięciem strefy, np. `2026-12-07T01:30:00+01:00` (FM-01). */
export type Timestamp = string;

/** Dzień w postaci `RRRR-MM-DD`; kolejność napisów jest kolejnością dni. */
export type DayKey = string;

/** Miesiąc w postaci `RRRR-MM`. */
export type MonthKey = string;

/** Moment ze strefą, w której go zapisano: `savedAt` wycinka albo `at` wpisu dziennika razem z `timeZone` (DN-11). */
export interface Moment {
  at: Timestamp;
  timeZone: string;
}

/** Dziś, wczoraj i bieżący miesiąc według granicy dnia, do liczników okienka i nagłówków widoku Dni. */
export interface CalendarNow {
  today: DayKey;
  yesterday: DayKey;
  month: MonthKey;
}

/** Data i godzina na zegarze ściennym, bez strefy. */
interface WallClock {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

const MS_PER_SECOND = 1000;
const MS_PER_MINUTE = 60_000;
const MAX_OFFSET_MINUTES = 18 * 60;
const TIMESTAMP = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:Z|([+-])(\d{2}):(\d{2}))$/;
const DAY_KEY = /^(\d{4})-(\d{2})-(\d{2})$/;

const wallClockFormats = new Map<string, Intl.DateTimeFormat>();

function wallClockFormat(timeZone: string): Intl.DateTimeFormat {
  let format = wallClockFormats.get(timeZone);
  if (format === undefined) {
    format = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    });
    wallClockFormats.set(timeZone, format);
  }
  return format;
}

function pad(value: number, width = 2): string {
  return String(value).padStart(width, '0');
}

function formatDayKey(year: number, month: number, day: number): DayKey {
  return `${pad(year, 4)}-${pad(month)}-${pad(day)}`;
}

/** Data na zegarze UTC; `setUTCFullYear` nie zamienia lat 0–99 na 1900–1999, w przeciwieństwie do `Date.UTC`. */
function utcDate(year: number, month: number, day: number): Date {
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  return date;
}

function isRealDate(year: number, month: number, day: number): boolean {
  const date = utcDate(year, month, day);
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

/** Odczytuje zegar ścienny strefy `timeZone` w danej chwili; przesunięcie strefy wynika z różnicy z UTC. */
function wallClockAt(epochMs: number, timeZone: string): WallClock {
  const parts = wallClockFormat(timeZone).formatToParts(epochMs);
  const field = (type: Intl.DateTimeFormatPartTypes): number => Number(parts.find((part) => part.type === type)?.value);
  return {
    year: field('year'),
    month: field('month'),
    day: field('day'),
    hour: field('hour'),
    minute: field('minute'),
    second: field('second'),
  };
}

function wallClockEpochMs(wall: WallClock): number {
  const date = utcDate(wall.year, wall.month, wall.day);
  date.setUTCHours(wall.hour, wall.minute, wall.second, 0);
  return date.getTime();
}

function formatTimestamp(epochMs: number, timeZone: string): Timestamp {
  const whole = Math.floor(epochMs / MS_PER_SECOND) * MS_PER_SECOND;
  const wall = wallClockAt(whole, timeZone);
  const offset = Math.round((wallClockEpochMs(wall) - whole) / MS_PER_MINUTE);
  const sign = offset < 0 ? '-' : '+';
  const zone = `${sign}${pad(Math.floor(Math.abs(offset) / 60))}:${pad(Math.abs(offset) % 60)}`;
  const time = `${pad(wall.hour)}:${pad(wall.minute)}:${pad(wall.second)}`;
  return `${formatDayKey(wall.year, wall.month, wall.day)}T${time}${zone}`;
}

/** Rozbiera znacznik na zegar ścienny i przesunięcie w minutach; zapis inny niż w FM-01 to błąd danych. */
function parseTimestamp(at: Timestamp): { wall: WallClock; offsetMinutes: number } {
  const match = TIMESTAMP.exec(at);
  const field = (index: number): number => Number(match?.[index] ?? 0);
  const wall = { year: field(1), month: field(2), day: field(3), hour: field(4), minute: field(5), second: field(6) };
  const offsetMinutes = (match?.[7] === '-' ? -1 : 1) * (field(8) * 60 + field(9));
  const valid =
    match !== null &&
    isRealDate(wall.year, wall.month, wall.day) &&
    wall.hour < 24 &&
    wall.minute < 60 &&
    wall.second < 60 &&
    field(9) < 60 &&
    Math.abs(offsetMinutes) <= MAX_OFFSET_MINUTES;
  if (!valid) throw new RangeError(`Niepoprawny znacznik czasu: ${at}`);
  return { wall, offsetMinutes };
}

function parseDayKey(day: DayKey): { year: number; month: number; date: number } {
  const match = DAY_KEY.exec(day);
  const field = (index: number): number => Number(match?.[index] ?? 0);
  const parsed = { year: field(1), month: field(2), date: field(3) };
  if (match === null || !isRealDate(parsed.year, parsed.month, parsed.date)) {
    throw new RangeError(`Niepoprawny klucz dnia: ${day}`);
  }
  return parsed;
}

/** Sprawdza granicę dnia: pełna godzina od 0 do 23, inaczej `RangeError`. */
export function assertDayStartHour(hour: number): void {
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) {
    throw new RangeError(`Granica dnia poza zakresem 0-23: ${String(hour)}`);
  }
}

/** Bieżący moment w strefie zegara: tak zapisuje się `savedAt` wycinka i `at` wpisu dziennika (DN-11). */
export function now(): Moment {
  const clock = currentClock();
  const timeZone = clock.timeZone();
  return { at: formatTimestamp(clock.now(), timeZone), timeZone };
}

/** Chwila znacznika w milisekundach od 1970 roku, do odstępów czasu, a nie do liczenia dni (HAK-063). */
export function epochMs(at: Timestamp): number {
  const { wall, offsetMinutes } = parseTimestamp(at);
  return wallClockEpochMs(wall) - offsetMinutes * MS_PER_MINUTE;
}

/** Data i godzina znacznika albo dnia (`DayKey`) jako chwila UTC, dla `Intl` ze strefą `UTC`: czas z zapisu (DN-11). */
export function wallClockMs(value: Timestamp): number {
  if (DAY_KEY.test(value)) {
    const { year, month, date } = parseDayKey(value);
    return utcDate(year, month, date).getTime();
  }
  return wallClockEpochMs(parseTimestamp(value).wall);
}

/** Dzień przesunięty o `days` dni kalendarza; długość doby przy zmianie czasu nie ma tu znaczenia. */
export function addDays(day: DayKey, days: number): DayKey {
  const { year, month, date } = parseDayKey(day);
  if (!Number.isInteger(days)) throw new RangeError(`Niepoprawna liczba dni: ${String(days)}`);
  const shifted = utcDate(year, month, date + days);
  return formatDayKey(shifted.getUTCFullYear(), shifted.getUTCMonth() + 1, shifted.getUTCDate());
}

/** Miesiąc, do którego należy dzień. */
export function monthOf(day: DayKey): MonthKey {
  const { year, month } = parseDayKey(day);
  return `${pad(year, 4)}-${pad(month)}`;
}

/** Dzień momentu: data z jego czasu lokalnego, a przed godziną `dayStartHour` dzień poprzedni (1:30 przy 4:00). */
export function dayOf(at: Timestamp, dayStartHour: number): DayKey {
  assertDayStartHour(dayStartHour);
  const { wall } = parseTimestamp(at);
  const date = formatDayKey(wall.year, wall.month, wall.day);
  return wall.hour < dayStartHour ? addDays(date, -1) : date;
}

/** Dziś, wczoraj i bieżący miesiąc w strefie zegara; miesiąc idzie za dniem, więc 1 grudnia o 2:00 przy 4:00 to listopad. */
export function calendarNow(dayStartHour: number): CalendarNow {
  const today = dayOf(now().at, dayStartHour);
  return { today, yesterday: addDays(today, -1), month: monthOf(today) };
}
