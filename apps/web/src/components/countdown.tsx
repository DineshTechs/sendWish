import { useEffect, useState } from 'react';
import { useLocale } from '@/lib/i18n';
import { LOCALE_DATA } from '@/lib/locale-data';

const SHORT = { day: 'days', hour: 'hours', minute: 'min', second: 'sec' };
const label = (lang: string, unit: keyof typeof SHORT) => LOCALE_DATA[lang]?.units[unit] ?? SHORT[unit];

/** Milliseconds until midnight at the start of a date in a time zone. */
export function msUntil(date: string, tz: string, now = Date.now()) {
  const utc = Date.parse(`${date}T00:00:00Z`);
  const offset = (at: number) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(at).map((x) => [x.type, Number(x.value)]));
    return Date.UTC(p.year!, p.month! - 1, p.day, p.hour, p.minute, p.second) - Math.floor(at / 1000) * 1000;
  };
  return utc - offset(utc - offset(utc)) - now;
}
export function Countdown({ date, tz, className }: { date: string; tz: string; className?: string }) {
  const { lang } = useLocale();
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setLeft(msUntil(date, tz));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [date, tz]);
  if (left !== null && left <= 0) return null;
  const s = left === null ? null : Math.floor(left / 1000);
  const parts: [string, number | null][] = [[label(lang, 'day'), s && Math.floor(s / 86400)], [label(lang, 'hour'), s && Math.floor(s / 3600) % 24], [label(lang, 'minute'), s && Math.floor(s / 60) % 60], [label(lang, 'second'), s && s % 60]];
  return (
    <div role="timer" aria-live="off" className={className}>
      <dl className="flex gap-4">
        {parts.map(([name, value]) => <div key={name} className="min-w-11"><dd className="font-display text-3xl leading-none tabular-nums">{value === null ? '–' : String(value).padStart(2, '0')}</dd><dt className="mt-1 text-[.9rem] opacity-80" suppressHydrationWarning>{name}</dt></div>)}
      </dl>
    </div>
  );
}
