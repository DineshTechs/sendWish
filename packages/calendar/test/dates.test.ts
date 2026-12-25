import { describe, expect, it } from 'vitest';
import { computeDates, type DateRule } from '../src/index';

const t = (month: number, paksha: 'shukla' | 'krishna', tithi: number, at: any, offset = 0): DateRule => ({ type: 'tithi', month, paksha, tithi, at, offset });

/** Published dates for New Delhi, read from drikpanchang.com calendars for 2025, 2026 and 2027. */
const published: [string, DateRule, string, string, string][] = [
  ['Makar Sankranti', { type: 'sankranti', sign: 9 }, '01-14', '01-14', '01-15'],
  ['Vasant Panchami', t(11, 'shukla', 5, 'sunrise'), '02-02', '01-23', '02-11'],
  ['Maha Shivaratri', t(11, 'krishna', 14, 'midnight'), '02-26', '02-15', '03-06'],
  ['Holika Dahan', t(12, 'shukla', 15, 'holika'), '03-13', '03-03', '03-21'],
  ['Holi', t(12, 'shukla', 15, 'holika', 1), '03-14', '03-04', '03-22'],
  ['Gudi Padwa', t(1, 'shukla', 1, 'sunrise'), '03-30', '03-19', '04-07'],
  ['Rama Navami', t(1, 'shukla', 9, 'midday'), '04-06', '03-26', '04-15'],
  ['Mahavir Jayanti', t(1, 'shukla', 13, 'sunrise'), '04-10', '03-31', '04-19'],
  ['Hanuman Jayanti', t(1, 'shukla', 15, 'sunrise'), '04-12', '04-02', '04-20'],
  ['Baisakhi', { type: 'sankranti', sign: 0 }, '04-14', '04-14', '04-14'],
  ['Buddha Purnima', t(2, 'shukla', 15, 'sunrise'), '05-12', '05-01', '05-20'],
  ['Rath Yatra', t(4, 'shukla', 2, 'sunrise'), '06-27', '07-16', '07-05'],
  ['Guru Purnima', t(4, 'shukla', 15, 'sunrise'), '07-10', '07-29', '07-18'],
  ['Hariyali Teej', t(5, 'shukla', 3, 'sunrise'), '07-27', '08-15', '08-04'],
  ['Nag Panchami', t(5, 'shukla', 5, 'sunrise'), '07-29', '08-17', '08-06'],
  ['Raksha Bandhan', t(5, 'shukla', 15, 'sunrise'), '08-09', '08-28', '08-17'],
  // Udaya tithi, as in the central government holiday list. Smarta households may keep the previous night.
  ['Janmashtami', t(5, 'krishna', 8, 'sunrise'), '08-16', '09-04', '08-25'],
  ['Ganesh Chaturthi', t(6, 'shukla', 4, 'midday'), '08-27', '09-14', '09-04'],
  ['Onam', { type: 'nakshatra', sign: 4, nakshatra: 21 }, '09-05', '08-26', '09-12'],
  ['Navratri', t(7, 'shukla', 1, 'sunrise'), '09-22', '10-11', '09-30'],
  ['Durga Ashtami', t(7, 'shukla', 8, 'sunrise'), '09-30', '10-19', '10-07'],
  ['Dussehra', t(7, 'shukla', 10, 'afternoon'), '10-02', '10-20', '10-09'],
  ['Karwa Chauth', t(7, 'krishna', 4, 'moonrise'), '10-10', '10-29', '10-18'],
  ['Diwali', t(7, 'krishna', 15, 'dusk'), '10-20', '11-08', '10-29'],
  ['Bhai Dooj', t(8, 'shukla', 2, 'afternoon'), '10-23', '11-11', '10-31'],
  ['Chhath Puja', t(8, 'shukla', 6, 'dusk'), '10-27', '11-15', '11-04'],
  ['Guru Nanak Jayanti', t(8, 'shukla', 15, 'sunrise'), '11-05', '11-24', '11-14'],
];

describe('Hindu dates match published calendars', () => {
  it.each(published)('%s', (_name, rule, y25, y26, y27) => {
    expect([2025, 2026, 2027].map((y) => computeDates(rule, y).map((o) => o.date).join())).toEqual([`2025-${y25}`, `2026-${y26}`, `2027-${y27}`]);
  });
});

describe('other calendars', () => {
  const dates = (rule: DateRule, year: number) => computeDates(rule, year).map((o) => o.date);
  it('Christian feasts', () => {
    expect(dates({ type: 'easter', offset: 0 }, 2025)).toEqual(['2025-04-20']);
    expect(dates({ type: 'easter', offset: 0 }, 2026)).toEqual(['2026-04-05']);
    expect(dates({ type: 'easter', offset: -2 }, 2027)).toEqual(['2027-03-26']);
    expect(dates({ type: 'easter', offset: 49 }, 2026)).toEqual(['2026-05-24']);
  });
  it('weekday rules', () => {
    expect(dates({ type: 'nthWeekday', month: 11, weekday: 4, nth: 4 }, 2026)).toEqual(['2026-11-26']);
    expect(dates({ type: 'nthWeekday', month: 5, weekday: 0, nth: 2 }, 2027)).toEqual(['2027-05-09']);
    expect(dates({ type: 'nthWeekday', month: 5, weekday: 1, nth: -1 }, 2026)).toEqual(['2026-05-25']);
  });
  it('Islamic dates follow Umm al-Qura and can fall twice in a year', () => {
    expect(dates({ type: 'hijri', month: 10, day: 1 }, 2026)).toEqual(['2026-03-20']);
    expect(dates({ type: 'hijri', month: 12, day: 10 }, 2026)).toEqual(['2026-05-27']);
    expect(dates({ type: 'hijri', month: 9, day: 1 }, 2030)).toHaveLength(2);
    expect(computeDates({ type: 'hijri', month: 10, day: 1 }, 2026)[0]!.confidence).toBe('EXPECTED');
  });
  it('Lunar New Year, Hanukkah and Nowruz', () => {
    expect(dates({ type: 'chinese', month: 1, day: 1 }, 2025)).toEqual(['2025-01-29']);
    expect(dates({ type: 'chinese', month: 1, day: 1 }, 2026)).toEqual(['2026-02-17']);
    expect(dates({ type: 'chinese', month: 1, day: 1 }, 2027)).toEqual(['2027-02-06']);
    expect(dates({ type: 'chinese', month: 8, day: 15 }, 2026)).toEqual(['2026-09-25']);
    expect(dates({ type: 'chinese', month: 5, day: 5 }, 2025)).toEqual(['2025-05-31']);
    expect(dates({ type: 'hebrew', month: 'Kislev', day: 25 }, 2026)).toEqual(['2026-12-05']);
    expect(dates({ type: 'persian', month: 1, day: 1 }, 2026)).toEqual(['2026-03-21']);
  });
  it('29 February only in leap years', () => {
    expect(dates({ type: 'fixed', month: 2, day: 29 }, 2027)).toEqual([]);
    expect(dates({ type: 'fixed', month: 2, day: 29 }, 2028)).toEqual(['2028-02-29']);
  });
  it('every Hindu festival falls once a year for 25 years', () => {
    for (let y = 2025; y < 2050; y++) for (const [name, rule] of published) expect(computeDates(rule, y).length, `${name} ${y}`).toBe(1);
  }, 120_000);
});
