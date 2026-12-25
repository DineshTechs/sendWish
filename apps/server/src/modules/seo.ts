import { withLang } from '@sendwish/shared';
import { cached } from '../lib/cache';
import { config } from '../lib/config';
import { db } from '../lib/db';
import { MONTHS } from '@sendwish/shared';
import { listCategories, loadFestivals, WISHES_TO_INDEX } from './festivals';
import { getLanguages, getSettings } from './site';

const xml = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Only pages that are complete and meant for search engines, each in the languages it is written in. */
export const sitemap = () =>
  cached('sitemap', 600, async () => {
    const [festivals, categories, pages, languages, wishes, templates] = await Promise.all([
      loadFestivals(), listCategories(), db.contentPage.findMany({ where: { isPublished: true } }), getLanguages(),
      db.wish.groupBy({ by: ['festivalId'], where: { isPublished: true }, _count: true }), db.greetingTemplate.groupBy({ by: ['festivalId'], where: { isActive: true }, _count: true }),
    ]);
    const count = (rows: { festivalId: string | null; _count: number }[], id: string) => rows.find((r) => r.festivalId === id)?._count ?? 0;
    const year = new Date().getUTCFullYear();
    const pictures = (f: { id: string; slug: string }) => ['', ...Array.from({ length: Math.min(4, count(templates, f.id)) }, (_, i) => `-${i + 1}`)].map((n) => `${f.slug}-wishes${n}.jpg`);
    const entries: { path: string; updated?: Date; langs?: string[]; pictures?: string[] }[] = [
      ...['/', '/festivals', '/festival-calendar', '/wishes', '/greeting-templates', '/create', '/about-festivals'].map((path) => ({ path })),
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
