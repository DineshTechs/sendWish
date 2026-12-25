import { addDays, iso } from './civil';
import type { IsoDate } from './types';

const formatters = new Map<string, Intl.DateTimeFormat>();

/** Reads a day in one of the calendars that ship with the Unicode calendar data in Node and browsers. */
export function readCalendar(calendar: string, date: IsoDate) {
  let format = formatters.get(calendar);
  if (!format) {
    format = new Intl.DateTimeFormat(`en-u-ca-${calendar}`, { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' });
    formatters.set(calendar, format);
  }
  const parts = format.formatToParts(new Date(`${date}T00:00:00Z`));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  return { month: get('month'), day: Number(get('day')), year: Number(get('year') || get('relatedYear')) };
}

/** Every Gregorian date in a year that matches a month and day in another calendar. Can be zero, one or two. */
export function findInCalendar(calendar: string, year: number, month: string, day: number): IsoDate[] {
  const found: IsoDate[] = [];
  let date = iso(year, 1, 1);
  while (date.startsWith(String(year))) {
    const here = readCalendar(calendar, date);
    // In a Hebrew leap year Adar comes twice, and its feasts belong to the second one.
    if ((here.month === month || (month === 'Adar' && here.month === 'Adar II')) && here.day === day) {
      found.push(date);
      date = addDays(date, 300);
    } else {
      // Jump close to the target day, but never past it.
      const gap = day - here.day;
      date = addDays(date, gap > 1 ? gap - 1 : gap === 1 ? 1 : Math.max(1, 28 - here.day));
    }
  }
  return found;
}
