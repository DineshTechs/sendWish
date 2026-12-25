import type { HomeData, MessageGroup, WishItem } from '@sendwish/shared';
import { getPalette } from '@sendwish/templates';
import { Shuffle } from 'lucide-react';
import { useState } from 'react';
import { Link, useLoaderData } from 'react-router';
import { Section } from '@/components/bits';
import { Countdown } from '@/components/countdown';
import { FestivalCard, Picture } from '@/components/festival-card';
import { SearchBox } from '@/components/search-box';
import { TemplateGrid } from '@/components/template-card';
import { Button } from '@/components/ui/button';
import { WishCard } from '@/components/wish-card';
import { GreetingCard, type CardContent } from '@/greeting/card';
import { api, load, type Loader } from '@/lib/api';
import { DateText, useLocale, useRelative, useSite, useT } from '@/lib/i18n';
import { getPrefs } from '@/lib/prefs';
import type { MetaFn } from '@/lib/seo';
import { cn } from '@/lib/utils';
import { MonthGrid } from '@/components/month-grid';

export const loader = async (args: Loader) => ({ ...(await load<HomeData>(args, '/home')), tz: getPrefs(args.request).tz });
type Data = Awaited<ReturnType<typeof loader>>;

export const meta: MetaFn<Data> = ({ site, address, t, lang }) => ({
  title: `${site.siteName}: ${t('festival wishes, greeting cards and calendar')}`,
  description: t('Make a festival greeting card with your name, send it on WhatsApp and let friends make it theirs. Plus festival dates, stories and wishes in 12 languages.'),
  image: `/og/site.jpg${lang === 'en' ? '' : `?lang=${lang}`}`,
  jsonLd: [{ '@type': 'WebSite', name: site.siteName, url: address('/') }, { '@type': 'Organization', name: site.siteName, url: site.url, logo: `${site.url}/icon-512.png`, ...(Object.values(site.social).some(Boolean) ? { sameAs: Object.values(site.social).filter(Boolean) } : {}) }],
});

function Hero({ d }: { d: Data }) {
  const t = useT();
  const { lang } = useLocale();
  const lead = d.todays[0] ?? d.upcoming[0];
  const palette = getPalette(lead?.festival.palette ?? 'marigold');
  const upcoming = [...d.todays, ...d.upcoming].slice(0, 3);
  const [front, setFront] = useState(0);
  const cards = upcoming.map((u, i): CardContent & { slug: string; name: string } => ({
    slug: u.festival.slug, name: u.festival.name, title: u.festival.greeting, message: t('Thinking of you and everyone at home.'), senderName: [t('Meera and family'), t('forward.name'), t('Arjun')][i]!, lang,
    design: { scene: u.festival.scene, palette: u.festival.palette, layout: 'spread', tone: 'dark', font: 'rozha', animation: 'none', effect: 'none', opening: 'none', textColour: null, background: null, music: false, sound: 'box' },
  }));
  return (
    <section className="relative overflow-hidden" style={{ background: `linear-gradient(180deg, color-mix(in oklab, ${palette.a} 13%, var(--bg)), var(--bg) 88%)` }}>
      <div className="wrap grid items-center gap-x-10 gap-y-12 pt-10 pb-16 lg:grid-cols-[1.12fr_.88fr] lg:pt-16 lg:pb-20">
        <div>
          <h1 className="text-[clamp(2.75rem,7.4vw,5.4rem)] leading-[1.02]">{t('home.title')}</h1>
          <p className="mt-5 max-w-[46ch] text-xl text-muted">{t('home.lead')}</p>
          <SearchBox className="mt-7 max-w-xl" />
          <div className="mt-5 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link to="/create">{t('nav.create')}</Link></Button>
            <Button asChild size="lg" variant="outline"><Link to="/festivals">{t('home.explore')}</Link></Button>
          </div>
        </div>
        {cards.length > 0 && (
          <div className="mx-auto w-full max-w-md">
            <div className="relative mx-auto aspect-[4/5] w-[74%]">
              {cards.map((c, i) => {
                const at = (i - front + cards.length) % cards.length;
                return (
                  <button
                    key={c.slug} type="button" onClick={() => setFront(at === 0 ? (front + 1) % cards.length : i)} aria-label={at === 0 ? t('Show the next card') : t('Show the {name} card', { name: c.name })}
                    className="absolute inset-0 origin-bottom overflow-hidden rounded-3xl shadow-lift transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)]"
                    style={{ zIndex: 3 - at, transform: ['none', 'translateX(13%) rotate(7deg) scale(.95)', 'translateX(-13%) rotate(-7deg) scale(.93)'][at] }}
                  >
                    <GreetingCard card={c} fill className="size-full" />
                  </button>
                );
              })}
            </div>
            {lead && (
              <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-center">
                <p className="text-lg"><Link to={`/festivals/${lead.festival.slug}`} className="font-display text-2xl hover:text-accent">{lead.festival.name}</Link><br /><DateText date={lead.date} style="medium" className="text-muted" /></p>
                {lead.daysAway > 0 && <Countdown date={lead.date} tz={d.tz} />}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

/** Coming festivals hang from a garland, like bunting over a street. */
function Garland({ d }: { d: Data }) {
  const t = useT();
  return (
    <Section id="upcoming" title={t('home.upcoming')} more="/festival-calendar?view=upcoming" moreLabel={t('common.seeAll')}>
      <div className="no-bar -mx-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:px-0" tabIndex={0} role="group" aria-label={t('home.upcoming')}>
        <ul className="relative flex w-max gap-5 pt-9 before:absolute before:inset-x-0 before:top-0 before:h-5 before:bg-[url(/garland.svg)] before:bg-[length:120px_20px] before:bg-repeat-x sm:w-auto sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:gap-y-14">
          {d.upcoming.map((u, i) => (
            <li key={`${u.festival.slug}${u.date}`} className="relative w-72 origin-top before:absolute before:-top-6 before:left-1/2 before:h-6 before:w-px before:bg-gold sm:w-auto sm:nth-[n+3]:before:hidden lg:nth-[n+3]:before:block lg:nth-[n+5]:before:hidden">
              <FestivalCard f={u.festival} date={u} eager={i < 2} />
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

function Today({ d }: { d: Data }) {
  const t = useT();
  const { lang } = useLocale();
  const [wish, setWish] = useState<WishItem | null>(d.daily);
  const [busy, setBusy] = useState(false);
  const shuffle = async () => {
    setBusy(true);
    await api<WishItem>('/wishes/random', { query: { exclude: wish?.id, lang, wishLang: wish?.lang ?? lang } }).then(setWish, () => {});
    setBusy(false);
  };
  return (
    <Section id="today" title={t('home.today')} lead={<DateText date={d.today} style="full" />}>
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="grid gap-5 sm:grid-cols-2">
          {d.todays.length === 0 && <p className="rounded-card border border-line bg-tint p-6 text-lg sm:col-span-2">{t('home.nothingToday')} <Link className="link" to={`/festivals/${d.upcoming[0]?.festival.slug}`}>{d.upcoming[0]?.festival.name}</Link>.</p>}
          {d.todays.slice(0, 4).map((x) => <FestivalCard key={x.festival.slug} f={x.festival} date={x} />)}
        </div>
        {wish && (
          <div>
            <div className="mb-3 flex items-center justify-between"><h3 className="text-2xl">{t('Message of the day')}</h3><Button size="sm" variant="outline" onClick={shuffle} disabled={busy}><Shuffle />{t('Another one')}</Button></div>
            <div aria-live="polite" className="[&>article]:h-auto"><WishCard key={wish.id} w={wish} /></div>
          </div>
        )}
      </div>
    </Section>
  );
}
function Popular({ d }: { d: Data }) {
  const t = useT();
  const relative = useRelative();
  return (
    <Section id="popular" title={t('home.popular')} more="/wishes" moreLabel={t('common.seeAll')}>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {d.popular.map((f) => (
          <li key={f.slug} className="group relative overflow-hidden rounded-card text-white shadow-soft">
            <Picture f={f} className="absolute inset-0 h-full" />
            <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/50 to-black/5" />
            <div className="relative flex min-h-64 flex-col justify-end p-5">
              <h3 className="text-2xl"><Link to={f.wishesPath} className="after:absolute after:inset-0 after:content-['']">{f.name}</Link></h3>
              {f.wish && <p className="mt-1 line-clamp-3">{f.wish}</p>}
              <p className="mt-2 text-[.95rem] opacity-90">{t(f.wishCount === 1 ? '1 message' : '{n} messages', { n: f.wishCount })}{f.next && f.next.daysAway < 120 ? `, ${relative(f.next.daysAway).toLowerCase()}` : ''}</p>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
const GROUPS: [MessageGroup, string, string][] = [['latest', 'Latest', '/wishes?sort=newest'], ['shared', 'Most shared', '/wishes?sort=shared'], ['short', 'Short', '/wishes?category=short'], ['emotional', 'Emotional', '/wishes?category=emotional'], ['funny', 'Funny', '/wishes?category=funny']];
function Messages({ d }: { d: Data }) {
  const t = useT();
  const [group, setGroup] = useState<MessageGroup>('latest');
  return (
    <Section id="messages" title={t('home.messages')} more={GROUPS.find((g) => g[0] === group)![2]} moreLabel={t('common.seeAll')}>
      <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label={t('Kind of message')}>
        {GROUPS.map(([k, label]) => <Button key={k} size="sm" variant={k === group ? 'primary' : 'outline'} aria-pressed={k === group} onClick={() => setGroup(k)}>{t(label)}</Button>)}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{d.messages[group].map((w) => <WishCard key={w.id} w={w} />)}</div>
    </Section>
  );
}

export default function Home() {
  const d = useLoaderData() as Data;
  const t = useT();
  const site = useSite();
  const blocks: Record<string, () => React.ReactNode> = {
    today: () => <Today d={d} />,
    upcoming: () => <Garland d={d} />,
    popular: () => <Popular d={d} />,
    templates: () => <Section id="templates" title={t('home.templates')} more="/greeting-templates" moreLabel={t('common.seeAll')}><TemplateGrid items={d.templates} /></Section>,
    categories: () => (
      <Section id="categories" title={t('home.categories')}>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {d.categories.filter((c) => c.count > 0).map((c) => (
            <li key={c.slug} className="relative flex items-center gap-3 rounded-card border border-line bg-surface p-3 transition-colors hover:border-accent">
              <Picture f={c} className="size-14 rounded-xl sm:size-16" />
              <div className="min-w-0"><h3 className="font-sans leading-tight font-semibold"><Link to={`/festivals/category/${c.slug}`} className="after:absolute after:inset-0 after:content-['']">{t(c.name)}</Link></h3><p className="text-[.92rem] text-muted">{c.count}</p></div>
            </li>
          ))}
        </ul>
      </Section>
    ),
    calendar: () => <Section id="calendar" title={t('home.calendar')} more="/festival-calendar" moreLabel={t('common.seeAll')}><MonthGrid year={Number(d.today.slice(0, 4))} month={Number(d.today.slice(5, 7))} today={d.today} items={d.month} /></Section>,
    knowledge: () => (
      <Section id="knowledge" title={t('home.knowledge')} more="/about-festivals" moreLabel={t('common.seeAll')}>
        <div className="grid gap-x-8 gap-y-8 md:grid-cols-3">
          {d.stories.map((s) => (
            <article key={s.slug} className="relative">
              <Picture f={s} className="aspect-[16/9] rounded-card" />
              <h3 className="mt-3 text-2xl"><Link to={`/festivals/${s.slug}`} className="after:absolute after:inset-0 after:content-[''] hover:text-accent">{t('What {name} stands for', { name: s.name })}</Link></h3>
              <p className="mt-1 line-clamp-4 text-muted">{s.text}</p>
            </article>
          ))}
        </div>
        <ul className="mt-9 grid gap-x-8 border-t border-line md:grid-cols-3">
          {d.articles.map((a) => <li key={a.slug} className="relative border-b border-line py-5 md:border-0"><h3 className="text-xl"><Link to={`/articles/${a.slug}`} className="after:absolute after:inset-0 after:content-[''] hover:text-accent">{a.title}</Link></h3><p className="mt-1 text-muted">{a.summary}</p></li>)}
        </ul>
      </Section>
    ),
    messages: () => <Messages d={d} />,
  };
  return (
    <>
      <Hero d={d} />
      {site.home.filter((s) => s.visible).map((s, i) => <div key={s.id} className={cn(i % 2 === 1 && 'bg-tint')}>{blocks[s.id]?.()}</div>)}
      <Section title={t('Recently added')} className="pt-12">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{d.recent.map((f) => <FestivalCard key={f.slug} f={f} />)}</div>
      </Section>
    </>
  );
}
