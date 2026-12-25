/**
 * Hindu lunisolar dates from first principles.
 * Sun and Moon positions come from astronomy-engine; sidereal longitudes use the Lahiri (Chitrapaksha) ayanamsa,
 * the standard of the Indian national calendar. Months are amanta (new moon to new moon).
 */
import { Body, EclipticGeoMoon, MakeTime, Observer, SearchMoonPhase, SearchRiseSet, SearchSunLongitude, SunPosition } from 'astronomy-engine';
import { addDays, yearOf } from './civil';
import type { IsoDate, Place, TithiMoment } from './types';

/** New Delhi, the reference used by most published all-India calendars. */
export const DELHI: Place = { latitude: 28.6139, longitude: 77.209, utcOffset: 330 };
export const KERALA: Place = { latitude: 8.5241, longitude: 76.9366, utcOffset: 330 };

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const mod = (n: number, m: number) => ((n % m) + m) % m;

export function ayanamsa(at: Date) {
  const t = (at.getTime() - Date.UTC(2000, 0, 1, 12)) / (36525 * DAY);
  return 23.85306 + 1.39697 * t + 0.000309 * t * t;
}
export const siderealSun = (at: Date) => mod(SunPosition(at).elon - ayanamsa(at), 360);
export const siderealMoon = (at: Date) => mod(EclipticGeoMoon(at).lon - ayanamsa(at), 360);

const localMidnight = (date: IsoDate, p: Place) => new Date(Date.parse(`${date}T00:00:00Z`) - p.utcOffset * 60_000);
export const localDate = (at: Date, p: Place): IsoDate => new Date(at.getTime() + p.utcOffset * 60_000).toISOString().slice(0, 10);

const riseSetCache = new Map<string, number>();
function event(body: Body, direction: 1 | -1, date: IsoDate, p: Place): number {
  const key = `${body}${direction}${date}${p.latitude},${p.longitude}`;
  const hit = riseSetCache.get(key);
  if (hit !== undefined) return hit;
  const found = SearchRiseSet(body, new Observer(p.latitude, p.longitude, 0), direction, localMidnight(date, p), 2);
  if (!found) throw new Error(`No rise or set for ${date}`);
  const ms = found.date.getTime();
  if (riseSetCache.size > 20_000) riseSetCache.clear();
  riseSetCache.set(key, ms);
  return ms;
}
export const sunrise = (d: IsoDate, p: Place) => event(Body.Sun, 1, d, p);
export const sunset = (d: IsoDate, p: Place) => event(Body.Sun, -1, d, p);

/** The part of a day in which a tithi must be present for the observance to fall on that day. */
function window(at: TithiMoment, d: IsoDate, p: Place): [number, number] {
  const rise = sunrise(d, p);
  if (at === 'sunrise') return [rise, rise + 60_000];
  const set = sunset(d, p);
  const fifth = (set - rise) / 5;
  if (at === 'midday') return [rise + 2 * fifth, rise + 3 * fifth];
  if (at === 'afternoon') return [rise + 3 * fifth, rise + 4 * fifth];
  const night = sunrise(addDays(d, 1), p) - set;
  if (at === 'midnight') return [set + (night * 7) / 15, set + (night * 8) / 15];
  if (at === 'moonrise') {
    const m = event(Body.Moon, 1, d, p);
    return [m, m + 60_000];
  }
  return [set, set + night / 5];
}

interface LunarMonth {
  start: Date;
  /** 1 = Chaitra */
  number: number;
  /** Intercalary month. Festivals are kept in the regular month of the same name. */
  adhika: boolean;
}

const monthCache = new Map<number, LunarMonth[]>();
/** Lunar months that overlap a Gregorian year. */
export function lunarMonths(year: number): LunarMonth[] {
  const cached = monthCache.get(year);
  if (cached) return cached;
  const moons: Date[] = [];
  let cursor = MakeTime(new Date(Date.UTC(year - 1, 10, 15)));
  while (cursor.date.getTime() < Date.UTC(year + 1, 1, 5)) {
    const next = SearchMoonPhase(0, cursor, 40)!;
    moons.push(next.date);
    cursor = next.AddDays(20);
  }
  const months: LunarMonth[] = [];
  for (let i = 0; i + 1 < moons.length; i++) {
    const sign = Math.floor(siderealSun(moons[i]!) / 30);
    const nextSign = Math.floor(siderealSun(moons[i + 1]!) / 30);
    months.push({ start: moons[i]!, number: ((sign + 1) % 12) + 1, adhika: sign === nextSign });
  }
  monthCache.set(year, months);
  return months;
}

/** Start and end of tithi 0-29 counted from the new moon. */
function tithiSpan(month: LunarMonth, index: number): [number, number] {
  const from = MakeTime(month.start);
  const start = index === 0 ? month.start : SearchMoonPhase(index * 12, from.AddDays(index * 0.8), 10)!.date;
  const end = SearchMoonPhase(((index + 1) * 12) % 360, from.AddDays((index + 1) * 0.8), 10)!.date;
  return [start.getTime(), end.getTime()];
}

function pickDay([start, end]: [number, number], at: TithiMoment, p: Place): IsoDate {
  const first = localDate(new Date(start), p);
  // A short tithi can miss the moment on both days; the day that holds it at sunrise is then used.
  const rise = sunrise(first, p);
  let best = start <= rise ? first : end > sunrise(addDays(first, 1), p) ? addDays(first, 1) : first;
  let bestOverlap = 0;
  for (const d of [addDays(first, -1), first, addDays(first, 1)]) {
    const [a, b] = window(at, d, p);
    const overlap = Math.min(b, end) - Math.max(a, start);
    if (overlap > bestOverlap + 1000) {
      best = d;
      bestOverlap = overlap;
    }
  }
  return best;
}

export function tithiDates(year: number, month: number, paksha: 'shukla' | 'krishna', tithi: number, at: TithiMoment, offset: number, p: Place): IsoDate[] {
  const index = (paksha === 'shukla' ? 0 : 15) + tithi - 1;
  const dates: IsoDate[] = [];
  for (const m of lunarMonths(year)) {
    if (m.number !== month || m.adhika) continue;
    const span = tithiSpan(m, index);
    let day = pickDay(span, at === 'holika' ? 'dusk' : at, p);
    if (at === 'holika') {
      // Bhadra fills the dusk of the first day. When the full moon lasts past 3.5 of the 4 daytime quarters
      // of the next day, and the following tithi is longer, the bonfire moves to that next day.
      const next = addDays(day, 1);
      const rise = sunrise(next, p);
      const following = tithiSpan(m, index + 1);
      if (span[1] >= rise + ((sunset(next, p) - rise) * 3.5) / 4 && following[1] - following[0] > span[1] - span[0]) day = next;
    }
    day = addDays(day, offset);
    if (yearOf(day) === year) dates.push(day);
  }
  return dates;
}

/** The moment the Sun enters a sidereal sign in a Gregorian year. */
export function sankrantiMoment(year: number, sign: number): Date {
  // Mesha falls in mid April; later signs follow about a month apart.
  const guess = new Date(Date.UTC(year, (3 + sign) % 12, 5));
  const target = mod(sign * 30 + ayanamsa(guess), 360);
  return SearchSunLongitude(target, guess, 40)!.date;
}

export function sankrantiDate(year: number, sign: number, offset: number, p: Place): IsoDate {
  const at = sankrantiMoment(year, sign);
  const day = localDate(at, p);
  // After sunset the observance moves to the next day.
  return addDays(day, (at.getTime() > sunset(day, p) ? 1 : 0) + offset);
}

/** Day with the given nakshatra (0-26) at sunrise while the Sun is in the given sign; the last one if it occurs twice. */
export function nakshatraDate(year: number, sign: number, nakshatra: number, p: Place): IsoDate | null {
  const start = localDate(sankrantiMoment(year, sign), p);
  const end = localDate(sankrantiMoment(year, (sign + 1) % 12), p);
  // Rarely the nakshatra begins and ends between two sunrises; then check later in the day.
  for (const hours of [0, 6, 12]) {
    let found: IsoDate | null = null;
    for (let d = start; d < end; d = addDays(d, 1)) {
      if (Math.floor(siderealMoon(new Date(sunrise(d, p) + hours * HOUR)) / (360 / 27)) === nakshatra) found = d;
    }
    if (found) return found;
  }
  return null;
}

const CHAITRA_NAMES = ['Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada', 'Ashwin', 'Kartika', 'Margashirsha', 'Pausha', 'Magha', 'Phalguna'];
export const hinduMonthName = (n: number) => CHAITRA_NAMES[n - 1] ?? '';

const beijing = (at: Date) => new Date(at.getTime() + 8 * HOUR).toISOString().slice(0, 10);

/**
 * Chinese lunisolar date: months start on the day of the new moon in Beijing time and take their number from the
 * principal solar term they contain. The Unicode data is a day off in some years (2027 for example), so this is computed.
 */
export function chineseDates(year: number, month: number, day: number): IsoDate[] {
  const dates: IsoDate[] = [];
  let cursor = MakeTime(new Date(Date.UTC(year - 1, 10, 20)));
  let start = SearchMoonPhase(0, cursor, 40)!;
  while (start.date.getTime() < Date.UTC(year + 1, 0, 1)) {
    cursor = start.AddDays(20);
    const next = SearchMoonPhase(0, cursor, 40)!;
    const from = beijing(start.date);
    const term = (d: IsoDate) => Math.floor(SunPosition(new Date(Date.parse(d) - 8 * HOUR)).elon / 30);
    const last = term(beijing(next.date));
    if (term(from) !== last && ((last + 1) % 12) + 1 === month) {
      const date = addDays(from, day - 1);
      if (yearOf(date) === year) dates.push(date);
    }
    start = next;
  }
  return dates;
}
