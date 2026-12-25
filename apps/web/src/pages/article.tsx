import type { PageDetail } from '@sendwish/shared';
import { useLoaderData } from 'react-router';
import { PageHead } from '@/components/bits';
import { Markdown } from '@/components/markdown';
import { load, type Loader } from '@/lib/api';
import { DateText, useT } from '@/lib/i18n';
import { crumbsLd, type MetaFn } from '@/lib/seo';

export async function loader(args: Loader) {
  const p = await load<PageDetail>(args, `/pages/${args.params.slug}`);
  if (p.type !== 'ARTICLE') throw new Response('Article not found', { status: 404 });
  return p;
}
export const meta: MetaFn<PageDetail> = ({ data: p, address, site, t }) => ({
  langs: [],
  title: p.seoTitle ?? p.title, description: p.seoDescription ?? p.summary, type: 'article',
  jsonLd: [crumbsLd([[t('nav.home'), '/'], [t('Articles'), '/articles'], [p.title, `/articles/${p.slug}`]], address), { '@type': 'Article', headline: p.title, description: p.summary, image: `${site.url}/og/site.jpg`, dateModified: p.updatedAt, publisher: { '@type': 'Organization', name: site.siteName, logo: `${site.url}/icon-512.png` } }],
});
export default function Article() {
  const t = useT();
  const p = useLoaderData() as PageDetail;
  return <article><PageHead title={p.title} lead={p.summary} crumbs={[[t('nav.home'), '/'], [t('Articles'), '/articles'], [p.title]]} /><div className="wrap" lang="en" dir="ltr"><Markdown text={p.body} /><p className="mt-10 text-muted">{t('Updated')}{' '}<DateText date={p.updatedAt} /></p></div></article>;
}
