import { monthRange, todayIn } from '@sendwish/calendar';
import type { HomeData, SiteInfo } from '@sendwish/shared';
import { translate, UI } from '@sendwish/content';
import { cached } from '../lib/cache';
import { config } from '../lib/config';
import { db } from '../lib/db';
import { mailEnabled } from '../lib/mail';
import { googleEnabled } from './accounts';
import { calendar, festivalNames, inCountry, listCategories, loadFestivals, nextDate, toCard, upcoming, type Place } from './festivals';
import { listTemplates, listWishes, wishOfTheDay } from './library';
import { getLanguages, getSettings, uiOverrides } from './site';

const POPULAR = ['diwali', 'holi', 'eid-ul-fitr', 'christmas', 'new-year', 'raksha-bandhan', 'independence-day-india', 'birthday'];

export const homeData = (place: Place, lang: string): Promise<HomeData> => {
  const today = todayIn(place.tz);
  return cached(`home:${lang}:${place.country}:${place.state}:${today}`, 120, async () => {
    const [from, to] = monthRange(Number(today.slice(0, 4)), Number(today.slice(5, 7)));
    const [festivals, names] = await Promise.all([loadFestivals(), festivalNames(lang)]);
    const group = (o: { sort?: string; categories?: string[] }) => listWishes({ ...o, skip: 0, take: 4, page: 1, uiLang: lang }).then((r) => r.items);
    const [todays, soon, templates, categories, month, articles, latest, shared, short, emotional, funny, counts, firstWishes, stories] = await Promise.all([
      calendar({ from: today, to: today, place, lang }), upcoming(place, lang, 24),
      listTemplates({ featured: true, skip: 0, take: 8, page: 1, uiLang: lang }), listCategories(), calendar({ from, to, place, lang }),
      db.contentPage.findMany({ where: { type: 'ARTICLE', isPublished: true }, orderBy: { createdAt: 'desc' }, take: lang === 'en' ? 3 : 0, select: { slug: true, title: true, summary: true } }),
      group({ sort: 'newest' }), group({ sort: 'shared' }), group({ categories: ['short'] }), group({ categories: ['emotional'] }), group({ categories: ['funny'] }),
      db.wish.groupBy({ by: ['festivalId'], where: { isPublished: true }, _count: true }),
      db.wish.findMany({ where: { isPublished: true, OR: [{ isFeatured: true, lang: 'en' }, { lang }], festival: { slug: { in: POPULAR } } }, distinct: ['festivalId', 'lang'], orderBy: [{ isFeatured: 'desc' }, { id: 'asc' }], select: { festivalId: true, text: true, lang: true } }),
      db.festivalHistory.findMany({ where: { section: 'SYMBOLS', lang: { in: ['en', lang] }, festival: { isPublished: true, isMajor: true } }, select: { festivalId: true, body: true, lang: true }, orderBy: { festivalId: 'asc' } }),
    ]);
    const next = soon.filter((i) => i.daysAway > 0);
    const daily = await wishOfTheDay(today, todays[0]?.festival.slug, lang) ?? (await wishOfTheDay(today, undefined, lang));
    const originals = stories.filter((s) => s.lang === 'en');
    const offset = Math.floor(Date.parse(today) / 86_400_000);
    return {
      today, todays, upcoming: next.slice(0, 8),
      popular: POPULAR.flatMap((slug) => {
        const f = festivals.find((x) => x.slug === slug);
        return f ? [{ ...toCard(f, names, nextDate(f, place, today)), wish: (firstWishes.find((w) => w.festivalId === f.id && w.lang === lang) ?? firstWishes.find((w) => w.festivalId === f.id))?.text ?? null, wishCount: counts.find((c) => c.festivalId === f.id)?._count ?? 0 }] : [];
      }),
      templates: templates.items, categories, month: month.map((m) => ({ date: m.date, endDate: m.endDate, slug: m.festival.slug, name: m.festival.name, palette: m.festival.palette })), articles,
      stories: originals.map((_, i) => originals[(i + offset) % originals.length]!).slice(0, 3).flatMap((s) => {
        const f = festivals.find((x) => x.id === s.festivalId);
        return f ? [{ slug: f.slug, name: names.get(`${f.id}:name`) ?? f.name, scene: f.scene, palette: f.palette, text: lang === 'en' ? s.body : (stories.find((x) => x.festivalId === f.id && x.lang === lang)?.body ?? names.get(`${f.id}:summary`) ?? s.body) }] : [];
      }),
      messages: { latest, shared, short, emotional, funny }, daily,
      recent: festivals.filter((f) => f.kind !== 'PERSONAL' && inCountry(f, place.country)).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).slice(0, 4).map((f) => toCard(f, names, nextDate(f, place, today))),
    };
  });
};

export async function siteInfo(lang: string): Promise<SiteInfo> {
  const [s, languages, strings] = await Promise.all([getSettings(), getLanguages(), uiOverrides(lang)]);
  const { seo, ...rest } = s;
  return { ...rest, strings: { ...UI.en, ...UI[lang], ...strings } as Record<string, string>, cardWords: Object.fromEntries(languages.map((l) => [l.code, { from: translate(l.code, 'greeting.from'), dear: translate(l.code, 'greeting.for', { name: '{name}' }) }])), indexing: seo.indexing, googleVerification: seo.googleVerification, bingVerification: seo.bingVerification, googleAnalytics: seo.googleAnalytics, pageSeo: seo.pages[lang] ?? {}, languages: languages.map((l) => ({ code: l.code, name: l.name, nativeName: l.nativeName, isReviewed: l.isReviewed, isIndexed: l.isIndexed })), google: googleEnabled, mail: mailEnabled, pushKey: config.VAPID_PUBLIC_KEY ?? null, url: config.PUBLIC_URL };
}
