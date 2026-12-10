// Miesiące i dni tygodnia z przyimkiem, daty, godziny i noc po północy po polsku. Miejscownik z przyimkiem to tablice,
// bo Intl go nie podaje („we wrześniu”, „we wtorek”); dzień z miesiącem w dopełniaczu i godzinę daje Intl osobno.
// Data i godzina są te z zapisu, a nie z obecnej strefy (DN-11). Zasady: PL-06, PL-07, FM-01; HAK-061, HAK-062.
import { type DayKey, dayOf, type MonthKey, monthOf, type Timestamp, wallClockMs } from '../time';

const LOCALE = 'pl-PL';
const MONTH_KEY = /^\d{4}-(\d{2})$/;

/** Miesiące w miejscowniku z przyimkiem, od stycznia: licznik „W {miesiącu}” w okienku (PL-06). */
const IN_MONTH = [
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
] as const;

/** Dni tygodnia z przyimkiem, od poniedziałku, jak w ISO 8601: najaktywniejszy dzień w statystykach (PL-06). */
const ON_WEEKDAY = [
  'w poniedziałek',
  'we wtorek',
  'w środę',
  'w czwartek',
  'w piątek',
  'w sobotę',
  'w niedzielę',
] as const;

/** Co pokazać przy dniu: dzień tygodnia („środa, 2 grudnia”) i rok, gdy różni się od bieżącego. */
export interface DayFormat {
  weekday?: boolean;
  year?: boolean;
}

const dayFormats = new Map<string, Intl.DateTimeFormat>();

function dayFormat({ weekday = false, year = false }: DayFormat): Intl.DateTimeFormat {
  const key = `${String(weekday)}:${String(year)}`;
  let format = dayFormats.get(key);
  if (format === undefined) {
    format = new Intl.DateTimeFormat(LOCALE, {
      timeZone: 'UTC',
      day: 'numeric',
      month: 'long',
      ...(weekday ? { weekday: 'long' } : {}),
      ...(year ? { year: 'numeric' } : {}),
    });
    dayFormats.set(key, format);
  }
  return format;
}

const dayNumberFormat = new Intl.DateTimeFormat(LOCALE, { timeZone: 'UTC', day: 'numeric' });

const clockFormat = new Intl.DateTimeFormat(LOCALE, {
  timeZone: 'UTC',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** Tekst z wielką pierwszą literą, na początek zdania albo etykiety: „We wrześniu”, „Środa, 2 grudnia 2026”. */
export function upperFirst(text: string): string {
  return text.charAt(0).toLocaleUpperCase(LOCALE) + text.slice(1);
}

/** Miesiąc w miejscowniku z przyimkiem: „w grudniu”, „we wrześniu”. */
export function inMonth(month: MonthKey): string {
  const phrase = IN_MONTH[Number(MONTH_KEY.exec(month)?.[1]) - 1];
  if (phrase === undefined) throw new RangeError(`Niepoprawny klucz miesiąca: ${month}`);
  return phrase;
}

/** Dzień tygodnia z przyimkiem, od 1 (poniedziałek) do 7 (niedziela): „we wtorek”. */
export function onWeekday(isoWeekday: number): string {
  const phrase = Number.isInteger(isoWeekday) ? ON_WEEKDAY[isoWeekday - 1] : undefined;
  if (phrase === undefined) throw new RangeError(`Niepoprawny dzień tygodnia: ${String(isoWeekday)}`);
  return phrase;
}

/** Dzień z miesiącem w dopełniaczu z `Intl`: „2 grudnia”, „środa, 2 grudnia”, „środa, 2 grudnia 2026”. */
export function formatDay(day: DayKey, format: DayFormat = {}): string {
  return dayFormat(format).format(wallClockMs(day));
}

/** Godzina z zapisu, dwie cyfry, dwukropek, dwie cyfry: „01:30” (PL-07, FM-01). */
export function formatClock(at: Timestamp): string {
  return clockFormat.format(wallClockMs(at));
}

/** Godzina z zapisu, a przed granicą dnia z nocą, do której należy: „01:30, w nocy z 6 na 7 grudnia” (PL-06). */
export function formatClockWithNight(at: Timestamp, dayStartHour: number): string {
  const night = dayOf(at, dayStartHour);
  const date = dayOf(at, 0);
  if (night === date) return formatClock(at);
  const from = monthOf(night) === monthOf(date) ? dayNumberFormat.format(wallClockMs(night)) : formatDay(night);
  return `${formatClock(at)}, w nocy z ${from} na ${formatDay(date)}`;
}
