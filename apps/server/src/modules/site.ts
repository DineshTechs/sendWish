import { LANGUAGE_CODES, SEO_PAGES } from '@sendwish/shared';
import { z } from 'zod';
import { cached, clearCache } from '../lib/cache';
import { db } from '../lib/db';

export const HOME_SECTIONS = ['today', 'upcoming', 'popular', 'templates', 'categories', 'calendar', 'knowledge', 'messages'] as const;
const link = z.union([z.literal(''), z.url({ protocol: /^https$/ }).max(300)]);

/** People often paste the whole <meta> tag, so the code is taken out of it. */
const siteCode = z.preprocess((v) => (typeof v === 'string' ? (/\bcontent\s*=\s*["']?([^"'\s>]+)/i.exec(v)?.[1] ?? v) : v), z.string().trim().max(100, 'Paste the code only').regex(/^[\w-]*$/, 'Paste the code only').default(''));
/** The ID, or the whole piece of code Google offers with the ID in it. */
const measurementId = z.preprocess((v) => (typeof v === 'string' ? (/\bG-[A-Z0-9]{4,20}\b/i.exec(v)?.[0].toUpperCase() ?? v.trim()) : v), z.string().regex(/^(G-[A-Z0-9]{4,20})?$/, 'Paste the Measurement ID. It starts with G-').default(''));
export const seoSchema = z.object({
  indexing: z.boolean().default(true),
  googleVerification: siteCode,
  bingVerification: siteCode,
  googleAnalytics: measurementId,
  /** Own title and description of the main pages, by language and address. An empty text means the built-in one. */
  pages: z.partialRecord(z.enum(LANGUAGE_CODES as [string, ...string[]]), z.partialRecord(z.enum(SEO_PAGES), z.object({ title: z.string().trim().max(120).default(''), description: z.string().trim().max(300).default('') }))).default({}),
});

export const settingsSchema = z.object({
  siteName: z.string().trim().min(1).max(40).default('UtsavWish'),
  tagline: z.string().trim().max(160).default('Festival dates, stories and greeting cards you can make your own'),
  contactEmail: z.union([z.literal(''), z.email()]).default(''),
  social: z.object({ facebook: link.default(''), instagram: link.default(''), x: link.default(''), youtube: link.default('') }).prefault({}),
  home: z.array(z.object({ id: z.enum(HOME_SECTIONS), visible: z.boolean() })).default(HOME_SECTIONS.map((id) => ({ id, visible: true }))),
  banner: z.object({ visible: z.boolean().default(false), text: z.string().trim().max(160).default(''), link: z.string().trim().max(300).regex(/^(\/|https:\/\/|$)/, 'Start with / or https://').default('') }).prefault({}),
  defaults: z.object({ country: z.string().regex(/^[A-Z]{2}$/).default('IN'), timezone: z.string().max(60).default('Asia/Kolkata') }).prefault({}),
  sharing: z.object({ whatsapp: z.boolean().default(true), telegram: z.boolean().default(true), facebook: z.boolean().default(true), x: z.boolean().default(true), sms: z.boolean().default(true), email: z.boolean().default(true) }).prefault({}),
  seo: seoSchema.prefault({}),
  uploads: z.object({ photos: z.boolean().default(true), maxMegabytes: z.number().min(1).max(10).default(6) }).prefault({}),
});
export type Settings = z.output<typeof settingsSchema>;

export const getSettings = (): Promise<Settings> =>
  cached('settings', 300, async () => settingsSchema.parse((await db.siteSetting.findUnique({ where: { key: 'site' } }))?.value ?? {}));
export async function saveSettings(value: Settings) {
  await db.siteSetting.upsert({ where: { key: 'site' }, create: { key: 'site', value }, update: { value } });
  clearCache();
}

export const getLanguages = () => cached('languages', 300, () => db.language.findMany({ where: { isEnabled: true }, orderBy: { sortOrder: 'asc' } }));
/** Interface wording changed by an editor, on top of the texts shipped with the code. */
export const uiOverrides = (lang: string) =>
  cached(`ui:${lang}`, 300, async () => Object.fromEntries((await db.translation.findMany({ where: { lang, entityType: 'ui' } })).map((t) => [t.field, t.value])));
