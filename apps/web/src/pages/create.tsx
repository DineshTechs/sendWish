import type { FestivalCard, Paged, SavedDesignItem, TemplateItem, WishItem } from '@sendwish/shared';
import { useEffect } from 'react';
import { useLoaderData, useNavigate, type ShouldRevalidateFunctionArgs } from 'react-router';
import { PageHead } from '@/components/bits';
import { newDraft, withFestival, withTemplate } from '@/greeting/creator-state';
import { Maker, type MakerProps } from '@/greeting/maker';
import { OccasionPicker } from '@/greeting/occasion-picker';
import { loadPool } from '@/greeting/ready-message';
import { api, langOf, load, type Loader } from '@/lib/api';
import { useT } from '@/lib/i18n';
import type { MetaFn } from '@/lib/seo';

type Data = { key: string; saved: string | null } & ({ festivals: FestivalCard[]; maker: null } | { festivals: null; maker: MakerProps });

/** Without an occasion in the address: the list of occasions. With one: a finished card to put a name on. */
export async function loader(args: Loader): Promise<Data> {
  const url = new URL(args.request.url);
  const q = url.searchParams;
  const lang = langOf(args.request);
  const saved = q.get('design');
  const skip = <T,>(p: Promise<T>) => p.catch(() => null);
  const [template, wishes] = await Promise.all([q.get('template') ? skip(load<TemplateItem>(args, `/templates/${encodeURIComponent(q.get('template')!)}`)) : null, q.get('wish') ? skip(load<Paged<WishItem>>(args, '/wishes', { ids: q.get('wish') })) : null]);
  const wish = wishes?.items[0] ?? null;
  const slug = q.get('festival') ?? wish?.festival.slug ?? template?.festival?.slug;
  const [f, cards, pool] = slug
    ? await Promise.all([skip(load<FestivalCard>(args, `/festivals/${encodeURIComponent(slug)}`)), skip(load<Paged<TemplateItem>>(args, '/templates', { festival: slug })), wish ? null : skip(loadPool((x) => load<Paged<WishItem>>(args, '/wishes', x), slug, lang))])
    : [null, null, null];
  if (!f) return { key: url.search, saved, festivals: (await load<{ items: FestivalCard[] }>(args, '/festivals')).items, maker: null };
  let start = withFestival(newDraft(lang), f);
  const first = template ?? cards?.items[0];
  if (first) start = withTemplate(start, first);
  if (wish) start = { ...start, message: wish.text, wishId: wish.id, lang: wish.lang, autoMessage: false };
  return { key: url.search, saved, festivals: null, maker: { occasion: { slug: f.slug, name: f.name, scene: f.scene, kind: f.kind }, start, pool, cards: cards?.items ?? null, chosen: Boolean(template || wish), saved } };
}
export const shouldRevalidate = ({ currentUrl, nextUrl }: ShouldRevalidateFunctionArgs) => currentUrl.search !== nextUrl.search;
export const meta: MetaFn<Data> = ({ url, t }) => ({ title: t('Create a greeting card'), description: t('Choose an occasion, a card and a message, add your name and get a link to share on WhatsApp. No account needed.'), canonical: '/create', noindex: url.search !== '' });

export default function Create() {
  const { festivals, maker, saved, key } = useLoaderData() as Data;
  const t = useT();
  const navigate = useNavigate();
  // A link to a saved design does not name its occasion.
  useEffect(() => {
    if (!saved || maker) return;
    api<{ items: SavedDesignItem[] }>('/me/designs').then(({ items }) => {
      const s = items.find((i) => i.id === saved);
      if (s) void navigate(`?${new URLSearchParams({ festival: s.festival, design: saved })}`, { replace: true });
    }, () => {});
  }, [saved, maker, navigate]);
  if (maker) return <Maker key={key} {...maker} />;
  return (
    <>
      <PageHead title={t('What are you celebrating?')} crumbs={[[t('nav.home'), '/'], [t('nav.create')]]} lead={t('Tap an occasion and your card is made for you.')} />
      <div className="wrap"><OccasionPicker festivals={festivals!} /></div>
    </>
  );
}
