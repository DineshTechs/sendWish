import type { FestivalDetail, PageDetail, Paged, WishItem } from '@sendwish/shared';
import { splitLang } from '@sendwish/shared';
import { Link, useLoaderData } from 'react-router';
import { PageHead, Section } from '@/components/bits';
import { Pictures } from '@/components/festival-card';
import { Markdown } from '@/components/markdown';
import { Button } from '@/components/ui/button';
import { WishBrowser, wishQuery, type WishCategory } from '@/components/wish-list';
import { load, type Loader } from '@/lib/api';
import { DateText, formatDate, useSite, useT } from '@/lib/i18n';
import { crumbsLd, type MetaFn } from '@/lib/seo';

/** Addresses that editors choose: /wishes/diwali-wishes, /birthday-wishes, /privacy. */
export async function loader(args: Loader) {
  const { path } = splitLang(new URL(args.request.url).pathname);
  const found = await load<{ type: 'wishes' | 'page'; slug: string }>(args, '/resolve', { path });
  if (found.type === 'page') return { page: await load<PageDetail>(args, `/pages/${found.slug}`) };
  const [festival, wishes, categories] = await Promise.all([load<FestivalDetail>(args, `/festivals/${found.slug}`), load<Paged<WishItem>>(args, '/wishes', { ...wishQuery(args.request), festival: found.slug }), load<{ items: WishCategory[] }>(args, '/wish-categories')]);
  return { festival, wishes, categories: categories.items };
}
/** Sorry and condolence are messages, not wishes. Their addresses say so too. */
const isMessage = (f: FestivalDetail) => f.kind === 'PERSONAL' && f.wishesPath.endsWith('-messages');
type Data = Awaited<ReturnType<typeof loader>>;
export const meta: MetaFn<Data> = ({ data, address, url, t, lang }) => {
  if (data.page) return { title: data.page.seoTitle ?? data.page.title, description: data.page.seoDescription ?? data.page.summary, langs: [] };
  const { festival: f, wishes: w } = data as Extract<Data, { festival: FestivalDetail }>;
  const page = w.page > 1 ? `?page=${w.page}` : '';
  return {
    title: (isMessage(f) ? t('{name}: messages and cards', { name: f.name }) : t('{name} wishes and messages', { name: f.name })) + (page ? `, ${t('Page {n}', { n: w.page })}` : ''), description: isMessage(f) ? `${f.summary} ${t('Copy a message, share it on WhatsApp or make a card with your name.')}` : t('{name} wishes for family, friends and colleagues. Copy one, share it on WhatsApp or make a card with your name.', { name: f.name }) + (f.next && f.kind !== 'PERSONAL' ? ` ${f.name}: ${formatDate(f.next.date, 'long', lang)}.` : ''),
    image: `/og/festival/${f.slug}.jpg${lang === 'en' ? '' : `?lang=${lang}`}`, langs: f.wishLangs, canonical: f.wishesPath + page, noindex: f.wishCount < 4 || [...url.searchParams.keys()].some((k) => k !== 'page'),
    jsonLd: [crumbsLd([[t('nav.home'), '/'], [t('nav.wishes'), '/wishes'], [f.name, f.wishesPath]], address)],
  };
};
export default function ByAddress() {
  const d = useLoaderData() as Data;
  const t = useT();
  const site = useSite();
  if (d.page) return <><PageHead title={d.page.title} lead={d.page.summary} crumbs={[[t('nav.home'), '/'], [d.page.title]]} /><div className="wrap" lang="en" dir="ltr"><Markdown text={d.page.body} />{d.page.slug === 'contact' && site.contactEmail && <p className="mt-8 text-xl"><a className="link" href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a></p>}</div></>;
  const { festival: f, wishes, categories } = d as Extract<Data, { festival: FestivalDetail }>;
  return (
    <>
      <PageHead title={isMessage(f) ? f.name : t('{name} wishes', { name: f.name })} lead={f.summary} crumbs={[[t('nav.home'), '/'], [t('nav.wishes'), '/wishes'], [f.name]]}>
        <div className="mt-5 flex flex-wrap items-center gap-3"><Button asChild><Link to={`/create?festival=${f.slug}`}>{f.kind === 'PERSONAL' ? t('Make a card') : t('common.createWish')}</Link></Button><Button asChild variant="outline"><Link to={`/festivals/${f.slug}`}>{t('About {name}', { name: f.name })}</Link></Button>{f.next && f.kind !== 'PERSONAL' && <DateText date={f.next.date} style="full" className="font-semibold text-gold-ink" />}</div>
      </PageHead>
      <WishBrowser data={wishes} categories={categories} fixed />
      {f.templateCount > 0 && <Section id="pictures" title={t('{name} pictures', { name: f.name })} className="no-print"><Pictures f={f} count={f.templateCount} /></Section>}
    </>
  );
}
