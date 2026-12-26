import { addDays } from './civil';
import type { IsoDate } from './types';

export interface CalendarEvent {
  uid: string;
  title: string;
  description: string;
  url: string;
  start: IsoDate;
  /** Last day, inclusive. */
  end?: IsoDate;
}

const compact = (d: IsoDate) => d.replaceAll('-', '');
const escape = (s: string) => s.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\r?\n/g, '\\n');

/** RFC 5545 lines are at most 75 octets; continuation lines start with a space. */
function fold(line: string): string {
  const out: string[] = [];
  let current = '';
  let size = 0;
  for (const ch of line) {
    const bytes = new TextEncoder().encode(ch).length;
    if (size + bytes > 74) {
      out.push(current);
      current = ' ';
      size = 1;
    }
    current += ch;
    size += bytes;
  }
  return [...out, current].join('\r\n');
}

/** All-day events, so they never shift between time zones. reminderDays adds an alert that many days before. */
export function buildIcs(events: CalendarEvent[], options: { name?: string; now?: Date; reminderDays?: number } = {}): string {
  const stamp = (options.now ?? new Date()).toISOString().replace(/[-:]|\.\d{3}/g, '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//UtsavWish//Festival Calendar//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  if (options.name) lines.push(`X-WR-CALNAME:${escape(options.name)}`);
  for (const e of events) {
    lines.push(
      'BEGIN:VEVENT',
      `UID:${e.uid}@sendwish`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${compact(e.start)}`,
      `DTEND;VALUE=DATE:${compact(addDays(e.end ?? e.start, 1))}`,
      `SUMMARY:${escape(e.title)}`,
      `DESCRIPTION:${escape(`${e.description}\n${e.url}`)}`,
      `URL:${e.url}`,
      'TRANSP:TRANSPARENT',
    );
    if (options.reminderDays !== undefined) {
      lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${escape(e.title)}`, `TRIGGER:-P${options.reminderDays}D`, 'END:VALARM');
    }
    lines.push('END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}

export function googleCalendarUrl(e: CalendarEvent): string {
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: e.title,
    dates: `${compact(e.start)}/${compact(addDays(e.end ?? e.start, 1))}`,
    details: `${e.description}\n${e.url}`,
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}
