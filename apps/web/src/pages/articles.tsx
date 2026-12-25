import { useT } from '@/lib/i18n';
import type { PageSummary } from '@sendwish/shared';
import { Link, useLoaderData } from 'react-router';
import { PageHead } from '@/components/bits';
import { load, type Loader } from '@/lib/api';
import type { MetaFn } from '@/lib/seo';

export const loader = (args: Loader) => load<{ items: PageSummary[] }>(args, '/articles');
export const meta: MetaFn = ({ t }) => ({ title: t('Articles about festivals'), description: t('Short reads about festival dates, good wishes and kinder ways to celebrate.'), langs: [] });
export default function Articles() {
  const t = useT();
  const { items } = useLoaderData() as { items: PageSummary[] };
  return <><PageHead title={t('Articles')} lead={t('Short reads for the days between festivals.')} crumbs={[[t('nav.home'), '/'], [t('Articles')]]} /><ul className="wrap max-w-4xl divide-y divide-line">{items.map((a) => <li key={a.slug} className="py-6"><h2 className="text-2xl"><Link to={`/articles/${a.slug}`} className="hover:text-accent">{a.title}</Link></h2><p className="mt-1 text-lg text-muted">{a.summary}</p></li>)}</ul></>;
}
