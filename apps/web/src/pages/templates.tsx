import { useT } from '@/lib/i18n';
import type { FestivalCard, Paged, TemplateItem } from '@sendwish/shared';
import { useLoaderData, useNavigate, useSearchParams, Link } from 'react-router';
import { Empty, PageHead, Pages } from '@/components/bits';
import { TemplateGrid } from '@/components/template-card';
import { Select } from '@/components/ui/form';
import { load, type Loader } from '@/lib/api';
import { crumbsLd, type MetaFn } from '@/lib/seo';
import { cn } from '@/lib/utils';

export async function loader(args: Loader) {
  const q = new URL(args.request.url).searchParams;
  const slug = args.params.slug;
  const [templates, styles, festivals] = await Promise.all([load<Paged<TemplateItem>>(args, '/templates', { festival: slug, style: q.get('style'), page: q.get('page') }), load<{ items: { slug: string; name: string }[] }>(args, '/template-styles'), load<{ items: FestivalCard[] }>(args, '/festivals')]);
  const festival = festivals.items.find((f) => f.slug === slug);
  if (slug && !festival) throw new Response('Festival not found', { status: 404 });
  return { templates, styles: styles.items, style: q.get('style') ?? '', festival: festival && { slug: festival.slug, name: festival.name, langs: festival.langs }, festivals: festivals.items.map((f) => ({ slug: f.slug, name: f.name })).sort((a, b) => a.name.localeCompare(b.name)) };
}
type Data = Awaited<ReturnType<typeof loader>>;
export const meta: MetaFn<Data> = ({ data: d, address, t, lang }) => {
  const base = d.festival ? `/greeting-templates/${d.festival.slug}` : '/greeting-templates';
  const page = d.templates.page > 1 ? `?page=${d.templates.page}` : '';
  return { title: (d.festival ? t('{name} greeting card templates', { name: d.festival.name }) : t('Greeting card templates')) + (page ? `, ${t('Page {n}', { n: d.templates.page })}` : ''), description: `${d.festival ? `${d.festival.name}: ` : ''}${t('{n} free card designs. Choose one, add your name and message, and send the link on WhatsApp.', { n: d.templates.total })}`, langs: d.festival?.langs, image: d.festival ? `/og/festival/${d.festival.slug}.jpg${lang === 'en' ? '' : `?lang=${lang}`}` : undefined, canonical: base + page, noindex: Boolean(d.style), jsonLd: [crumbsLd([[t('nav.home'), '/'], [t('nav.templates'), '/greeting-templates'], ...(d.festival ? [[d.festival.name, base] as [string, string]] : [])], address)] };
};
export default function Templates() {
  const t = useT();
  const d = useLoaderData() as Data;
  const navigate = useNavigate();
  const [, setParams] = useSearchParams();
  const chip = 'rounded-full border px-4 py-2 whitespace-nowrap transition-colors';
  return (
    <>
      <PageHead title={d.festival ? t('{name} cards', { name: d.festival.name }) : t('Greeting cards')} lead={t('Pick a design, make it yours and send the link. Every card can be passed on by whoever receives it.')} crumbs={[[t('nav.home'), '/'], ...(d.festival ? [[t('nav.templates'), '/greeting-templates'] as [string, string], [d.festival.name] as [string]] : [[t('nav.templates')] as [string]])]} />
      <div className="wrap">
        <div className="flex flex-wrap items-center gap-3">
          <Select aria-label={t('Occasion')} className="w-auto min-w-52" value={d.festival?.slug ?? ''} onChange={(e) => navigate(e.target.value ? `/greeting-templates/${e.target.value}` : '/greeting-templates')}><option value="">{t('All occasions')}</option>{d.festivals.map((f) => <option key={f.slug} value={f.slug}>{f.name}</option>)}</Select>
          <div className="no-bar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label={t('Style')}>
            {[{ slug: '', name: t('All styles') }, ...d.styles].map((s) => <button key={s.slug} type="button" aria-pressed={s.slug === d.style} onClick={() => setParams(s.slug ? { style: s.slug } : {}, { preventScrollReset: true })} className={cn(chip, s.slug === d.style ? 'border-accent bg-accent text-on-accent' : 'border-line hover:border-accent')}>{t(s.name)}</button>)}
          </div>
        </div>
        <p className="mt-6 mb-4 text-muted" role="status">{t(d.templates.total === 1 ? '1 design' : '{n} designs', { n: d.templates.total })}</p>
        {d.templates.items.length === 0 ? <Empty title={t('No design in this style yet')}><Link className="link" to={d.festival ? `/greeting-templates/${d.festival.slug}` : '/greeting-templates'}>{t('See the other styles')}</Link></Empty> : <TemplateGrid items={d.templates.items} />}
        <Pages page={d.templates.page} pages={d.templates.pages} />
      </div>
    </>
  );
}
