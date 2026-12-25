import type { CategoryItem, FestivalCard as Festival } from '@sendwish/shared';
import { useLoaderData, useParams, useSearchParams, Link } from 'react-router';
import { Empty, PageHead } from '@/components/bits';
import { FestivalCard } from '@/components/festival-card';
import { Input } from '@/components/ui/form';
import { load, type Loader } from '@/lib/api';
import { Rich, useT } from '@/lib/i18n';
import { crumbsLd, type MetaFn } from '@/lib/seo';
import { cn } from '@/lib/utils';

export async function loader(args: Loader) {
  const q = new URL(args.request.url).searchParams.get('q') ?? '';
  const category = args.params.category;
  const [list, categories] = await Promise.all([load<{ items: Festival[] }>(args, '/festivals', { category, q }), load<{ items: CategoryItem[] }>(args, '/festival-categories')]);
  const current = category ? categories.items.find((c) => c.slug === category) : undefined;
  if (category && !current) throw new Response('Category not found', { status: 404 });
  return { items: list.items, categories: categories.items.filter((c) => c.count > 0), current, q };
}
type Data = Awaited<ReturnType<typeof loader>>;
export const meta: MetaFn<Data> = ({ data, address, t }) => ({
  title: data.current ? t(data.current.name) : t('All festivals and occasions'),
  description: data.current ? `${t(data.current.description)} ${t('Dates, stories, wishes and greeting cards for {n} occasions.', { n: data.items.length })}` : t('Dates, stories, wishes and greeting cards for {n} occasions.', { n: data.items.length }),
  noindex: Boolean(data.q),
  jsonLd: [crumbsLd([[t('nav.home'), '/'], [t('nav.festivals'), '/festivals'], ...(data.current ? [[t(data.current.name), `/festivals/category/${data.current.slug}`] as [string, string]] : [])], address), { '@type': 'ItemList', itemListElement: data.items.slice(0, 50).map((f, i) => ({ '@type': 'ListItem', position: i + 1, name: f.name, url: address(`/festivals/${f.slug}`) })) }],
});

export default function Festivals() {
  const t = useT();
  const d = useLoaderData() as Data;
  const { category } = useParams();
  const [, setParams] = useSearchParams();
  const chip = 'inline-block rounded-full border px-4 py-2 whitespace-nowrap transition-colors';
  const sorted = [...d.items].sort((a, b) => (a.next?.daysAway ?? 9999) - (b.next?.daysAway ?? 9999));
  return (
    <>
      <PageHead title={d.current ? t(d.current.name) : t('Festivals and occasions')} lead={d.current ? t(d.current.description) : t('Find out when it is, why it matters and how people celebrate. The next one comes first.')} crumbs={[[t('nav.home'), '/'], ...(d.current ? [[t('nav.festivals'), '/festivals'] as [string, string], [t(d.current.name)] as [string]] : [[t('nav.festivals')] as [string]])]} />
      <div className="wrap">
        <form role="search" onSubmit={(e) => e.preventDefault()} className="max-w-md">
          <label htmlFor="ff" className="sr-only">{t('Filter by name')}</label>
          <Input id="ff" type="search" name="q" defaultValue={d.q} placeholder={t('Filter by name, for example Deepavali')} onChange={(e) => setParams(e.target.value.trim() ? { q: e.target.value } : {}, { replace: true, preventScrollReset: true })} />
        </form>
        <nav aria-label={t('Traditions')} className="no-bar -mx-4 mt-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <ul className="flex gap-2 sm:flex-wrap">
            <li><Link to="/festivals" aria-current={!category ? 'page' : undefined} className={cn(chip, category ? 'border-line hover:border-accent' : 'border-accent bg-accent text-on-accent')}>{t('All')}</Link></li>
            {d.categories.map((c) => <li key={c.slug}><Link to={`/festivals/category/${c.slug}`} aria-current={category === c.slug ? 'page' : undefined} className={cn(chip, category === c.slug ? 'border-accent bg-accent text-on-accent' : 'border-line hover:border-accent')}>{t(c.name)}</Link></li>)}
          </ul>
        </nav>
        <p className="mt-6 mb-4 text-muted" role="status">{t(d.items.length === 1 ? '1 occasion' : '{n} occasions', { n: d.items.length })}</p>
        {d.items.length === 0 ? <Empty title={t('No festival by that name')}><Rich text={t('Try another spelling, or <a>see all of them</a>.')} link={(x) => <Link className="link" to="/festivals">{x}</Link>} /></Empty> : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{sorted.map((f, i) => <FestivalCard key={f.slug} f={f} eager={i < 4} />)}</div>}
      </div>
    </>
  );
}
