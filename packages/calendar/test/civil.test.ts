import { describe, expect, it } from 'vitest';
import { addDays, buildIcs, daysBetween, googleCalendarUrl, isTimeZone, todayIn, weekRange } from '../src/index';

describe('time zones', () => {
  it('gives the local date on both sides of midnight', () => {
    const now = new Date('2026-12-31T20:00:00Z');
    expect(todayIn('Asia/Kolkata', now)).toBe('2027-01-01');
    expect(todayIn('America/New_York', now)).toBe('2026-12-31');
    expect(todayIn('Pacific/Kiritimati', now)).toBe('2027-01-01');
  });
  it('counts days across a daylight-saving change', () => expect(daysBetween('2026-03-07', '2026-03-09')).toBe(2));
  it('rejects unknown zones', () => {
    expect(isTimeZone('Asia/Kolkata')).toBe(true);
    expect(isTimeZone('Mars/Base')).toBe(false);
  });
  it('week starts on Monday', () => expect(weekRange('2026-12-27')).toEqual(['2026-12-21', '2026-12-27']));
  it('adds days over a year end', () => expect(addDays('2026-12-31', 1)).toBe('2027-01-01'));
});

describe('calendar files', () => {
  const event = { uid: 'x', title: 'Diwali; lamps, sweets', description: 'दीपावली '.repeat(20), url: 'https://example.com/a', start: '2026-11-08' };
  it('writes all-day events with escaped, folded lines', () => {
    const ics = buildIcs([event], { reminderDays: 2 });
    expect(ics).toContain('DTSTART;VALUE=DATE:20261108');
    expect(ics).toContain('DTEND;VALUE=DATE:20261109');
    expect(ics).toContain('SUMMARY:Diwali\\; lamps\\, sweets');
    expect(ics).toContain('TRIGGER:-P2D');
    for (const line of ics.split('\r\n')) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
  });
  it('builds a Google Calendar link', () => expect(googleCalendarUrl(event)).toContain('dates=20261108%2F20261109'));
});
