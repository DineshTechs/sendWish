import { memeCaption } from '@sendwish/content';
import type { Paged, TemplateItem, WishGroup, WishItem } from '@sendwish/shared';
import { cached } from '../lib/cache';
import { db, Prisma } from '../lib/db';
import { notFound } from '../lib/http';
import { storage } from '../lib/storage';
import { festivalNames, loadFestivals, nextDate, toCard, type Place } from './festivals';

const wishInclude = { festival: { select: { id: true, slug: true, name: true, scene: true, palette: true, wishesPath: true } }, categories: { orderBy: { sortOrder: 'asc' } }, translations: true } as const;
type WishRow = Prisma.WishGetPayload<{ include: typeof wishInclude }>;

const toWish = (w: WishRow, names: Map<string, string>, lang?: string): WishItem => {
  const t = lang && lang !== w.lang ? w.translations.find((x) => x.lang === lang && x.status === 'REVIEWED') : undefined;
  const { id, ...festival } = w.festival;
  return { id: w.id, text: t?.text ?? w.text, lang: t?.lang ?? w.lang, festival: { ...festival, name: names.get(`${id}:name`) ?? festival.name }, categories: w.categories.map((c) => ({ slug: c.slug, name: c.name, kind: c.kind })), uses: w.copyCount + w.shareCount + w.useCount };
};

export interface WishQuery { festival?: string; lang?: string; categories?: string[]; q?: string; sort?: string; ids?: string[]; skip: number; take: number; page: number; uiLang: string; place?: Place }

/** Festivals in the order in which they come next, then occasions that have no date. */
export async function byNextDate(place: Place) {
  const festivals = (await loadFestivals()).map((f) => ({ f, next: f.kind === 'PERSONAL' ? null : nextDate(f, place) }));
  return festivals.sort((a, b) => (a.next && b.next ? a.next.date.localeCompare(b.next.date) : Number(b.next !== null) - Number(a.next !== null)) || b.f.importance - a.f.importance);
}

const popular = { isFeatured: true, shareCount: true, useCount: true, copyCount: true, createdAt: true } as const;
type Popular = Prisma.WishGetPayload<{ select: typeof popular }>;
const morePopular = (a: Popular, b: Popular) => Number(b.isFeatured) - Number(a.isFeatured) || b.shareCount - a.shareCount || b.useCount - a.useCount || b.copyCount - a.copyCount || a.createdAt.getTime() - b.createdAt.getTime();
const fullWishes = async (ids: string[]) => {
  const rows = new Map((await db.wish.findMany({ where: { id: { in: ids } }, include: wishInclude })).map((w) => [w.id, w]));
  return ids.flatMap((id) => rows.get(id) ?? []);
};

/** A few messages for each occasion, the nearest occasion first. */
export async function wishesByDate(o: { place: Place; uiLang: string; page: number; skip: number; take: number; each?: number }): Promise<Paged<WishGroup>> {
  const [order, names, all] = await Promise.all([byNextDate(o.place), festivalNames(o.uiLang), db.wish.findMany({ where: { isPublished: true, festival: { isPublished: true } }, select: { id: true, festivalId: true, lang: true, ...popular } })]);
  const wishes = Map.groupBy(all, (w) => w.festivalId);
  const groups = order.filter(({ f }) => wishes.has(f.id));
  // The language of the page first, then English, then the others.
  const rank = (l: string) => (l === o.uiLang ? 0 : l === 'en' ? 1 : 2);
  const shown = groups.slice(o.skip, o.skip + o.take).map(({ f, next }) => {
    const own = wishes.get(f.id)!;
    return { f, next, total: own.length, ids: own.sort((a, b) => rank(a.lang) - rank(b.lang) || morePopular(a, b) || a.id.localeCompare(b.id)).slice(0, o.each ?? 3).map((w) => w.id) };
  });
  const rows = new Map((await fullWishes(shown.flatMap((s) => s.ids))).map((w) => [w.id, w]));
  return { items: shown.map((s) => ({ festival: toCard(s.f, names, s.next), total: s.total, wishes: s.ids.flatMap((id) => { const w = rows.get(id); return w ? [toWish(w, names)] : []; }) })), total: groups.length, page: o.page, pages: Math.max(1, Math.ceil(groups.length / o.take)) };
}

export async function listWishes(o: WishQuery): Promise<Paged<WishItem>> {
  const where: Prisma.WishWhereInput = {
    isPublished: true, festival: { isPublished: true, ...(o.festival ? { slug: o.festival } : {}) },
    ...(o.ids ? { id: { in: o.ids } } : {}),
    AND: [
      ...(o.categories ?? []).map((slug): Prisma.WishWhereInput => ({ categories: { some: { slug } } })),
      ...(o.lang ? [{ OR: [{ lang: o.lang }, { translations: { some: { lang: o.lang, status: 'REVIEWED' as const } } }] }] : []),
      ...(o.q ? [{ OR: [{ text: { contains: o.q, mode: 'insensitive' as const } }, { festival: { name: { contains: o.q, mode: 'insensitive' as const } } }] }] : []),
    ],
  };
  const orderBy: Prisma.WishOrderByWithRelationInput[] =
    o.sort === 'newest' ? [{ createdAt: 'desc' }, { id: 'asc' }] : o.sort === 'shared' ? [{ shareCount: 'desc' }, { copyCount: 'desc' }, { id: 'asc' }] : [{ isFeatured: 'desc' }, { shareCount: 'desc' }, { useCount: 'desc' }, { copyCount: 'desc' }, { festival: { importance: 'desc' } }, { createdAt: 'asc' }, { id: 'asc' }];
  if (o.place && !o.festival && !o.ids && !['newest', 'shared', 'popular'].includes(o.sort ?? '')) {
    const [order, names, all] = await Promise.all([byNextDate(o.place), festivalNames(o.uiLang), db.wish.findMany({ where, select: { id: true, festivalId: true, lang: true, ...popular } })]);
    const rank = new Map(order.map(({ f }, i) => [f.id, i]));
    const other = (l: string) => Number(l !== o.uiLang);
    all.sort((a, b) => (rank.get(a.festivalId) ?? 1e6) - (rank.get(b.festivalId) ?? 1e6) || other(a.lang) - other(b.lang) || morePopular(a, b) || a.id.localeCompare(b.id));
    const rows = await fullWishes(all.slice(o.skip, o.skip + o.take).map((w) => w.id));
    return { items: rows.map((w) => toWish(w, names, o.lang)), total: all.length, page: o.page, pages: Math.max(1, Math.ceil(all.length / o.take)) };
  }
  // Without a chosen language, messages in the language of the site come first and the others follow.
  const split = !o.lang && o.uiLang !== 'en' && !o.ids;
  const own = { ...where, lang: o.uiLang };
  const [ownTotal, total, names] = await Promise.all([split ? db.wish.count({ where: own }) : 0, db.wish.count({ where }), festivalNames(o.uiLang)]);
  const find = (w: Prisma.WishWhereInput, skip: number, take: number) => (take > 0 ? db.wish.findMany({ where: w, include: wishInclude, orderBy, skip, take }) : []);
  const first = Math.max(0, Math.min(o.take, ownTotal - o.skip));
  const rows = split
    ? [...(await find(own, o.skip, first)), ...(await find({ ...where, NOT: { lang: o.uiLang } }, Math.max(0, o.skip - ownTotal), o.take - first))]
    : await find(where, o.skip, o.take);
  return { items: rows.map((w) => toWish(w, names, o.lang)), total, page: o.page, pages: Math.max(1, Math.ceil(total / o.take)) };
}

export async function randomWish(festival: string | undefined, lang: string, exclude: string | undefined, uiLang: string): Promise<WishItem> {
  const where: Prisma.WishWhereInput = { isPublished: true, lang, festival: { isPublished: true, ...(festival ? { slug: festival } : {}) }, ...(exclude ? { id: { not: exclude } } : {}) };
  const count = await db.wish.count({ where });
  if (!count && lang !== 'en') return randomWish(festival, 'en', exclude, uiLang);
  if (!count) throw notFound('Wish');
  const w = await db.wish.findFirst({ where, include: wishInclude, orderBy: { id: 'asc' }, skip: Math.floor(Math.random() * count) });
  if (!w) throw notFound('Wish');
  return toWish(w, await festivalNames(uiLang));
}

/** The same wish for everybody on a given day. */
export async function wishOfTheDay(date: string, festival: string | undefined, uiLang: string, lang = uiLang): Promise<WishItem | null> {
  const where: Prisma.WishWhereInput = { isPublished: true, lang, festival: { slug: festival ?? 'good-morning' } };
  const count = await db.wish.count({ where });
  if (!count) return lang === 'en' ? null : wishOfTheDay(date, festival, uiLang, 'en');
  const w = await db.wish.findFirst({ where, include: wishInclude, orderBy: { id: 'asc' }, skip: Math.floor(Date.parse(date) / 86_400_000) % count });
  return w && toWish(w, await festivalNames(uiLang));
}

export async function relatedWishes(id: string, uiLang: string) {
  const w = await db.wish.findUnique({ where: { id }, include: { categories: true } });
  if (!w) throw notFound('Wish');
  const rows = await db.wish.findMany({ where: { id: { not: id }, isPublished: true, lang: w.lang, categories: { some: { id: { in: w.categories.map((c) => c.id) } } }, festivalId: w.festivalId }, include: wishInclude, take: 6, orderBy: [{ shareCount: 'desc' }, { id: 'asc' }] });
  const names = await festivalNames(uiLang);
  return rows.map((r) => toWish(r, names));
}

export const wishCategories = () => cached('wishcats', 300, () => db.wishCategory.findMany({ orderBy: { sortOrder: 'asc' }, select: { slug: true, name: true, kind: true } }));
export const templateStyles = () => cached('styles', 300, () => db.templateCategory.findMany({ orderBy: { sortOrder: 'asc' }, select: { slug: true, name: true } }));

const templateInclude = (uiLang: string) => ({ category: true, background: true, festival: { select: { id: true, slug: true, name: true, greeting: true, summary: true, wishes: { where: { isPublished: true, lang: { in: ['en', uiLang] as string[] }, categories: { some: { slug: 'short' } } }, orderBy: { createdAt: 'asc' as const }, select: { text: true, lang: true } } } } }) as const;
type TemplateRow = Prisma.GreetingTemplateGetPayload<{ include: ReturnType<typeof templateInclude> }>;
const toTemplate = (t: TemplateRow, names: Map<string, string>, uiLang: string): TemplateItem => ({
  slug: t.slug, name: t.name, type: t.type, style: { slug: t.category.slug, name: t.category.name },
  festival: t.festival && { slug: t.festival.slug, name: names.get(`${t.festival.id}:name`) ?? t.festival.name, greeting: names.get(`${t.festival.id}:greeting`) ?? t.festival.greeting },
  design: t.design as unknown as TemplateItem['design'], backgroundUrl: t.background ? storage.url(t.background.key) : null, sample: (t.festival?.wishes.find((w) => w.lang === uiLang) ?? t.festival?.wishes[0])?.text ?? '', uses: t.useCount, caption: memeCaption(t.slug, uiLang),
});

export async function listTemplates(o: { festival?: string; style?: string; featured?: boolean; lang?: string; slugs?: string[]; skip: number; take: number; page: number; uiLang: string }): Promise<Paged<TemplateItem>> {
  const where: Prisma.GreetingTemplateWhereInput = {
    isActive: true, ...(o.slugs ? { slug: { in: o.slugs } } : {}), ...(o.style ? { category: { slug: o.style } } : {}), ...(o.featured ? { isFeatured: true } : {}),
    // Templates without a festival suit every occasion.
    AND: [{ OR: [{ festivalId: null }, { festival: { isPublished: true } }] }, ...(o.festival ? [{ OR: [{ festival: { slug: o.festival } }, { festivalId: null }] }] : []), ...(o.lang ? [{ OR: [{ languages: { isEmpty: true } }, { languages: { has: o.lang } }] }] : [])],
  };
  const orderBy: Prisma.GreetingTemplateOrderByWithRelationInput[] = o.festival ? [{ sortOrder: 'asc' }, { slug: 'asc' }] : [{ isFeatured: 'desc' }, { useCount: 'desc' }, { festival: { importance: 'desc' } }, { slug: 'asc' }];
  const [rows, total, names] = await Promise.all([db.greetingTemplate.findMany({ where, include: templateInclude(o.uiLang), orderBy, skip: o.skip, take: o.take }), db.greetingTemplate.count({ where }), festivalNames(o.uiLang)]);
  return { items: rows.map((t) => toTemplate(t, names, o.uiLang)), total, page: o.page, pages: Math.max(1, Math.ceil(total / o.take)) };
}
/** One of the ready pictures of a festival: a card design with a short message and no sender. */
export async function pictureCard(slug: string, index: number, lang: string) {
  const f = await db.festival.findFirst({ where: { slug, isPublished: true }, select: { id: true, name: true, greeting: true } });
  const t = f && (await db.greetingTemplate.findFirst({ where: { festivalId: f.id, isActive: true, category: { slug: { not: 'meme' } } }, include: { background: true }, orderBy: [{ sortOrder: 'asc' }, { slug: 'asc' }], skip: index }));
  if (!f || !t) throw notFound('Picture');
  const short = (l: string) => db.wish.findMany({ where: { festivalId: f.id, isPublished: true, lang: l }, orderBy: [{ createdAt: 'asc' }, { id: 'asc' }], select: { text: true } });
  const own = await short(lang);
  const from = own.length || lang === 'en' ? own : await short('en');
  const texts = from.map((w) => w.text).filter((x) => x.length < 170);
  const names = await festivalNames(lang);
  const message = texts[index % Math.max(1, texts.length)] ?? '';
  return { title: names.get(`${f.id}:greeting`) ?? f.greeting, message, lang, senderName: '', senderPhone: null, recipientName: null, photoUrl: null, design: t.design as unknown as TemplateItem['design'], backgroundUrl: t.background ? storage.url(t.background.key) : null, festival: { slug, name: f.name, greeting: f.greeting, scene: '', palette: '', wishesPath: '' } };
}
export async function getTemplate(slug: string, uiLang: string) {
  const t = await db.greetingTemplate.findFirst({ where: { slug, isActive: true }, include: templateInclude(uiLang) });
  if (!t) throw notFound('Template');
  return toTemplate(t, await festivalNames(uiLang), uiLang);
}
