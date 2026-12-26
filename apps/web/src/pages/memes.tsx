import type { Paged, TemplateItem, WishItem } from '@sendwish/shared';
import { Link, useLoaderData } from 'react-router';
import { PageHead, Pages, Section } from '@/components/bits';
import { TemplateGrid } from '@/components/template-card';
import { WishCard } from '@/components/wish-card';
import { langOf, load, type Loader } from '@/lib/api';
import { useT } from '@/lib/i18n';
import { crumbsLd, type MetaFn } from '@/lib/seo';

export async function loader(args: Loader) {
  const page = new URL(args.request.url).searchParams.get('page');
  const [cards, wishes] = await Promise.all([load<Paged<TemplateItem>>(args, '/templates', { style: 'meme', page }), load<Paged<WishItem>>(args, '/wishes', { category: 'sarcastic', wishLang: langOf(args.request) })]);
  return { cards, wishes: wishes.items.slice(0, 9) };
}
type Data = Awaited<ReturnType<typeof loader>>;
export const meta: MetaFn<Data> = ({ data: d, address, t }) => {
  const page = d.cards.page > 1 ? `?page=${d.cards.page}` : '';
  return { title: t('Funny festival memes and sarcastic wishes') + (page ? `, ${t('Page {n}', { n: d.cards.page })}` : ''), description: t('Original memes for festivals, birthdays and ordinary mornings. Change the words, add your own photo and send the link on WhatsApp.'), canonical: `/memes${page}`, jsonLd: [crumbsLd([[t('nav.home'), '/'], [t('Memes'), '/memes']], address)] };
};
export default function Memes() {
  const t = useT();
  const d = useLoaderData() as Data;
  return (
    <>
      <PageHead title={t('Memes')} lead={t('Pick one, change the words or put your own photo in it, and send it with your name.')} crumbs={[[t('nav.home'), '/'], [t('Memes')]]} />
      <div className="wrap">
        <TemplateGrid items={d.cards.items} />
        <Pages page={d.cards.page} pages={d.cards.pages} />
      </div>
      {d.wishes.length > 0 && <Section id="sarcastic" title={t('Sarcastic wishes')} more="/wishes?category=sarcastic" moreLabel={t('common.seeAll')}><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{d.wishes.map((w) => <WishCard key={w.id} w={w} />)}</div></Section>}
      <p className="wrap mt-8"><Link className="link" to="/greeting-templates">{t('See all greeting cards')}</Link></p>
    </>
  );
}
