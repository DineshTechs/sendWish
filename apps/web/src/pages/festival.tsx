import type { FestivalDetail, Paged, TemplateItem, WishItem } from '@sendwish/shared';
import { googleCalendarUrl } from '@sendwish/calendar/browser';
import { getPalette } from '@sendwish/templates';
import { BellRing, CalendarPlus, Download } from 'lucide-react';
import { Link, useLoaderData } from 'react-router';
import { Crumbs, Section } from '@/components/bits';
import { Countdown } from '@/components/countdown';
import { Confidence, Pictures, pictureUrl } from '@/components/festival-card';
import { TemplateGrid } from '@/components/template-card';
import { Button } from '@/components/ui/button';
import { WishCard } from '@/components/wish-card';
import { load, withQuery, type Loader } from '@/lib/api';
import { DateText, formatDate, regionName, Rich, useAddress, useLocale, useRelative, useT } from '@/lib/i18n';
import { countryName, stateName } from '@/lib/places';
import { getPrefs } from '@/lib/prefs';
import { crumbsLd, type MetaFn } from '@/lib/seo';

export async function loader(args: Loader) {
  const slug = args.params.slug!;
  const [f, wishes, templates] = await Promise.all([load<FestivalDetail>(args, `/festivals/${slug}`), load<Paged<WishItem>>(args, '/wishes', { festival: slug }), load<Paged<TemplateItem>>(args, '/templates', { festival: slug })]);
  return { f, wishes: wishes.items.slice(0, 6), templates: templates.items.slice(0, 4), prefs: getPrefs(args.request) };
}
type Data = Awaited<ReturnType<typeof loader>>;
export const meta: MetaFn<Data> = ({ data: { f }, address, site, t, lang }) => {
  const when = f.next ? formatDate(f.next.date, 'long', lang) : '';
  return {
    title: (lang === 'en' ? f.seoTitle : null) ?? (f.next && f.kind !== 'PERSONAL' ? t('{name} {year}: date, wishes and greeting cards', { name: f.name, year: f.next.date.slice(0, 4) }) : t('{name}: wishes and greeting cards', { name: f.name })),
    description: (lang === 'en' ? f.seoDescription : null) ?? `${f.summary}${when ? ` ${f.name}: ${when}.` : ''}`, langs: f.langs, image: `/og/festival/${f.slug}.jpg${lang === 'en' ? '' : `?lang=${lang}`}`, type: 'article',
    jsonLd: [
      crumbsLd([[t('nav.home'), '/'], [t('nav.festivals'), '/festivals'], [f.name, `/festivals/${f.slug}`]], address),
      { '@type': 'Article', headline: f.name, description: f.summary, image: [site.url + pictureUrl(f.slug, lang), `${site.url}/og/festival/${f.slug}.jpg`], dateModified: f.updatedAt, mainEntityOfPage: address(`/festivals/${f.slug}`), publisher: { '@type': 'Organization', name: site.siteName, logo: `${site.url}/icon-512.png` }, citation: f.sources.map((s) => s.url) },
    ],
  };
};
const TITLES: Record<string, string> = { HISTORY: 'History', ORIGIN: 'Origin', WHY: 'Why it is celebrated', SIGNIFICANCE: 'Significance', TRADITIONS: 'Traditions and customs', CELEBRATION: 'How people celebrate', FOOD: 'Food', SYMBOLS: 'Symbols', REGIONAL: 'Around the regions' };
const SYSTEMS: Record<string, string> = { GREGORIAN: 'Gregorian calendar', HINDU_LUNAR: 'Hindu lunar calendar', HINDU_SOLAR: 'Hindu solar calendar', HIJRI: 'Hijri (Islamic) calendar', CHINESE: 'Chinese calendar', HEBREW: 'Hebrew calendar', PERSIAN: 'Persian calendar', CHRISTIAN: 'Christian calendar', TIBETAN: 'Tibetan calendar', NONE: '' };

export default function Festival() {
  const { f, wishes, templates, prefs } = useLoaderData() as Data;
  const t = useT();
  const { lang } = useLocale();
  const relative = useRelative();
  const address = useAddress();
  const p = getPalette(f.palette);
  // The other names are in English letters, so they appear on the English page only.
  const altNames = lang === 'en' ? f.altNames.filter((n) => !n.startsWith(f.name)) : [];
  const future = f.upcoming.filter((u) => u.daysAway >= 0);
  const where = [prefs.state && prefs.country === 'IN' ? t(stateName(prefs.state)) : '', regionName(prefs.country, lang, countryName(prefs.country))].filter(Boolean).join(', ');
  const ics = (extra: Record<string, string | number> = {}) => withQuery(`/api/v1/festivals/${f.slug}.ics`, { country: prefs.country, state: prefs.state, tz: prefs.tz, ...extra });
  return (
    <article>
      <header className="text-white" style={{ background: `linear-gradient(120deg, ${p.bg[0]}, ${p.bg[1]} 70%, ${p.bg[1]})` }}>
        <div className="wrap grid items-center gap-8 py-8 md:grid-cols-[1.25fr_1fr] md:py-12">
          <div className="[&_nav_a]:text-white/85 [&_nav_a:hover]:text-white [&_nav_ol]:text-white/85 [&_nav_span]:text-white">
            <Crumbs items={[[t('nav.home'), '/'], [t('nav.festivals'), '/festivals'], [f.name]]} />
            <h1 className="mt-3 text-[clamp(2.6rem,7vw,4.5rem)]" style={{ color: p.glow }}>{f.name}</h1>
            {altNames.length > 0 && <p className="mt-1 opacity-85">{t('Also called {names}', { names: altNames.join(', ') })}</p>}
            <p className="mt-4 max-w-[52ch] text-xl">{f.summary}</p>
            {f.next && (
              <div className="mt-6 flex flex-wrap items-end gap-x-9 gap-y-4">
                <p><span className="block opacity-85">{relative(f.next.daysAway)}</span><DateText date={f.next.date} end={f.next.endDate} style="medium" className="text-2xl font-semibold" /></p>
                {f.next.daysAway > 0 && <Countdown date={f.next.date} tz={prefs.tz} />}
              </div>
            )}
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-white text-[#2a1033] hover:bg-white/90"><Link to={`/create?festival=${f.slug}`}>{f.kind === 'PERSONAL' ? t('Make a card') : t('common.createWish')}</Link></Button>
              <Button asChild size="lg" variant="outline" className="border-white/50 bg-transparent text-white hover:border-white hover:text-white"><Link to={f.wishesPath}>{f.wishCount} {t('nav.wishes').toLowerCase()}</Link></Button>
            </div>
          </div>
          <img src={f.image ?? pictureUrl(f.slug, lang)} alt={`${f.greeting}: ${t('{name} pictures', { name: f.name })}`} width={1200} height={900} fetchPriority="high" className="aspect-[4/3] w-full rounded-3xl bg-black/10 object-cover" />
        </div>
      </header>

      <div className="wrap grid gap-x-14 gap-y-10 py-10 lg:grid-cols-[1fr_21rem]">
        <div className="max-w-[68ch] text-[1.13rem]">
          {f.reviewStatus !== 'REVIEWED' && f.sections.length > 0 && <p className="mb-6 rounded-xl border border-line bg-tint px-4 py-3 text-base text-muted">{t('An editor has not reviewed this page yet. The sources are listed below, so you can check them.')}</p>}
          {lang !== 'en' && f.sections.some((s) => s.lang !== lang) && <p className="mb-6 text-base text-muted">{t('The story below is available in English for now.')}</p>}
          {f.description && <p className="text-xl">{f.description}</p>}
          {f.sections.map((s) => <section key={s.section} id={s.section.toLowerCase()} className="mt-9" lang={s.lang === lang ? undefined : s.lang} dir={s.lang === lang ? undefined : 'ltr'}><h2 className="text-3xl"><span lang={lang}>{t(TITLES[s.section]!)}</span></h2>{s.body.split(/\n{2,}/).map((x, i) => <p key={i} className="mt-2.5">{x}</p>)}</section>)}
          {f.sources.length > 0 && <section className="mt-10 border-t border-line pt-6"><h2 className="text-2xl">{t('Sources')}</h2><ul className="mt-2 list-disc ps-5 text-base">{f.sources.map((s) => <li key={s.url} className="py-0.5"><a className="link" href={s.url} target="_blank" rel="noopener">{s.title}</a>, {s.publisher}</li>)}</ul><p className="mt-3 text-base text-muted"><Rich text={t('Seen a mistake? <a>Tell us</a>.')} link={(x) => <Link to="/contact" className="link">{x}</Link>} /></p></section>}
        </div>
        <aside className="space-y-8 lg:sticky lg:top-24 lg:self-start">
          {future.length > 0 && (
            <section aria-labelledby="dates">
              <h2 id="dates" className="text-2xl">{t('When is {name}?', { name: f.name })}</h2>
              <p className="text-muted">{where}. <Link to="/festival-calendar#place" className="link">{t('Change')}</Link></p>
              <ul className="mt-3 divide-y divide-line border-y border-line">
                {future.map((u) => <li key={u.date} className="flex flex-wrap items-center justify-between gap-2 py-2.5"><DateText date={u.date} end={u.endDate} style="medium" className="font-semibold" /><Confidence date={u} />{(u.note || u.source) && <p className="w-full text-[.95rem] text-muted">{u.note} {u.source && <>{t('Source')}: {u.sourceUrl ? <a className="link" href={u.sourceUrl} target="_blank" rel="noopener">{u.source}</a> : u.source}</>}</p>}</li>)}
              </ul>
              {(f.dateMethod || SYSTEMS[f.calendarSystem]) && <p className="mt-3 text-[.98rem] text-muted">{t(SYSTEMS[f.calendarSystem] ?? '')}. {f.dateMethod}</p>}
              {f.calendarSystem === 'HIJRI' && <p className="mt-2 text-[.98rem] text-muted">{t('These are expected dates. The actual day depends on the sighting of the moon where you are.')}</p>}
              <div className="no-print mt-4 grid gap-2">
                <Button asChild variant="outline"><a target="_blank" rel="noopener" href={googleCalendarUrl({ uid: f.slug, title: f.name, description: f.summary, url: address(`/festivals/${f.slug}`), start: future[0]!.date, end: future[0]!.endDate })}><CalendarPlus />{t('Add to Google Calendar')}</a></Button>
                <Button asChild variant="outline"><a href={ics({ remind: 1, date: future[0]!.date })} download><BellRing />{t('Remind me a day before')}</a></Button>
                <Button asChild variant="outline"><a href={ics()} download><Download />{t('All dates as a calendar file')}</a></Button>
              </div>
            </section>
          )}
          {f.regions.length > 0 && <section aria-labelledby="regions"><h2 id="regions" className="text-2xl">{t('By region')}</h2><ul className="mt-2 space-y-2.5">{f.regions.map((r) => <li key={r.country + r.state}><strong>{r.state && r.country === 'IN' ? t(stateName(r.state)) : regionName(r.country, lang, countryName(r.country))}</strong>{r.localName && `: ${r.localName}`}{r.note && <span className="block text-[.98rem] text-muted">{r.note}</span>}</li>)}</ul></section>}
          {f.tradition && <p><strong>{t('Tradition')}:</strong> {t(f.category.name)}</p>}
        </aside>
      </div>
      {f.templateCount > 0 && <Section id="pictures" title={t('{name} pictures', { name: f.name })} className="no-print"><Pictures f={f} count={f.templateCount} /></Section>}
      {templates.length > 0 && <Section id="cards" title={t('{name} cards', { name: f.name })} more={`/greeting-templates/${f.slug}`} moreLabel={t('common.seeAll')} className="no-print"><TemplateGrid items={templates} /></Section>}
      {wishes.length > 0 && <Section id="wishes" title={t('{name} wishes', { name: f.name })} more={f.wishesPath} moreLabel={t('common.seeAll')} className="no-print"><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{wishes.map((w) => <WishCard key={w.id} w={w} festival={false} />)}</div></Section>}
    </article>
  );
}
