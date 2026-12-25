import { normaliseWish } from '@sendwish/content';
import { cleanText, containsLink, designSchema, LANGUAGE_CODES } from '@sendwish/shared';
import { z } from 'zod';
import { db } from '../lib/db';
import { sha256 } from '../lib/security';

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use small letters, numbers and hyphens').max(80);
const lang = z.enum(LANGUAGE_CODES as [string, ...string[]]);
const review = z.enum(['DRAFT', 'NEEDS_REVIEW', 'REVIEWED']);
const text = (max: number) => z.string().trim().max(max);
const isoDate = z.iso.date();
const region = z.string().regex(/^$|^[A-Z]{2}(-[A-Z]{2,3})?$/, 'Use IN, IN-KL or leave empty');

const month = z.number().int().min(1).max(12);
const dayNumber = z.number().int().min(1).max(31);
export const ruleSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('fixed'), month, day: dayNumber, since: z.number().int().optional() }),
  z.object({ type: z.literal('nthWeekday'), month, weekday: z.number().int().min(0).max(6), nth: z.number().int().min(-1).max(5).refine((n) => n !== 0), offset: z.number().int().min(-60).max(60).optional() }),
  z.object({ type: z.literal('easter'), offset: z.number().int().min(-100).max(100) }),
  z.object({ type: z.literal('tithi'), month, paksha: z.enum(['shukla', 'krishna']), tithi: z.number().int().min(1).max(15), at: z.enum(['sunrise', 'midday', 'afternoon', 'dusk', 'midnight', 'moonrise', 'holika']), offset: z.number().int().min(-30).max(30).optional() }),
  z.object({ type: z.literal('sankranti'), sign: z.number().int().min(0).max(11), offset: z.number().int().min(-30).max(30).optional() }),
  z.object({ type: z.literal('nakshatra'), sign: z.number().int().min(0).max(11), nakshatra: z.number().int().min(0).max(26) }),
  z.object({ type: z.literal('hijri'), month, day: dayNumber }),
  z.object({ type: z.literal('chinese'), month, day: dayNumber }),
  z.object({ type: z.literal('hebrew'), month: z.string().regex(/^[A-Za-z ]{3,12}$/), day: dayNumber }),
  z.object({ type: z.literal('persian'), month, day: dayNumber }),
]);

export const SECTIONS = ['HISTORY', 'ORIGIN', 'WHY', 'SIGNIFICANCE', 'TRADITIONS', 'CELEBRATION', 'FOOD', 'SYMBOLS', 'REGIONAL'] as const;
export const festivalInput = z.object({
  slug, name: text(100).min(1), altNames: z.array(text(80)).max(20).default([]), kind: z.enum(['FESTIVAL', 'OBSERVANCE', 'NATIONAL_DAY', 'PERSONAL']), category: slug, categories: z.array(slug).max(10).default([]),
  tradition: text(100).nullish(), countries: z.array(z.string().regex(/^[A-Z]{2}$/, 'Use two-letter country codes')).max(250).default([]), greeting: text(80).min(1), summary: text(400).min(1), description: text(5000).default(''),
  calendarSystem: z.enum(['GREGORIAN', 'HINDU_LUNAR', 'HINDU_SOLAR', 'HIJRI', 'CHINESE', 'HEBREW', 'PERSIAN', 'CHRISTIAN', 'TIBETAN', 'NONE']), dateRule: ruleSchema.nullish(), dateMethod: text(600).default(''), durationDays: z.number().int().min(1).max(60).default(1),
  languages: z.array(lang).default([]), scene: slug, palette: slug, wishesPath: z.string().regex(/^\/(wishes\/)?[a-z0-9-]+$/, 'Use /wishes/name-wishes or /name-wishes').max(120), importance: z.number().int().min(0).max(100).default(50),
  isMajor: z.boolean().default(false), isPublished: z.boolean().default(false), reviewStatus: review.default('NEEDS_REVIEW'), imageId: z.uuid().nullish(), seoTitle: text(120).nullish(), seoDescription: text(320).nullish(),
  sections: z.array(z.object({ section: z.enum(SECTIONS), lang: lang.default('en'), body: text(8000).min(1) })).default([]),
  sources: z.array(z.object({ title: text(200).min(1), publisher: text(120).min(1), url: z.url({ protocol: /^https?$/ }).max(500) })).max(30).default([]),
  regions: z.array(z.object({ country: z.string().regex(/^[A-Z]{2}$/), state: z.string().regex(/^$|^[A-Z]{2,3}$/).default(''), localName: text(120).nullish(), note: text(400).nullish(), dateOffset: z.number().int().min(-60).max(60).default(0) })).max(80).default([]),
  dates: z.array(z.object({ date: isoDate, endDate: isoDate.nullish(), region: region.default(''), source: text(200).min(1), sourceUrl: z.url({ protocol: /^https?$/ }).max(500).nullish(), note: text(300).nullish() })).max(300).optional(),
  translations: z.array(z.object({ lang, field: z.enum(['name', 'greeting', 'summary', 'description', 'dateMethod']), value: text(5000).min(1), status: review.default('NEEDS_REVIEW') })).max(100).default([]),
}).refine((f) => f.reviewStatus !== 'REVIEWED' || f.sources.length > 0, { path: ['sources'], message: 'Add at least one source before marking the page as reviewed' });
export type FestivalInput = z.input<typeof festivalInput>;

/** Creates or replaces a festival with everything that belongs to it. */
export async function saveFestival(raw: unknown, o: { id?: string; by?: string } = {}) {
  const { category, categories, sections, sources, regions, dates, translations, ...f } = festivalInput.parse(raw);
  const { Prisma } = await import('../lib/db');
  return db.$transaction(async (tx) => {
    const cats = [...new Set([category, ...categories])];
    const found = await tx.festivalCategory.findMany({ where: { slug: { in: cats } } });
    const main = found.find((c) => c.slug === category);
    if (!main || found.length !== cats.length) throw new z.ZodError([{ code: 'custom', path: ['category'], message: 'Unknown category', input: category }]);
    const before = o.id ? await tx.festival.findUnique({ where: { id: o.id } }) : await tx.festival.findUnique({ where: { slug: f.slug } });
    const data = {
      ...f, categoryId: main.id, dateRule: f.dateRule ?? Prisma.DbNull, tradition: f.tradition || null, imageId: f.imageId ?? null, seoTitle: f.seoTitle || null, seoDescription: f.seoDescription || null,
      reviewedAt: f.reviewStatus === 'REVIEWED' ? (before?.reviewStatus === 'REVIEWED' ? before.reviewedAt : new Date()) : null,
    };
    const links = found.map((c) => ({ id: c.id }));
    const row = before ? await tx.festival.update({ where: { id: before.id }, data: { ...data, categories: { set: links } } }) : await tx.festival.create({ data: { ...data, categories: { connect: links } } });
    const where = { festivalId: row.id };
    await tx.festivalHistory.deleteMany({ where });
    await tx.festivalHistory.createMany({ data: sections.map((s) => ({ ...s, ...where, status: f.reviewStatus })) });
    // Keep the results of earlier link checks.
    await tx.festivalSource.deleteMany({ where: { ...where, url: { notIn: sources.map((s) => s.url) } } });
    for (const s of sources) await tx.festivalSource.upsert({ where: { festivalId_url: { ...where, url: s.url } }, create: { ...s, ...where }, update: s });
    await tx.festivalRegion.deleteMany({ where });
    await tx.festivalRegion.createMany({ data: regions.map((r) => ({ ...r, ...where })) });
    if (dates) {
      await tx.festivalDate.deleteMany({ where });
      await tx.festivalDate.createMany({ data: dates.map((d) => ({ ...where, year: Number(d.date.slice(0, 4)), region: d.region, date: new Date(d.date), endDate: d.endDate ? new Date(d.endDate) : null, source: d.source, sourceUrl: d.sourceUrl, note: d.note, verifiedBy: o.by })) });
    }
    await tx.translation.deleteMany({ where: { entityType: 'festival', entityId: row.id } });
    await tx.translation.createMany({ data: translations.map((t) => ({ ...t, entityType: 'festival', entityId: row.id })) });
    return row;
  }, { timeout: 30_000 });
}

export const wishInput = z.object({
  festival: slug, lang: lang.default('en'), text: z.string().transform(cleanText).pipe(z.string().min(2).max(700).refine((s) => !containsLink(s), 'Links are not allowed in messages')),
  categories: z.array(slug).min(1, 'Choose at least one category').max(10), isFeatured: z.boolean().default(false), isPublished: z.boolean().default(true), reviewStatus: review.default('NEEDS_REVIEW'),
});
export const wishHash = (t: string) => sha256(normaliseWish(t));

export async function wishData(raw: unknown) {
  const { festival, categories, ...w } = wishInput.parse(raw);
  const [f, cats] = await Promise.all([db.festival.findUnique({ where: { slug: festival } }), db.wishCategory.findMany({ where: { slug: { in: categories } } })]);
  const problem = !f ? ['festival', `Unknown festival "${festival}"`] : cats.length !== new Set(categories).size ? ['categories', 'Unknown category'] : null;
  if (problem) throw new z.ZodError([{ code: 'custom', path: [problem[0]!], message: problem[1]!, input: raw }]);
  return { ...w, festivalId: f!.id, textHash: wishHash(w.text), categories: cats.map((c) => ({ id: c.id })) };
}

export interface ImportReport { added: number; duplicates: number; errors: { row: number; message: string }[] }
/** Adds messages row by row, so one bad row does not stop the rest. */
export async function importWishes(rows: unknown[]): Promise<ImportReport> {
  const report: ImportReport = { added: 0, duplicates: 0, errors: [] };
  for (const [i, row] of rows.entries()) {
    try {
      const { categories, ...data } = await wishData(row);
      if (await db.wish.findUnique({ where: { textHash: data.textHash }, select: { id: true } })) {
        report.duplicates++;
        continue;
      }
      await db.wish.create({ data: { ...data, categories: { connect: categories } } });
      report.added++;
    } catch (e) {
      report.errors.push({ row: i + 1, message: e instanceof z.ZodError ? e.issues.map((x) => `${x.path.join('.')}: ${x.message}`).join('; ') : 'Could not be saved' });
    }
  }
  return report;
}

export const templateInput = z.object({
  slug, name: text(100).min(1), type: z.enum(['STATIC', 'ANIMATED', 'INTERACTIVE', 'FULLSCREEN', 'IMAGE']), festival: slug.nullish(), style: slug, design: designSchema, languages: z.array(lang).default([]),
  backgroundId: z.uuid().nullish(), isActive: z.boolean().default(true), isFeatured: z.boolean().default(false), sortOrder: z.number().int().min(0).max(1000).default(0),
}).refine((t) => t.type !== 'IMAGE' || t.backgroundId, { path: ['backgroundId'], message: 'Upload a background for an image template' });
export async function templateData(raw: unknown) {
  const { festival, style, ...t } = templateInput.parse(raw);
  const [f, c] = await Promise.all([festival ? db.festival.findUnique({ where: { slug: festival } }) : null, db.templateCategory.findUnique({ where: { slug: style } })]);
  if ((festival && !f) || !c) throw new z.ZodError([{ code: 'custom', path: [c ? 'festival' : 'style'], message: c ? 'Unknown festival' : 'Unknown style', input: raw }]);
  return { ...t, festivalId: f?.id ?? null, categoryId: c.id, backgroundId: t.backgroundId ?? null };
}

export const pageInput = z.object({ slug, type: z.enum(['ARTICLE', 'STATIC']), title: text(160).min(1), summary: text(400).default(''), body: text(40_000).min(1), seoTitle: text(120).nullish(), seoDescription: text(320).nullish(), isPublished: z.boolean().default(false), status: review.default('NEEDS_REVIEW') });

/** Minimal CSV reader: quoted fields, doubled quotes, line breaks inside quotes. */
export function parseCsv(input: string): Record<string, string>[] {
  const rows: string[][] = [[]];
  let field = '';
  let quoted = false;
  const s = input.replace(/^\uFEFF/, '');
  for (let i = 0; i < s.length; i++) {
    const c = s[i]!;
    if (quoted) {
      if (c === '"' && s[i + 1] === '"') { field += '"'; i++; } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',' || c === '\n') {
      rows.at(-1)!.push(field.replace(/\r$/, ''));
      field = '';
      if (c === '\n') rows.push([]);
    } else field += c;
  }
  rows.at(-1)!.push(field.replace(/\r$/, ''));
  const [head, ...body] = rows.filter((r) => r.some((v) => v.trim()));
  return body.map((r) => Object.fromEntries((head ?? []).map((h, i) => [h.trim(), (r[i] ?? '').trim()])));
}
/** Quotes every field and defuses values that a spreadsheet would run as a formula. */
export const toCsv = (rows: Record<string, string>[]) => {
  const head = Object.keys(rows[0] ?? {});
  const cell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replaceAll('"', '""')}"`;
  return `\uFEFF${[head.map(cell).join(','), ...rows.map((r) => head.map((h) => cell(r[h] ?? '')).join(','))].join('\r\n')}\r\n`;
};
