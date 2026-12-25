import { useT } from '@/lib/i18n';
import type { FestivalCard as F, PageSummary, TemplateItem, WishItem } from '@sendwish/shared';
import { Link, useLoaderData } from 'react-router';
import { Empty, PageHead, Section } from '@/components/bits';
import { FestivalCard } from '@/components/festival-card';
import { SearchBox } from '@/components/search-box';
import { TemplateGrid } from '@/components/template-card';
import { WishCard } from '@/components/wish-card';
import { load, type Loader } from '@/lib/api';
import type { MetaFn } from '@/lib/seo';

interface Data { q: string; festivals: F[]; wishes: { items: WishItem[]; total: number }; templates: { items: TemplateItem[]; total: number }; pages: (PageSummary & { type: string })[] }
export const loader = (args: Loader) => load<Data>(args, '/search', { q: new URL(args.request.url).searchParams.get('q') });
export const meta: MetaFn<Data> = ({ data, t }) => ({ title: data.q ? `${t('nav.search')}: ${data.q}` : t('nav.search'), noindex: true });
export default function Search() {
  const t = useT();
  const d = useLoaderData() as Data;
  const none = !d.festivals.length && !d.wishes.items.length && !d.pages.length;
  return (
    <>
      <PageHead title={d.q ? t('Results for “{q}”', { q: d.q }) : t('nav.search')}><SearchBox key={d.q} initial={d.q} className="mt-5 max-w-xl" /></PageHead>
      {none && <div className="wrap"><Empty title={d.q ? t('Nothing found') : t('What are you looking for?')}>{t('Try the name of a festival, or a word from a message such as “light” or “family”.')}</Empty></div>}
      {d.festivals.length > 0 && <Section title={t('Festivals')} className="pt-4"><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{d.festivals.map((f) => <FestivalCard key={f.slug} f={f} />)}</div></Section>}
      {d.wishes.items.length > 0 && <Section title={t('Messages')} more={`/wishes?q=${encodeURIComponent(d.q)}`} moreLabel={t('common.seeAll')}><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{d.wishes.items.map((w) => <WishCard key={w.id} w={w} />)}</div></Section>}
      {d.templates.items.length > 0 && <Section title={t('Cards')} more={`/greeting-templates/${d.festivals[0]!.slug}`} moreLabel={t('common.seeAll')}><TemplateGrid items={d.templates.items.slice(0, 4)} /></Section>}
      {d.pages.length > 0 && <Section title={t('Reading')}><ul className="space-y-4">{d.pages.map((p) => <li key={p.slug}><Link className="link text-xl" to={p.type === 'ARTICLE' ? `/articles/${p.slug}` : `/${p.slug}`}>{p.title}</Link><p className="text-muted">{p.summary}</p></li>)}</ul></Section>}
    </>
  );
}
