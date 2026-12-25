import { type Paged, type WishGroup, type WishItem } from '@sendwish/shared';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { api } from '@/lib/api';
import { DateText, Rich, useLocale, useRelative, useSite, useT } from '@/lib/i18n';
import { Empty, Pages } from './bits';
import { Dialog, DialogContent } from './ui/dialog';
import { Input, Select } from './ui/form';
import { WishCard } from './wish-card';

export interface WishCategory { slug: string; name: string; kind: string }
/** Filters live in the address, so a filtered list can be shared and the back button works. */
export function WishBrowser({ data, groups, categories, festivals, fixed }: { data: Paged<WishItem>; groups?: Paged<WishGroup> | null; categories: WishCategory[]; festivals?: { slug: string; name: string }[]; fixed?: boolean }) {
  const [params, setParams] = useSearchParams();
  const { lang } = useLocale();
  const t = useT();
  const site = useSite();
  const [related, setRelated] = useState<{ of: WishItem; items: WishItem[] | null } | null>(null);
  const chosen = params.get('category')?.split(',') ?? [];
  const set = (k: string, v: string) => {
    const p = new URLSearchParams(params);
    if (v) p.set(k, v);
    else p.delete(k);
    p.delete('page');
    setParams(p, { replace: true, preventScrollReset: true });
  };
  const pick = (kind: string, label: string) => {
    const group = categories.filter((c) => c.kind === kind);
    const value = group.find((c) => chosen.includes(c.slug))?.slug ?? '';
    return <Select aria-label={label} value={value} onChange={(e) => set('category', [...chosen.filter((c) => c && !group.some((g) => g.slug === c)), e.target.value].filter(Boolean).join(','))}><option value="">{label}</option>{group.map((c) => <option key={c.slug} value={c.slug}>{t(c.name)}</option>)}</Select>;
  };
  const showRelated = (w: WishItem) => {
    setRelated({ of: w, items: null });
    api<{ items: WishItem[] }>(`/wishes/${w.id}/related`, { query: { lang } }).then((r) => setRelated({ of: w, items: r.items }), () => setRelated({ of: w, items: [] }));
  };
  return (
    <div className="wrap">
      <div className="no-print grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-[1.5fr_repeat(5,1fr)]">
        <Input type="search" aria-label={t('Search messages')} placeholder={t('Search messages')} defaultValue={params.get('q') ?? ''} onChange={(e) => set('q', e.target.value.trim())} className="col-span-2 md:col-span-1" />
        {!fixed && festivals && <Select aria-label={t('Occasion')} value={params.get('festival') ?? ''} onChange={(e) => set('festival', e.target.value)}><option value="">{t('All occasions')}</option>{festivals.map((f) => <option key={f.slug} value={f.slug}>{f.name}</option>)}</Select>}
        {pick('TONE', t('Any tone'))}
        {pick('RELATIONSHIP', t('For anyone'))}
        {pick('TYPE', t('Any length or use'))}
        <Select aria-label={t('Language of the message')} value={params.get('in') ?? ''} onChange={(e) => set('in', e.target.value)}><option value="">{t('All languages')}</option>{site.languages.map((l) => <option key={l.code} value={l.code}>{l.nativeName}</option>)}</Select>
        {fixed && <Sort value={params.get('sort') ?? ''} onChange={(v) => set('sort', v)} />}
      </div>
      <div className="mt-6 mb-4 flex min-h-12 items-center justify-between gap-4"><p role="status" className="text-muted">{t(data.total === 1 ? '1 message' : '{n} messages', { n: data.total })}</p>{!fixed && <div className="no-print w-44"><Sort byDate={!params.get('festival')} value={params.get('sort') ?? ''} onChange={(v) => set('sort', v)} /></div>}</div>
      {groups ? <div className="space-y-12">{groups.items.map((g) => <Group key={g.festival.slug} g={g} onRelated={showRelated} />)}</div> : data.items.length === 0 ? <Empty title={t('No message fits all of that')}><Rich text={t('Remove a filter, or <a>write your own</a>.')} link={(x) => <Link className="link" to="/create">{x}</Link>} /></Empty> : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{data.items.map((w) => <WishCard key={w.id} w={w} festival={!fixed} onRelated={showRelated} />)}</div>}
      <Pages page={(groups ?? data).page} pages={(groups ?? data).pages} />
      <Dialog open={related !== null} onOpenChange={(o) => !o && setRelated(null)}>
        {related && <DialogContent title={t('Similar messages')} description={related.of.festival.name}><div className="space-y-3" aria-busy={related.items === null}>{related.items === null ? <p>{t('Loading')}</p> : related.items.length === 0 ? <p className="text-muted">{t('There is nothing similar yet.')}</p> : related.items.map((w) => <WishCard key={w.id} w={w} festival={false} />)}</div></DialogContent>}
      </Dialog>
    </div>
  );
}
function Group({ g, onRelated }: { g: WishGroup; onRelated: (w: WishItem) => void }) {
  const t = useT();
  const relative = useRelative();
  const { festival: f } = g;
  return (
    <section>
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <div><h2 className="text-2xl font-bold"><Link to={f.wishesPath} className="hover:text-accent">{f.name}</Link></h2>{f.next && <p className="text-muted"><DateText date={f.next.date} end={f.next.endDate} /> · {relative(f.next.daysAway)}</p>}</div>
        {g.total > g.wishes.length && <Link className="link inline-flex min-h-11 items-center" to={f.wishesPath}>{t('See all {n}', { n: g.total })}<span className="sr-only">: {f.name}</span></Link>}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{g.wishes.map((w) => <WishCard key={w.id} w={w} festival={false} onRelated={onRelated} />)}</div>
    </section>
  );
}
const Sort = ({ value, onChange, byDate }: { value: string; onChange: (v: string) => void; byDate?: boolean }) => {
  const t = useT();
  return <Select aria-label={t('Sort by')} value={value} onChange={(e) => onChange(e.target.value)}>{byDate && <option value="">{t('By date')}</option>}<option value={byDate ? 'popular' : ''}>{t('Most popular')}</option><option value="shared">{t('Most shared')}</option><option value="newest">{t('Newest')}</option></Select>;
};
export const wishQuery = (request: Request) => {
  const q = new URL(request.url).searchParams;
  return { q: q.get('q'), category: q.get('category'), wishLang: q.get('in'), sort: q.get('sort'), page: q.get('page') };
};
