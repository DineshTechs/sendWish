import { useT } from '@/lib/i18n';
import type { CategoryItem, PageSummary } from '@sendwish/shared';
import { Link, useLoaderData } from 'react-router';
import { PageHead, Section } from '@/components/bits';
import { Picture } from '@/components/festival-card';
import { load, type Loader } from '@/lib/api';
import { crumbsLd, type MetaFn } from '@/lib/seo';

export async function loader(args: Loader) {
  const [c, a] = await Promise.all([load<{ items: CategoryItem[] }>(args, '/festival-categories'), load<{ items: PageSummary[] }>(args, '/articles')]);
  return { categories: c.items.filter((x) => x.count > 0), articles: a.items };
}
type Data = Awaited<ReturnType<typeof loader>>;
export const meta: MetaFn<Data> = ({ address, t }) => ({ title: t('About festivals: calendars, traditions and sources'), description: t('How festival dates are worked out, how our pages are sourced and where to start reading about each tradition.'), jsonLd: [crumbsLd([[t('nav.home'), '/'], [t('nav.about'), '/about-festivals']], address)] });
const CALENDARS: [string, string][] = [
  ['Gregorian', 'Fixed days such as Christmas and Independence Day, and weekday rules such as the second Sunday of May.'], ['Hindu lunar', 'Months follow the Moon. A festival belongs to a lunar day, or tithi, and to a moment such as sunrise, dusk or midnight.'],
  ['Hindu solar', 'Pongal, Vishu and Makar Sankranti follow the Sun as it enters a new sign.'], ['Hijri', 'Twelve lunar months without leap months, so Eid moves about eleven days earlier each year. The sighting of the moon decides.'],
  ['Chinese, Hebrew and Persian', 'Calendars that combine the Moon and the Sun, or follow the spring equinox.'],
];
export default function AboutFestivals() {
  const t = useT();
  const d = useLoaderData() as Data;
  return (
    <>
      <PageHead title={t('nav.about')} lead={t('Every festival answers the same questions in its own way: when, why, and with whom.')} crumbs={[[t('nav.home'), '/'], [t('nav.about')]]} />
      <Section title={t('Choose a tradition')} className="pt-4"><ul className="grid gap-x-8 gap-y-5 md:grid-cols-2">{d.categories.map((c) => <li key={c.slug} className="relative flex gap-4"><Picture f={c} className="h-24 w-32 shrink-0 rounded-xl" /><div><h3 className="text-xl"><Link className="after:absolute after:inset-0 after:content-[''] hover:text-accent" to={`/festivals/category/${c.slug}`}>{t(c.name)}</Link></h3><p className="text-muted">{t(c.description)}</p></div></li>)}</ul></Section>
      <div className="bg-tint"><Section title={t('Which calendar does it follow?')} lead={t('We work out moving dates from the positions of the Sun and the Moon, and label them. Editors can correct a date for a country or a state.')}><dl className="grid gap-x-10 gap-y-5 md:grid-cols-2">{CALENDARS.map(([k, v]) => <div key={k}><dt className="font-display text-xl">{t(k)}</dt><dd className="text-muted">{t(v)}</dd></div>)}</dl></Section></div>
      <Section title={t('Keep reading')}><ul className="grid gap-8 md:grid-cols-3">{d.articles.map((a) => <li key={a.slug}><h3 className="text-xl"><Link to={`/articles/${a.slug}`} className="hover:text-accent">{a.title}</Link></h3><p className="mt-1 text-muted">{a.summary}</p></li>)}</ul></Section>
    </>
  );
}
