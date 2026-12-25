import type { IsoDate } from './types';

const DAY = 86_400_000;

export const iso = (y: number, m: number, d: number): IsoDate => new Date(Date.UTC(y, m - 1, d)).toISOString().slice(0, 10);
export const toUtc = (date: IsoDate) => new Date(`${date}T00:00:00Z`);
export const addDays = (date: IsoDate, days: number): IsoDate => new Date(toUtc(date).getTime() + days * DAY).toISOString().slice(0, 10);
export const daysBetween = (from: IsoDate, to: IsoDate) => Math.round((toUtc(to).getTime() - toUtc(from).getTime()) / DAY);
export const yearOf = (date: IsoDate) => Number(date.slice(0, 4));
export const weekdayOf = (date: IsoDate) => toUtc(date).getUTCDay();

export function isTimeZone(tz: string) {
  try {
    new Intl.DateTimeFormat('en', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

/** The calendar date right now in an IANA time zone. */
export function todayIn(timeZone: string, now: Date = new Date()): IsoDate {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)!.value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}

/** Monday-based week containing the date. */
export function weekRange(date: IsoDate): [IsoDate, IsoDate] {
  const start = addDays(date, -((weekdayOf(date) + 6) % 7));
  return [start, addDays(start, 6)];
}

export function monthRange(year: number, month: number): [IsoDate, IsoDate] {
  return [iso(year, month, 1), addDays(iso(year, month + 1, 1), -1)];
}

/** Anonymous Gregorian algorithm (Meeus/Jones/Butcher). */
export function easter(year: number): IsoDate {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return iso(year, Math.floor(n / 31), (n % 31) + 1);
}

export function nthWeekday(year: number, month: number, weekday: number, nth: number): IsoDate {
  if (nth < 0) {
    const last = monthRange(year, month)[1];
    return addDays(last, -((weekdayOf(last) - weekday + 7) % 7) + (nth + 1) * 7);
  }
  const first = iso(year, month, 1);
  return addDays(first, ((weekday - weekdayOf(first) + 7) % 7) + (nth - 1) * 7);
}
