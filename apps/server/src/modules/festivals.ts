import { addDays, computeDates, daysBetween, isTimeZone, todayIn, type DateRule, type IsoDate } from '@sendwish/calendar';
import { regionText } from '@sendwish/content';
import { LANGUAGE_CODES } from '@sendwish/shared';
import type { CalendarItem, DateInfo, FestivalCard, FestivalDetail } from '@sendwish/shared';
import { cached } from '../lib/cache';
import { db, isoDay } from '../lib/db';
import { notFound, str } from '../lib/http';
import { storage } from '../lib/storage';

export interface Place { country: string; state: string; tz: string }
export function placeFrom(q: Record<string, unknown>): Place {
  const country = str(q.country, 2).toUpperCase();
  const state = str(q.state, 3).toUpperCase();
  const tz = str(q.tz, 60);
  return { country: /^[A-Z]{2}$/.test(country) ? country : 'IN', state: /^[A-Z]{2,3}$/.test(state) ? state : '', tz: tz && isTimeZone(tz) ? tz : 'Asia/Kolkata' };
}

/** Pages with fewer messages stay reachable but are not offered to search engines. */
export const WISHES_TO_INDEX = 4;
const include = { category: true, categories: true, regions: true, image: true } as const;
export const loadFestivals = () =>
  cached('festivals', 300, async () => {
    const [festivals, dates, ready, wishes] = await Promise.all([db.festival.findMany({ where: { isPublished: true }, include, orderBy: [{ importance: 'desc' }, { name: 'asc' }] }), db.festivalDate.findMany(),
      db.translation.findMany({ where: { entityType: 'festival', field: { in: ['name', 'summary'] } }, select: { entityId: true, lang: true } }), db.wish.groupBy({ by: ['festivalId', 'lang'], where: { isPublished: true }, _count: true })]);
    const fields = new Map<string, number>();
    for (const r of ready) fields.set(`${r.entityId}:${r.lang}`, (fields.get(`${r.entityId}:${r.lang}`) ?? 0) + 1);
    const byFestival = Map.groupBy(dates, (d) => d.festivalId);
    return festivals.map((f) => {
      const langs = LANGUAGE_CODES.filter((l) => fields.get(`${f.id}:${l}`) === 2);
      return { ...f, dates: byFestival.get(f.id) ?? [], langs, wishLangs: langs.filter((l) => wishes.some((w) => w.festivalId === f.id && w.lang === l && w._count >= WISHES_TO_INDEX)) };
    });
  });
export type LoadedFestival = Awaited<ReturnType<typeof loadFestivals>>[number];

const ruleCache = new Map<string, ReturnType<typeof computeDates>>();
function computed(rule: DateRule, year: number) {
  const key = `${year}${JSON.stringify(rule)}`;
  let hit = ruleCache.get(key);
  if (!hit) {
    if (ruleCache.size > 20_000) ruleCache.clear();
    ruleCache.set(key, (hit = computeDates(rule, year)));
  }
  return hit;
}

type Dated = Omit<DateInfo, 'daysAway'>;
/** Dates of a festival in one year for one place. A verified entry for the state, the country or everywhere beats the calculation. */
export function datesInYear(f: Pick<LoadedFestival, 'dates' | 'dateRule' | 'regions' | 'durationDays'>, year: number, place: Pick<Place, 'country' | 'state'>): Dated[] {
  const keys = [place.state && `${place.country}-${place.state}`, place.country, ''].filter((k, i, a): k is string => typeof k === 'string' && a.indexOf(k) === i);
  for (const key of keys) {
    const entered = f.dates.filter((d) => d.year === year && d.region === key);
    if (entered.length) {
      return entered.map((d) => {
        const date = isoDay(d.date);
        return { date, endDate: d.endDate ? isoDay(d.endDate) : addDays(date, f.durationDays - 1), confidence: d.confidence, source: d.source, sourceUrl: d.sourceUrl, note: d.note };
      });
    }
  }
  if (!f.dateRule) return [];
  const region = f.regions.find((r) => r.country === place.country && r.state !== '' && r.state === place.state && r.dateOffset !== 0) ?? f.regions.find((r) => r.country === place.country && r.state === '');
  const offset = region?.dateOffset ?? 0;
  const years = offset === 0 ? [year] : [year - 1, year, year + 1];
  return years.flatMap((y) => computed(f.dateRule as unknown as DateRule, y)).map((o) => {
    const date = addDays(o.date, offset);
    return { date, endDate: addDays(date, f.durationDays - 1), confidence: o.confidence };
  }).filter((o) => o.date.startsWith(`${year}-`));
}

export function nextDate(f: LoadedFestival, place: Place, today = todayIn(place.tz)): DateInfo | null {
  const year = Number(today.slice(0, 4));
  const all = [year - 1, year, year + 1, year + 2].flatMap((y) => datesInYear(f, y, place)).sort((a, b) => a.date.localeCompare(b.date));
  const next = all.find((d) => d.endDate >= today);
  return next ? { ...next, daysAway: Math.max(0, daysBetween(today, next.date)) } : null;
}

type Names = Map<string, string>;
/** Translated festival fields for a language, keyed "festivalId:field". */
export const festivalNames = (lang: string): Promise<Names> =>
  lang === 'en' ? Promise.resolve(new Map()) : cached(`names:${lang}`, 300, async () => {
    const rows = await db.translation.findMany({ where: { lang, entityType: 'festival' } });
    return new Map(rows.map((r) => [`${r.entityId}:${r.field}`, r.value]));
  });

export function toCard(f: LoadedFestival, names: Names, next: DateInfo | null): FestivalCard {
  return {
    slug: f.slug, langs: f.langs, name: names.get(`${f.id}:name`) ?? f.name, greeting: names.get(`${f.id}:greeting`) ?? f.greeting, summary: names.get(`${f.id}:summary`) ?? f.summary,
    kind: f.kind, category: { slug: f.category.slug, name: f.category.name }, tradition: f.tradition, countries: f.countries, scene: f.scene, palette: f.palette,
    image: f.image ? storage.url(f.image.key) : null, wishesPath: f.wishesPath, isMajor: f.isMajor, next,
  };
}

export interface CalendarFilter { from: IsoDate; to: IsoDate; place: Place; lang: string; category?: string; q?: string; everywhere?: boolean }
export const inCountry = (f: Pick<LoadedFestival, 'countries'>, country: string) => f.countries.length === 0 || f.countries.includes(country);
const matches = (f: LoadedFestival, names: Names, q: string) => {
  const needle = q.toLowerCase();
  return [f.name, names.get(`${f.id}:name`) ?? '', ...f.altNames, f.tradition ?? '', ...f.regions.map((r) => r.localName ?? '')].some((s) => s.toLowerCase().includes(needle));
};

export async function calendar(filter: CalendarFilter): Promise<CalendarItem[]> {
  const [festivals, names] = await Promise.all([loadFestivals(), festivalNames(filter.lang)]);
  const today = todayIn(filter.place.tz);
  const items: CalendarItem[] = [];
  for (const f of festivals) {
    if (f.kind === 'PERSONAL') continue;
    if (filter.category && !f.categories.some((c) => c.slug === filter.category)) continue;
    if (!filter.everywhere && !inCountry(f, filter.place.country)) continue;
    if (filter.q && !matches(f, names, filter.q)) continue;
    for (let y = Number(filter.from.slice(0, 4)) - 1; y <= Number(filter.to.slice(0, 4)); y++) {
      for (const d of datesInYear(f, y, filter.place)) {
        if (d.endDate < filter.from || d.date > filter.to) continue;
        const info = { ...d, daysAway: daysBetween(today, d.date) };
        items.push({ ...info, festival: toCard(f, names, info) });
      }
    }
  }
  const rank = new Map(festivals.map((f, i) => [f.slug, i]));
  return items.sort((a, b) => a.date.localeCompare(b.date) || rank.get(a.festival.slug)! - rank.get(b.festival.slug)!);
}

export async function upcoming(place: Place, lang: string, limit: number, days = 400): Promise<CalendarItem[]> {
  const today = todayIn(place.tz);
  return (await calendar({ from: today, to: addDays(today, days), place, lang })).slice(0, limit);
}

export async function listFestivals(o: { place: Place; lang: string; category?: string; kind?: string; q?: string }): Promise<FestivalCard[]> {
  const [festivals, names] = await Promise.all([loadFestivals(), festivalNames(o.lang)]);
  return festivals
    .filter((f) => (!o.category || f.categories.some((c) => c.slug === o.category)) && (!o.kind || f.kind === o.kind) && (!o.q || matches(f, names, o.q)))
    .map((f) => toCard(f, names, nextDate(f, o.place)));
}

export async function festivalDetail(slug: string, place: Place, lang: string): Promise<FestivalDetail> {
  const f = (await loadFestivals()).find((x) => x.slug === slug);
  if (!f) throw notFound('Festival');
  const [names, info, sources, templateCount, wishCount] = await Promise.all([
    festivalNames(lang),
    db.festivalHistory.findMany({ where: { festivalId: f.id, lang: { in: ['en', lang] } } }),
    db.festivalSource.findMany({ where: { festivalId: f.id }, orderBy: { title: 'asc' } }),
    db.greetingTemplate.count({ where: { festivalId: f.id, isActive: true } }),
    db.wish.count({ where: { festivalId: f.id, isPublished: true } }),
  ]);
  const order = ['HISTORY', 'ORIGIN', 'WHY', 'SIGNIFICANCE', 'TRADITIONS', 'CELEBRATION', 'FOOD', 'SYMBOLS', 'REGIONAL'];
  const sections = order.flatMap((section) => {
    const s = info.find((i) => i.section === section && i.lang === lang) ?? info.find((i) => i.section === section && i.lang === 'en');
    return s ? [{ section, body: s.body, lang: s.lang }] : [];
  });
  const today = todayIn(place.tz);
  const year = Number(today.slice(0, 4));
  return {
    ...toCard(f, names, nextDate(f, place, today)),
    wishLangs: f.wishLangs, altNames: f.altNames, description: names.get(`${f.id}:description`) ?? f.description, calendarSystem: f.calendarSystem, dateMethod: names.get(`${f.id}:dateMethod`) ?? (lang === 'en' ? f.dateMethod : ''), languages: f.languages,
    reviewStatus: f.reviewStatus, reviewedAt: f.reviewedAt?.toISOString() ?? null, seoTitle: f.seoTitle, seoDescription: f.seoDescription, updatedAt: f.updatedAt.toISOString(), sections,
    regions: f.regions.map((r) => ({ country: r.country, state: r.state, localName: regionText(r.localName, lang), note: regionText(r.note, lang), dateOffset: r.dateOffset })),
    sources: sources.map((s) => ({ title: s.title, publisher: s.publisher, url: s.url })),
    upcoming: [0, 1, 2, 3, 4].flatMap((i) => datesInYear(f, year + i, place).map((d) => ({ ...d, year: year + i, daysAway: daysBetween(today, d.date) }))),
    templateCount, wishCount,
  };
}

export const listCategories = () =>
  cached('categories', 300, async () => {
    const festivals = await loadFestivals();
    const rows = await db.festivalCategory.findMany({ orderBy: { sortOrder: 'asc' } });
    return rows.map((c) => {
      const members = festivals.filter((f) => f.categories.some((x) => x.id === c.id));
      return { slug: c.slug, name: c.name, description: c.description, count: members.length, scene: members[0]?.scene ?? 'lights', palette: members[0]?.palette ?? 'marigold' };
    });
  });
