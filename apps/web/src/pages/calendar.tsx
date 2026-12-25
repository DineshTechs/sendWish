import type { CalendarItem, CategoryItem } from '@sendwish/shared';
import { monthRange } from '@sendwish/calendar/browser';
import { ChevronLeft, ChevronRight, Download, Printer, Share2 } from 'lucide-react';
import { Link, useLoaderData, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { Empty, PageHead } from '@/components/bits';
import { Confidence, Picture } from '@/components/festival-card';
import { MonthGrid } from '@/components/month-grid';
import { PlaceDialog } from '@/components/place-dialog';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/form';
import { load, withQuery, type Loader } from '@/lib/api';
import { DateText, formatDate, regionName, useAddress, useLocale, useRelative, useT, type Translate } from '@/lib/i18n';
import { countryName, stateName } from '@/lib/places';
import { getPrefs } from '@/lib/prefs';
import { crumbsLd, type MetaFn } from '@/lib/seo';
import { cn, copyText } from '@/lib/utils';
import { MONTHS } from '@sendwish/shared';

const VIEWS = [['month', 'Month'], ['year', 'Year'], ['upcoming', 'Upcoming'], ['today', 'Today'], ['tomorrow', 'Tomorrow'], ['week', 'This week']] as const;
type View = (typeof VIEWS)[number][0];

export async function loader(args: Loader) {
  const q = new URL(args.request.url).searchParams;
  const { year: yearName, month: monthName } = args.params;
  // Every year and month has an address of its own, such as /festival-calendar/2027/january.
  if (yearName) {
    const y = Number(yearName);
    if (!/^\d{4}$/.test(yearName) || y < 1950 || y > 2100 || (monthName && !MONTHS.includes(monthName))) throw new Response('Page not found', { status: 404 });
    q.set('year', yearName);
    q.set('month', monthName ? String(MONTHS.indexOf(monthName) + 1) : '');
    q.set('view', monthName ? 'month' : 'year');
  }
  const view = (VIEWS.find(([v]) => v === q.get('view'))?.[0] ?? 'month') as View;
  const number = (k: string, min: number, max: number) => {
    const n = Number(q.get(k));
    return Number.isInteger(n) && n >= min && n <= max ? n : undefined;
  };
  const filters = { category: q.get('category') ?? '', q: q.get('q') ?? '', everywhere: q.get('everywhere') === '1' ? 1 : undefined };
  const { today } = await load<{ today: string }>(args, '/calendar', { range: 'today' });
  const year = number('year', 1950, 2100) ?? Number(today.slice(0, 4));
  const month = number('month', 1, 12) ?? Number(today.slice(5, 7));
  const range = view === 'month' ? { year, month } : view === 'year' ? { year } : view === 'upcoming' ? { from: today, to: `${Number(today.slice(0, 4)) + 1}${today.slice(4)}`.replace('-02-29', '-02-28') } : { range: view };
  const [c, categories] = await Promise.all([load<{ from: string; to: string; items: CalendarItem[] }>(args, '/calendar', { ...range, ...filters }), load<{ items: CategoryItem[] }>(args, '/festival-categories')]);
  return { ...c, own: Boolean(yearName), today, view, year, month, filters, range, categories: categories.items.filter((x) => x.count > 0 && x.slug !== 'personal'), prefs: getPrefs(args.request) };
}
type Data = Awaited<ReturnType<typeof loader>>;
const addressOf = (year: number | string, month?: number | string) => `/festival-calendar/${year}${month ? `/${MONTHS[Number(month) - 1]}` : ''}`;
const titleOf = (d: Pick<Data, 'view' | 'year' | 'month'>, t: Translate, lang: string) => (d.view === 'month' ? t('Festivals in {month}', { month: formatDate(monthRange(d.year, d.month)[0], 'month', lang) }) : t('Festival calendar {year}', { year: d.year }));
const generalMeta: MetaFn<Data> = ({ data, address, url, t }) => ({
  title: t('Festival calendar {year}', { year: data.year }),
  description: t('Festivals and holidays in {year} with dates for your country and state. Search, filter by tradition, print, or add them to your own calendar.', { year: data.year }),
  canonical: '/festival-calendar', noindex: url.search !== '',
  jsonLd: [crumbsLd([[t('nav.home'), '/'], [t('Festival calendar'), '/festival-calendar']], address)],
});

export const meta: MetaFn<Data> = (input) => {
  const { data: d, address, url, t, lang, site } = input;
  if (!d.own) return generalMeta(input);
  const month = d.view === 'month' ? d.month : undefined;
  const path = addressOf(d.year, month);
  const title = titleOf(d, t, lang);
  const now = Number(d.today.slice(0, 4));
  const items = [...new Map(d.items.map((i) => [i.festival.slug, i])).values()];
  const top = [...items].sort((a, b) => Number(b.festival.isMajor) - Number(a.festival.isMajor)).slice(0, 5).sort((a, b) => a.date.localeCompare(b.date));
  const list = top.map((i) => `${i.festival.name} (${formatDate(i.date, 'medium', lang)})`).join(', ');
  return {
    title, description: `${title}${list ? `: ${list}` : ''}. ${t('Festivals and holidays in {year} with dates for your country and state. Search, filter by tradition, print, or add them to your own calendar.', { year: d.year })}`,
    canonical: path, image: `/og/calendar/${d.year}${month ? `/${month}` : ''}.jpg${lang === 'en' ? '' : `?lang=${lang}`}`, noindex: url.search !== '' || d.year < now - 1 || d.year > now + 3 || items.length === 0,
    jsonLd: [
      crumbsLd([[t('nav.home'), '/'], [t('Festival calendar'), '/festival-calendar'], ...(month ? [[String(d.year), addressOf(d.year)] as [string, string]] : []), [title, path]], address),
      { '@type': 'ItemList', name: title, url: site.url && address(path), itemListElement: items.slice(0, 100).map((i, n) => ({ '@type': 'ListItem', position: n + 1, name: `${i.festival.name}, ${formatDate(i.date, 'long', lang)}`, url: address(`/festivals/${i.festival.slug}`) })) },
    ],
  };
};

const step = (year: number, month: number, by: number) => {
  const n = year * 12 + month - 1 + by;
  return { year: String(Math.floor(n / 12)), month: String((n % 12) + 1) };
};
function List({ items, today }: { items: CalendarItem[]; today: string }) {
  const { lang } = useLocale();
  const relative = useRelative();
  const t = useT();
  const months = [...Map.groupBy(items, (i) => i.date.slice(0, 7))];
  return (
    <div className="space-y-9">
      {months.map(([m, list]) => (
        <section key={m} aria-label={formatDate(`${m}-01`, 'month', lang)}>
          <h2 className="text-2xl" suppressHydrationWarning>{formatDate(`${m}-01`, 'month', lang)}</h2>
          <ul className="mt-2 divide-y divide-line border-y border-line">
            {list.map((i) => (
              <li key={i.festival.slug + i.date} className={cn('flex flex-wrap items-center gap-x-4 gap-y-2 py-3', i.date === today && 'bg-tint')}>
                <Picture f={i.festival} className="h-13 w-17 rounded-lg print:hidden" />
                <div className="min-w-44 flex-1"><Link to={`/festivals/${i.festival.slug}`} className="text-lg font-semibold hover:text-accent hover:underline">{i.festival.name}</Link><p className="text-muted">{t(i.festival.category.name)}</p></div>
                <p className="flex items-center gap-2"><DateText date={i.date} end={i.endDate} style="medium" /><Confidence date={i} /></p>
                <p className="min-w-24 text-end text-muted print:hidden">{i.daysAway >= 0 ? relative(i.daysAway) : ''}</p>
                <Button asChild size="sm" variant="outline" className="no-print"><Link to={`/create?festival=${i.festival.slug}`}>{t('common.createWish')}</Link></Button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export default function Calendar() {
  const t = useT();
  const d = useLoaderData() as Data;
  const { lang } = useLocale();
  const address = useAddress();
  const [params, setParams] = useSearchParams();
  const set = (changes: Record<string, string>) => {
    const p = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) if (v) p.set(k, v);
      else p.delete(k);
    return p;
  };
  const go = (changes: Record<string, string>) => setParams(set(changes), { preventScrollReset: true, replace: true });
  /** Address of another month, year or view, with the filters kept. */
  const to = (view: View, year?: number | string, month?: number | string) => {
    const p = set({ view: view === 'month' || view === 'year' ? '' : view, year: '', month: '' });
    const path = !year || (view !== 'month' && view !== 'year') ? '/festival-calendar' : addressOf(year, view === 'month' ? month : undefined);
    return `${path}${p.size ? `?${p}` : ''}`;
  };
  const moves = d.view === 'month' || d.view === 'year';
  const [prev, next] = d.view === 'month' ? [step(d.year, d.month, -1), step(d.year, d.month, 1)] : [{ year: String(d.year - 1) }, { year: String(d.year + 1) }];
  const place = d.prefs.state && d.prefs.country === 'IN' ? t(stateName(d.prefs.state)) : regionName(d.prefs.country, lang, countryName(d.prefs.country));
  const heading = d.view === 'month' ? formatDate(monthRange(d.year, d.month)[0], 'month', lang) : d.view === 'year' ? String(d.year) : t(VIEWS.find(([v]) => v === d.view)![1]);
  const ics = withQuery('/api/v1/calendar.ics', { ...d.range, ...d.filters, country: d.prefs.country, state: d.prefs.state, tz: d.prefs.tz });
  const share = async () => {
    const url = address(to(d.view, d.year, d.month));
    if (navigator.share) return void navigator.share({ title: `${t('Festival calendar')}, ${heading}`, url }).catch(() => {});
    if (await copyText(url)) toast.success(t('Link copied'));
  };
  const Filters = (
    <div className="no-print grid gap-3 sm:grid-cols-[1.4fr_1fr_auto]">
      <Input type="search" aria-label={t('Search the calendar')} placeholder={t('Search the calendar')} defaultValue={d.filters.q} onChange={(e) => go({ q: e.target.value.trim() })} />
      <Select aria-label={t('Tradition')} value={d.filters.category} onChange={(e) => go({ category: e.target.value })}><option value="">{t('All traditions')}</option>{d.categories.map((c) => <option key={c.slug} value={c.slug}>{t(c.name)}</option>)}</Select>
      <label className="flex min-h-12 items-center gap-2.5 px-1"><input type="checkbox" className="size-5 accent-(--accent)" checked={Boolean(d.filters.everywhere)} onChange={(e) => go({ everywhere: e.target.checked ? '1' : '' })} />{t('Whole world')}</label>
    </div>
  );
  return (
    <>
      <PageHead title={d.own ? titleOf(d, t, lang) : t('Festival calendar')} crumbs={d.own ? [[t('nav.home'), '/'], [t('Festival calendar'), '/festival-calendar'], [heading]] : [[t('nav.home'), '/'], [t('Festival calendar')]]} lead={d.filters.everywhere ? t('Festivals around the world, dated for {place}.', { place }) : t('Festivals observed in {place}.', { place })} />
      <div className="wrap space-y-5">
        <div className="no-print flex flex-wrap items-center gap-2">
          <nav aria-label={t('View')} className="no-bar -mx-4 flex max-w-[100vw] gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            {VIEWS.map(([v, label]) => <Link key={v} preventScrollReset to={to(v, d.year, d.month)} aria-current={v === d.view ? 'page' : undefined} className={cn('rounded-full px-4 py-2 whitespace-nowrap', v === d.view ? 'bg-accent text-on-accent' : 'bg-tint hover:text-accent')}>{t(label)}</Link>)}
          </nav>
          <span className="flex-1" />
          <PlaceDialog prefs={d.prefs} />
        </div>
        {Filters}
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="me-auto text-3xl" aria-live="polite" suppressHydrationWarning>{heading}</h2>
          {moves && <div className="no-print flex items-center gap-1"><Button asChild variant="outline" size="icon"><Link preventScrollReset to={to(d.view, prev!.year, 'month' in prev! ? prev.month : undefined)} aria-label={t('Previous')}><ChevronLeft className="rtl:rotate-180" /></Link></Button><Button asChild variant="outline"><Link preventScrollReset to={to(d.view, d.today.slice(0, 4), Number(d.today.slice(5, 7)))}>{t('Now')}</Link></Button><Button asChild variant="outline" size="icon"><Link preventScrollReset to={to(d.view, next!.year, 'month' in next! ? next.month : undefined)} aria-label={t('common.next')}><ChevronRight className="rtl:rotate-180" /></Link></Button></div>}
          <div className="no-print flex gap-1"><Button asChild variant="ghost" size="icon"><a href={ics} download aria-label={t('Download as a calendar file')}><Download /></a></Button><Button variant="ghost" size="icon" onClick={() => window.print()} aria-label={t('Print')}><Printer /></Button><Button variant="ghost" size="icon" onClick={share} aria-label={t('Share')}><Share2 /></Button></div>
        </div>
        {d.view === 'month' ? <><MonthGrid year={d.year} month={d.month} today={d.today} items={d.items.map((i) => ({ date: i.date, endDate: i.endDate, slug: i.festival.slug, name: i.festival.name, palette: i.festival.palette }))} />{d.items.length > 0 && <div className="hidden pt-6 md:block print:hidden"><List items={d.items} today={d.today} /></div>}</>
          : d.items.length === 0 ? <Empty title={t('Nothing listed here')}>{t('Try another tradition, or tick “Whole world”.')}</Empty> : <List items={d.items} today={d.today} />}
        {moves && <nav aria-label={t('Month')} className="no-print flex flex-wrap gap-2">{MONTHS.map((m, i) => <Link key={m} to={addressOf(d.year, i + 1)} aria-current={d.view === 'month' && d.month === i + 1 ? 'page' : undefined} className="rounded-full border border-line px-4 py-1.5 hover:border-accent hover:text-accent aria-[current]:border-accent aria-[current]:text-accent" suppressHydrationWarning>{formatDate(monthRange(d.year, i + 1)[0], 'month', lang)}</Link>)}</nav>}
        <p className="text-muted">{t('Dates marked “calculated” follow the positions of the Sun and the Moon. “Expected” dates depend on the sighting of the moon.')}{' '}<Link className="link" to="/articles/why-festival-dates-change">{t('Why dates move')}</Link></p>
      </div>
    </>
  );
}
