import { addDays, monthRange, weekdayOf } from '@sendwish/calendar/browser';
import { getPalette } from '@sendwish/templates';
import { Link } from 'react-router';
import { formatDate, useLocale, useT } from '@/lib/i18n';
import { cn } from '@/lib/utils';

export interface MonthItem { date: string; endDate: string; slug: string; name: string; palette: string }
const WEEK = ['2024-01-07', '2024-01-08', '2024-01-09', '2024-01-10', '2024-01-11', '2024-01-12', '2024-01-13'];

/** A month as a table on wide screens and as a list of days on phones. */
export function MonthGrid({ year, month, today, items }: { year: number; month: number; today: string; items: MonthItem[] }) {
  const { lang } = useLocale();
  const t = useT();
  const [first, last] = monthRange(year, month);
  const start = addDays(first, -weekdayOf(first));
  const weeks = Array.from({ length: Math.ceil((weekdayOf(first) + Number(last.slice(8))) / 7) }, (_, w) => Array.from({ length: 7 }, (_, d) => addDays(start, w * 7 + d)));
  const on = (day: string) => items.filter((i) => i.date <= day && i.endDate >= day);
  const days = weeks.flat().filter((d) => d >= first && d <= last && items.some((i) => i.date === d || (d === first && i.date < first && i.endDate >= first)));
  const Event = ({ i, day }: { i: MonthItem; day: string }) => {
    const p = getPalette(i.palette);
    return <Link to={`/festivals/${i.slug}`} className="block truncate rounded-md border-s-4 bg-tint px-2 py-1 text-[.9rem] leading-snug hover:text-accent hover:underline" style={{ borderColor: p.a }} title={i.name}>{i.name}{i.date !== day && <span className="sr-only">{` (${t('continues')})`}</span>}</Link>;
  };
  return (
    <>
      <table className="hidden w-full table-fixed border-collapse overflow-hidden rounded-card bg-surface md:table print:table">
        <caption className="sr-only">{t('Festivals in {month}', { month: formatDate(first, 'month', lang) })}</caption>
        <thead><tr>{WEEK.map((d) => <th key={d} scope="col" className="border border-line px-2 py-2 text-start font-semibold text-muted" suppressHydrationWarning><span className="lg:hidden">{formatDate(d, 'day', lang)}</span><span className="hidden lg:inline">{formatDate(d, 'weekday', lang)}</span></th>)}</tr></thead>
        <tbody>
          {weeks.map((w) => (
            <tr key={w[0]}>
              {w.map((d) => {
                const inside = d >= first && d <= last;
                return (
                  <td key={d} className={cn('h-28 border border-line p-1.5 align-top', !inside && 'bg-tint/60')}>
                    {inside && <><time dateTime={d} className={cn('mb-1 grid size-8 place-items-center rounded-full', d === today && 'bg-accent font-semibold text-on-accent')}>{Number(d.slice(8))}{d === today && <span className="sr-only">{` ${t('common.today')}`}</span>}</time><div className="space-y-1">{on(d).slice(0, 3).map((i) => <Event key={i.slug} i={i} day={d} />)}{on(d).length > 3 && <p className="px-2 text-[.88rem] text-muted">{t('{n} more', { n: on(d).length - 3 })}</p>}</div></>}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="divide-y divide-line rounded-card border border-line bg-surface md:hidden print:hidden">
        {days.length === 0 && <li className="p-5 text-muted">{t('No listed festival in this month.')}</li>}
        {days.map((d) => (
          <li key={d} className={cn('flex gap-4 p-3', d === today && 'bg-tint')}>
            <time dateTime={d} className="w-14 shrink-0 text-center" suppressHydrationWarning><span className="font-display text-2xl">{Number(d.slice(8))}</span><span className="block text-[.85rem] text-muted">{formatDate(d, 'day', lang)}</span></time>
            <div className="min-w-0 flex-1 space-y-1 py-1">{items.filter((i) => i.date === d || (d === first && i.date < first && i.endDate >= first)).map((i) => <Event key={i.slug} i={i} day={d} />)}</div>
          </li>
        ))}
      </ul>
    </>
  );
}
