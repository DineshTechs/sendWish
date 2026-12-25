import { withLang, type SiteInfo } from '@sendwish/shared';
import { createContext, use, useEffect } from 'react';
import { useLocation, useMatches } from 'react-router';
import { translator, useLocale, type Translate } from './i18n';

export interface Meta {
  title: string;
  description?: string;
  /** Path of the preview picture. */
  image?: string;
  type?: 'website' | 'article';
  noindex?: boolean;
  /** Canonical path, when it differs from the current one. */
  canonical?: string;
  /** Languages in which the main text of this page exists. Without it: every language. */
  langs?: string[];
  jsonLd?: object[];
}
export interface MetaInput<T = any> { data: T; params: Record<string, string | undefined>; site: SiteInfo; url: URL; address: (path: string) => string; t: Translate; lang: string }
export type MetaFn<T = any> = (input: MetaInput<T>) => Meta;

type Tag = [name: string, attributes: Record<string, string>, text?: string];
const escape = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
export const renderTags = (tags: Tag[]) =>
  tags.map(([name, attrs, text]) => `<${name} data-head ${Object.entries(attrs).map(([k, v]) => `${k}="${escape(v)}"`).join(' ')}>${text === undefined ? '' : `${name === 'script' ? text : escape(text)}</${name}>`}`).join('\n    ');

export function buildTags(meta: Meta, path: string, lang: string, site: SiteInfo): Tag[] {
  const title = meta.title.includes(site.siteName) ? meta.title : `${meta.title} | ${site.siteName}`;
  const offered = site.languages.filter((l) => l.isIndexed && (l.code === 'en' || !meta.langs || meta.langs.includes(l.code))).map((l) => l.code);
  // A page whose text is still English points search engines to the English page.
  const own = !meta.langs || lang === 'en' || meta.langs.includes(lang);
  const canonical = site.url + withLang(meta.canonical ?? path, own ? lang : 'en');
  const image = site.url + (meta.image ?? '/og/site.jpg');
  const hidden = meta.noindex || !site.indexing || (own && !offered.includes(lang));
  const description = (meta.description ?? site.tagline).replace(/\s+/g, ' ').slice(0, 300);
  const property = (p: string, content: string): Tag => ['meta', { property: p, content }];
  return [
    ['title', {}, title],
    ['meta', { name: 'description', content: description }],
    ...(hidden ? [['meta', { name: 'robots', content: 'noindex, follow' }] as Tag] : [['link', { rel: 'canonical', href: canonical }] as Tag, ['meta', { name: 'robots', content: 'max-image-preview:large' }] as Tag]),
    ...(!hidden && own && offered.length > 1 ? [...offered.map((l): Tag => ['link', { rel: 'alternate', hreflang: l, href: site.url + withLang(meta.canonical ?? path, l) }]), ['link', { rel: 'alternate', hreflang: 'x-default', href: site.url + (meta.canonical ?? path) }] as Tag] : []),
    property('og:site_name', site.siteName), property('og:type', meta.type ?? 'website'), property('og:title', meta.title), property('og:description', description), property('og:url', canonical), property('og:image', image), property('og:image:width', '1200'), property('og:image:height', '630'), property('og:image:type', 'image/jpeg'), property('og:locale', `${lang}_IN`), ...offered.filter((l) => l !== lang).map((l) => property('og:locale:alternate', `${l}_IN`)),
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }], ['meta', { name: 'twitter:title', content: meta.title }], ['meta', { name: 'twitter:description', content: description }], ['meta', { name: 'twitter:image', content: image }],
    ...(site.googleVerification ? [['meta', { name: 'google-site-verification', content: site.googleVerification }] as Tag] : []),
    ...(site.bingVerification ? [['meta', { name: 'msvalidate.01', content: site.bingVerification }] as Tag] : []),
    // "<" is escaped, so text from the database can never close the script element.
    ...(meta.jsonLd ?? []).map((o): Tag => ['script', { type: 'application/ld+json' }, JSON.stringify({ '@context': 'https://schema.org', ...o, ...(/WebSite|Article/.test((o as { '@type'?: string })['@type'] ?? '') ? { inLanguage: own ? lang : 'en' } : {}) }).replaceAll('<', '\\u003c')]),
  ];
}

interface Handle { meta?: MetaFn; needsData?: boolean }
/** The server collects the tags here while rendering. */
export const HeadSink = createContext<{ html: string } | null>(null);

export function Head({ override }: { override?: Meta }) {
  const { site, lang } = useLocale();
  const { pathname, search } = useLocation();
  const matches = useMatches();
  const sink = use(HeadSink);
  let meta = override;
  if (!meta) {
    const match = matches.findLast((m) => (m.handle as Handle | undefined)?.meta);
    // When the page failed to load, the error page writes its own tags.
    const failed = !match || ((match.handle as Handle).needsData && match.loaderData === undefined);
    meta = !failed ? (match.handle as { meta: MetaFn }).meta({ data: match.loaderData, params: match.params, site, url: new URL(site.url + pathname + search), address: (p) => site.url + withLang(p, lang), t: translator(site.strings), lang }) : undefined;
  }
  // Texts from the admin area. Filtered and later pages keep their own.
  const own = !override && !new URLSearchParams(search).has('page') ? site.pageSeo[pathname] : undefined;
  if (meta && own) meta = { ...meta, title: own.title || meta.title, description: own.description || meta.description };
  const html = meta ? renderTags(buildTags(meta, pathname, lang, site)) : '';
  if (sink && html) sink.html = html;
  useEffect(() => {
    if (!html || document.head.dataset.tags === html) return;
    const first = document.head.dataset.tags === undefined;
    document.head.dataset.tags = html;
    // The server already wrote the tags of the first page.
    if (first && document.querySelector('title[data-head]')) return;
    document.head.querySelectorAll('[data-head]').forEach((n) => n.remove());
    const holder = document.createElement('template');
    holder.innerHTML = html;
    document.head.append(holder.content);
  }, [html]);
  return null;
}
export const crumbsLd = (items: [string, string][], address: (p: string) => string) => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: address(path) })) });
