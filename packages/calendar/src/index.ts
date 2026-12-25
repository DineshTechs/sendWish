import { addDays, easter, iso, nthWeekday, yearOf } from './civil';
import { chineseDates, DELHI, KERALA, nakshatraDate, sankrantiDate, tithiDates } from './panchang';
import type { DateRule, Occurrence, Place } from './types';
import { findInCalendar } from './unicode';

export * from './types';
export * from './civil';
export * from './ics';
export { DELHI, hinduMonthName } from './panchang';

/** All dates in a Gregorian year on which a rule falls. */
export function computeDates(rule: DateRule, year: number, place: Place = DELHI): Occurrence[] {
  const as = (confidence: Occurrence['confidence'], dates: (string | null)[]) =>
    dates.filter((d): d is string => !!d && yearOf(d) === year).map((date) => ({ date, confidence }));

  switch (rule.type) {
    case 'fixed': {
      if (rule.since && year < rule.since) return [];
      const date = iso(year, rule.month, rule.day);
      // 29 February exists only in leap years.
      return as('EXACT', [Number(date.slice(5, 7)) === rule.month ? date : null]);
    }
    case 'nthWeekday':
      return as('EXACT', [addDays(nthWeekday(year, rule.month, rule.weekday, rule.nth), rule.offset ?? 0)]);
    case 'easter':
      return as('EXACT', [addDays(easter(year), rule.offset)]);
    case 'tithi':
      return as('CALCULATED', tithiDates(year, rule.month, rule.paksha, rule.tithi, rule.at, rule.offset ?? 0, place));
    case 'sankranti':
      return as('CALCULATED', [sankrantiDate(year, rule.sign, rule.offset ?? 0, place)]);
    case 'nakshatra':
      return as('CALCULATED', [nakshatraDate(year, rule.sign, rule.nakshatra, KERALA)]);
    case 'hijri':
      return as('EXPECTED', findInCalendar('islamic-umalqura', year, String(rule.month), rule.day));
    case 'chinese':
      return as('CALCULATED', chineseDates(year, rule.month, rule.day));
    case 'hebrew':
      return as('CALCULATED', findInCalendar('hebrew', year, rule.month, rule.day));
    case 'persian':
      return as('CALCULATED', findInCalendar('persian', year, String(rule.month), rule.day));
  }
}
