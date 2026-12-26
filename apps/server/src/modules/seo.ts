import { withLang } from '@sendwish/shared';
import { cached } from '../lib/cache';
import { config } from '../lib/config';
import { db } from '../lib/db';
import { MONTHS } from '@sendwish/shared';
import { listCategories, loadFestivals, WISHES_TO_INDEX } from './festivals';
import { HttpError } from '../lib/http';
import { log } from '../lib/log';
import { sha256 } from '../lib/security';
import { getLanguages, getSettings } from './site';

const xml = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Only pages that are complete and meant for search engines, each in the languages it is written in. */
export const sitemap = () =>
  cached('sitemap', 600, async () => {
    const [festivals, categories, pages, languages, wishes, templates] = await Promise.all([
      loadFestivals(), listCategories(), db.contentPage.findMany({ where: { isPublished: true } }), getLanguages(),
      db.wish.groupBy({ by: ['festivalId'], where: { isPublished: true }, _count: true }), db.greetingTemplate.groupBy({ by: ['festivalId'], where: { isActive: true, category: { slug: { not: 'meme' } } }, _count: true }),
    ]);
    const count = (rows: { festivalId: string | null; _count: number }[], id: string) => rows.find((r) => r.festivalId === id)?._count ?? 0;
    const year = new Date().getUTCFullYear();
    const pictures = (f: { id: string; slug: string }) => ['', ...Array.from({ length: Math.min(4, count(templates, f.id)) }, (_, i) => `-${i + 1}`)].map((n) => `${f.slug}-wishes${n}.jpg`);
    const entries: { path: string; updated?: Date; langs?: string[]; pictures?: string[] }[] = [
      ...['/', '/festivals', '/festival-calendar', '/wishes', '/greeting-templates', '/memes', '/create', '/about-festivals'].map((path) => ({ path })),
      ...[0, 1, 2].map((y) => ({ path: `/festival-calendar/${year + y}` })),
      ...[0, 1].flatMap((y) => MONTHS.map((m) => ({ path: `/festival-calendar/${year + y}/${m}` }))),
      ...categories.filter((c) => c.count > 0).map((c) => ({ path: `/festivals/category/${c.slug}` })),
      ...festivals.flatMap((f) => [
        { path: `/festivals/${f.slug}`, updated: f.updatedAt, langs: f.langs, pictures: pictures(f) },
        ...(count(wishes, f.id) >= WISHES_TO_INDEX ? [{ path: f.wishesPath, updated: f.updatedAt, langs: f.wishLangs }] : []),
        ...(count(templates, f.id) >= 3 ? [{ path: `/greeting-templates/${f.slug}`, updated: f.updatedAt, langs: f.langs }] : []),
      ]),
      ...pages.map((p) => ({ path: p.type === 'ARTICLE' ? `/articles/${p.slug}` : `/${p.slug}`, updated: p.updatedAt, langs: [] })),
    ];
    const offered = languages.filter((l) => l.isIndexed).map((l) => l.code);
    const langsOf = (e: { langs?: string[] }) => offered.filter((l) => l === 'en' || !e.langs || e.langs.includes(l));
    const alternates = (path: string, langs: string[]) => (langs.length < 2 ? '' : [...langs.map((l) => [l, l] as const), ['x-default', 'en'] as const].map(([tag, l]) => `<xhtml:link rel="alternate" hreflang="${tag}" href="${xml(config.PUBLIC_URL + withLang(path, l))}"/>`).join(''));
    const urls = entries.flatMap((e) => langsOf(e).map((l, _i, langs) => [l, langs] as const).map(([l, langs]) => `<url><loc>${xml(config.PUBLIC_URL + withLang(e.path, l))}</loc>${e.updated ? `<lastmod>${e.updated.toISOString().slice(0, 10)}</lastmod>` : ''}${alternates(e.path, langs)}${(e.pictures ?? []).map((x) => `<image:image><image:loc>${xml(`${config.PUBLIC_URL}/images/${l === 'en' ? '' : `${l}/`}${x}`)}</image:loc></image:image>`).join('')}</url>`));
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join('\n')}\n</urlset>\n`;
  });

export async function robots() {
  const { seo } = await getSettings();
  if (!seo.indexing) return 'User-agent: *\nDisallow: /\n';
  // Greeting pages are not listed here on purpose: they carry a noindex tag, which crawlers can see only if they may open the page.
  return `User-agent: *\nDisallow: /admin\nDisallow: /api/\nAllow: /api/v1/greetings/\n\nSitemap: ${config.PUBLIC_URL}/sitemap.xml\n`;
}

// ---------- IndexNow: tells Bing and other search engines which pages are new or changed ----------
/** Bing opens /<key>.txt to see that the message comes from this site. The key is public by design. */
export const indexNowKey = sha256(`indexnow:${config.APP_SECRET}`).slice(0, 32);
const SENT = 'seo:indexnow';
interface Sent { at: string; count: number }
const lastSent = async () => ((await db.siteSetting.findUnique({ where: { key: SENT } }))?.value as unknown as Sent | undefined) ?? null;
const isPublicSite = () => config.PUBLIC_URL.startsWith('https://');
const addresses = async () => [...(await sitemap()).matchAll(/<url><loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?/g)].map(([, url, updated]) => ({ url: url!, updated }));

export async function seoOverview() {
  const { seo } = await getSettings();
  const all = await addresses();
  return { seo, url: config.PUBLIC_URL, pages: all.length, languages: (await getLanguages()).filter((l) => l.isIndexed).length, canTellBing: isPublicSite() && seo.indexing, lastSent: await lastSent() };
}

/** The first time every page is sent, later only the pages that changed since. Returns how many were sent. */
export async function tellBing() {
  if (!isPublicSite()) throw new HttpError(400, 'This works only on the public site', 'invalid');
  if (!(await getSettings()).seo.indexing) throw new HttpError(400, 'Allow search engines first', 'invalid');
  const before = await lastSent();
  // Changes of the last sending day are sent again, because the site map knows only the day.
  const list = (await addresses()).filter((a) => !before || (a.updated && a.updated >= before.at.slice(0, 10))).map((a) => a.url).slice(0, 10_000);
  if (!list.length) return 0;
  let status = 0;
  try {
    const r = await fetch('https://www.bing.com/indexnow', {
      method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, signal: AbortSignal.timeout(20_000),
      body: JSON.stringify({ host: new URL(config.PUBLIC_URL).host, key: indexNowKey, keyLocation: `${config.PUBLIC_URL}/${indexNowKey}.txt`, urlList: list }),
    });
    status = r.status;
  } catch (err) {
    log.warn({ err: (err as Error).message }, 'Bing could not be reached');
  }
  if (status !== 200 && status !== 202) throw new HttpError(502, status ? `Bing did not accept the pages (answer ${status}). Please try again later.` : 'Bing could not be reached. Please try again later.', 'bing');
  const value = { at: new Date().toISOString(), count: list.length };
  await db.siteSetting.upsert({ where: { key: SENT }, create: { key: SENT, value }, update: { value } });
  return list.length;
}
