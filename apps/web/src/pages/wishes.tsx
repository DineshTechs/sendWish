import { useT } from '@/lib/i18n';
import type { FestivalCard, Paged, WishGroup, WishItem } from '@sendwish/shared';
import { Link, useLoaderData } from 'react-router';
import { PageHead } from '@/components/bits';
import { WishBrowser, wishQuery, type WishCategory } from '@/components/wish-list';
import { load, type Loader } from '@/lib/api';
import { crumbsLd, type MetaFn } from '@/lib/seo';

export async function loader(args: Loader) {
  const festival = new URL(args.request.url).searchParams.get('festival');
  const query = wishQuery(args.request);
  const { page, ...filters } = query;
  const plain = !festival && !Object.values(filters).some(Boolean);
  const [wishes, categories, festivals, groups] = await Promise.all([load<Paged<WishItem>>(args, '/wishes', { ...query, festival }), load<{ items: WishCategory[] }>(args, '/wish-categories'), load<{ items: FestivalCard[] }>(args, '/festivals'), plain ? load<Paged<WishGroup>>(args, '/wishes/by-date', { page }) : null]);
  // The nearest dates first, then occasions that have no date.
  const date = (f: FestivalCard) => (f.kind !== 'PERSONAL' && f.next ? f.next.date : '9999');
  festivals.items.sort((a, b) => date(a).localeCompare(date(b)));
  return { groups, wishes, categories: categories.items, festivals: festivals.items.map((f) => ({ slug: f.slug, name: f.name, wishesPath: f.wishesPath, isMajor: f.isMajor, anyDay: f.kind === 'PERSONAL' })) };
}
type Data = Awaited<ReturnType<typeof loader>>;
export const meta: MetaFn<Data> = ({ data, address, url, t }) => {
  const at = (data.groups ?? data.wishes).page;
  const page = at > 1 ? `?page=${at}` : '';
  return { title: t('Festival wishes and messages') + (page ? `, ${t('Page {n}', { n: at })}` : ''), description: t('{n} original wishes for festivals, birthdays and everyday moments. Copy one, share it or put it on a card.', { n: data.wishes.total }), canonical: `/wishes${page}`, noindex: [...url.searchParams.keys()].some((k) => k !== 'page'), jsonLd: [crumbsLd([[t('nav.home'), '/'], [t('nav.wishes'), '/wishes']], address)] };
};
export default function Wishes() {
  const t = useT();
  const d = useLoaderData() as Data;
  return (
    <>
      <PageHead title={t('Wishes and messages')} lead={t('Written for UtsavWish. Copy one, change a word or two, or put it on a card with your name.')} crumbs={[[t('nav.home'), '/'], [t('nav.wishes')]]}>
        <ul className="mt-5 flex flex-wrap gap-2">{d.festivals.filter((f) => !f.anyDay).slice(0, 12).map((f) => <li key={f.slug}><Link to={f.wishesPath} className="inline-block rounded-full border border-line px-4 py-1.5 hover:border-accent hover:text-accent">{f.name}</Link></li>)}</ul>
        <h2 className="mt-7 text-xl">{t('For any day')}</h2>
        <ul className="mt-3 flex flex-wrap gap-2">{d.festivals.filter((f) => f.anyDay).map((f) => <li key={f.slug}><Link to={f.wishesPath} className="inline-block rounded-full border border-line px-4 py-1.5 hover:border-accent hover:text-accent">{f.name}</Link></li>)}</ul>
      </PageHead>
      <WishBrowser data={d.wishes} groups={d.groups} categories={d.categories} festivals={d.festivals} />
    </>
  );
}
