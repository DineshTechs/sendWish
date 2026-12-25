import { languageInfo, LANGUAGES, type SiteInfo } from '@sendwish/shared';
import { ArrowDown, ArrowUp, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Markdown } from '@/components/markdown';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field, Input, Select, Textarea } from '@/components/ui/form';
import { api } from '@/lib/api';
import { Badge, Bar, Confirm, Head, Loading, Pager, Pick, remove, ReviewBadge, ReviewSelect, say, Switches, Table, Toggle, useFilters, useMay, useRemote, useSave, type Paged, type Review } from '../kit';

// ---------- Articles and pages ----------
interface Page { id?: string; slug: string; type: 'ARTICLE' | 'STATIC'; title: string; summary: string; body: string; seoTitle: string | null; seoDescription: string | null; isPublished: boolean; status: Review }
function PageEditor({ start, onDone }: { start: Page; onDone: () => void }) {
  const [p, setP] = useState(start);
  const { errors, busy, save } = useSave();
  const set = (c: Partial<Page>) => setP({ ...p, ...c });
  return (
    <DialogContent title={p.id ? 'Edit page' : 'Add page'} className="sm:w-[min(64rem,96vw)]">
      <form noValidate className="space-y-4" onSubmit={async (e) => {
        e.preventDefault();
        const { slug, type, title, summary, body, seoTitle, seoDescription, isPublished, status } = p;
        if (await save(p.id ? `/pages/${p.id}` : '/pages', { slug, type, title, summary, body, seoTitle: seoTitle || null, seoDescription: seoDescription || null, isPublished, status }, p.id ? 'PUT' : 'POST')) onDone();
      }}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Title" error={errors.title}>{(f) => <Input {...f} value={p.title} onChange={(e) => set({ title: e.target.value, ...(p.id ? {} : { slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }) })} />}</Field>
          <Field label="Address" error={errors.slug}>{(f) => <Input {...f} value={p.slug} onChange={(e) => set({ slug: e.target.value })} />}</Field>
          <Field label="Kind">{(f) => <Select {...f} value={p.type} onChange={(e) => set({ type: e.target.value as Page['type'] })}><option value="ARTICLE">Article</option><option value="STATIC">Fixed page, such as Privacy</option></Select>}</Field>
          <ReviewSelect value={p.status} onChange={(status) => set({ status })} />
        </div>
        <Field label="Summary" error={errors.summary}>{(f) => <Textarea {...f} rows={2} maxLength={400} value={p.summary} onChange={(e) => set({ summary: e.target.value })} />}</Field>
        <div className="grid gap-4 lg:grid-cols-2"><Field label="Text" error={errors.body} hint="Use ## for headings, - for lists, **bold** and [text](/address) for links.">{(f) => <Textarea {...f} rows={16} value={p.body} onChange={(e) => set({ body: e.target.value })} />}</Field><div><p className="mb-1.5 font-semibold">Preview</p><div className="max-h-[28rem] overflow-y-auto rounded-xl border border-line p-4"><Markdown text={p.body} /></div></div></div>
        <div className="grid gap-4 sm:grid-cols-2"><Field label="Title for search engines">{(f) => <Input {...f} maxLength={120} value={p.seoTitle ?? ''} onChange={(e) => set({ seoTitle: e.target.value })} />}</Field><Field label="Description for search engines">{(f) => <Input {...f} maxLength={320} value={p.seoDescription ?? ''} onChange={(e) => set({ seoDescription: e.target.value })} />}</Field></div>
        <Switches><Toggle label="Published" checked={p.isPublished} onChange={(isPublished) => set({ isPublished })} /></Switches>
        <Button type="submit" size="lg" disabled={busy}>Save</Button>
      </form>
    </DialogContent>
  );
}
export function Pages() {
  const { data, busy, reload } = useRemote<{ items: (Page & { id: string })[] }>('/pages');
  const [edit, setEdit] = useState<Page | null>(null);
  return (
    <>
      <Head title="Articles and pages"><Button onClick={() => setEdit({ slug: '', type: 'ARTICLE', title: '', summary: '', body: '', seoTitle: null, seoDescription: null, isPublished: false, status: 'DRAFT' })}><Plus />Add page</Button></Head>
      <Table rows={data?.items} busy={busy} columns={[
        { name: 'Title', cell: (p) => <><span className="font-semibold">{p.title}</span><span className="block text-muted">{p.type === 'ARTICLE' ? '/articles/' : '/'}{p.slug}</span></> }, { name: 'Kind', cell: (p) => (p.type === 'ARTICLE' ? 'Article' : 'Fixed page') },
        { name: 'Status', cell: (p) => <span className="flex gap-1.5"><ReviewBadge status={p.status} />{!p.isPublished && <Badge>Hidden</Badge>}</span> },
        { name: 'Actions', cell: (p) => <span className="flex"><Button variant="ghost" size="sm" onClick={() => setEdit(p)}>Edit</Button>{p.type === 'ARTICLE' && <Confirm small label="Delete" title={`Delete ${p.title}?`} text="This cannot be undone." action="Delete it" onYes={remove(`/pages/${p.id}`, reload)} />}</span> },
      ]} />
      <Dialog open={edit !== null} onOpenChange={(o) => !o && setEdit(null)}>{edit && <PageEditor start={edit} onDone={() => { setEdit(null); void reload(); }} />}</Dialog>
    </>
  );
}

// ---------- Homepage ----------
const SECTION: Record<string, string> = { today: 'Today', upcoming: 'Coming up', popular: 'Popular wishes', templates: 'Cards people love', categories: 'Explore by tradition', calendar: 'This month', knowledge: 'The stories behind the days', messages: 'Messages worth sending' };
export function Homepage() {
  const { data } = useRemote<Pick<SiteInfo, 'home' | 'banner'>>('/settings');
  const [s, setS] = useState<Pick<SiteInfo, 'home' | 'banner'> | null>(null);
  const { errors, busy, save } = useSave();
  useEffect(() => { if (data) setS({ home: data.home, banner: data.banner }); }, [data]);
  if (!s) return <Loading />;
  const move = (i: number, by: number) => {
    const home = [...s.home];
    home.splice(i + by, 0, ...home.splice(i, 1));
    setS({ ...s, home });
  };
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); void save('/homepage', s, 'PUT'); }} className="max-w-2xl">
      <Head title="Homepage" lead="The order of the sections, and the banner above every page."><Button type="submit" disabled={busy}>Save</Button></Head>
      <ol className="divide-y divide-line rounded-card border border-line bg-surface">
        {s.home.map((h, i) => <li key={h.id} className="flex items-center gap-2 px-4 py-2"><div className="flex-1"><Toggle label={SECTION[h.id] ?? h.id} checked={h.visible} onChange={(visible) => setS({ ...s, home: s.home.map((x) => (x.id === h.id ? { ...x, visible } : x)) })} /></div><Button variant="ghost" size="icon" disabled={i === 0} aria-label={`Move ${SECTION[h.id]} up`} onClick={() => move(i, -1)}><ArrowUp /></Button><Button variant="ghost" size="icon" disabled={i === s.home.length - 1} aria-label={`Move ${SECTION[h.id]} down`} onClick={() => move(i, 1)}><ArrowDown /></Button></li>)}
      </ol>
      <h2 className="mt-8 mb-3 text-2xl">Banner</h2>
      <div className="space-y-4"><Toggle label="Show the banner" checked={s.banner.visible} onChange={(visible) => setS({ ...s, banner: { ...s.banner, visible } })} /><Field label="Text">{(p) => <Input {...p} maxLength={160} value={s.banner.text} onChange={(e) => setS({ ...s, banner: { ...s.banner, text: e.target.value } })} />}</Field><Field label="Link (optional)" error={errors['banner.link']}>{(p) => <Input {...p} placeholder="/festivals/holi" value={s.banner.link} onChange={(e) => setS({ ...s, banner: { ...s.banner, link: e.target.value } })} />}</Field></div>
    </form>
  );
}

// ---------- Languages and translations ----------
interface Lang { code: string; name: string; nativeName: string; isEnabled: boolean; isReviewed: boolean; isIndexed: boolean; pending: number }
interface Row { id: string; lang: string; type: string; field: string; value: string; status: Review; original: string }
const FIELD: Record<string, string> = { name: 'Name', greeting: 'Greeting', summary: 'Summary', description: 'Introduction', dateMethod: 'How the date is found' };
function TranslationRow({ r, onDone }: { r: Row; onDone: () => void }) {
  const [value, setValue] = useState(r.value);
  const { busy, save } = useSave();
  const send = async (status: Review) => { if (await save(`/translations/${r.id}`, { value, status }, 'PUT', status === 'REVIEWED' ? 'Marked as reviewed' : 'Saved')) onDone(); };
  return (
    <li className="grid gap-3 rounded-card border border-line bg-surface p-4 md:grid-cols-2">
      <div><p className="text-muted">{FIELD[r.field] ?? r.field}</p><p>{r.original}</p></div>
      <div><Textarea rows={2} aria-label={`${languageInfo(r.lang).name} text for ${r.original}`} lang={r.lang} dir={languageInfo(r.lang).dir} value={value} onChange={(e) => setValue(e.target.value)} /><div className="mt-2 flex flex-wrap items-center gap-2"><ReviewBadge status={r.status} /><Button size="sm" disabled={busy} onClick={() => send('REVIEWED')}>Correct, mark reviewed</Button><Button size="sm" variant="outline" disabled={busy || value === r.value} onClick={() => send('NEEDS_REVIEW')}>Save only</Button></div></div>
    </li>
  );
}
function InterfaceText() {
  const [lang, setLang] = useState('hi');
  const [texts, setTexts] = useState<{ en: Record<string, string>; own: Record<string, string> } | null>(null);
  const [q, setQ] = useState('');
  const { busy, save } = useSave();
  useEffect(() => {
    setTexts(null);
    Promise.all([api<SiteInfo>('/site', { query: { lang: 'en' } }), api<SiteInfo>('/site', { query: { lang } })]).then(([en, own]) => setTexts({ en: en.strings, own: own.strings }), say);
  }, [lang]);
  const rows = texts ? Object.entries(texts.en).filter(([k, v]) => `${k} ${v} ${texts.own[k]}`.toLowerCase().includes(q.toLowerCase())) : [];
  return (
    <>
      <Bar><Pick label="Language" value={lang} onChange={setLang} options={LANGUAGES.map((l) => [l.code, l.name] as const)} /><Input type="search" aria-label="Search interface texts" placeholder="Search interface texts" value={q} onChange={(e) => setQ(e.target.value)} /></Bar>
      {!texts && <Loading />}
      <ul className="space-y-2">{rows.map(([k, v]) => <li key={`${lang}${k}`}><form className="grid items-center gap-2 rounded-card border border-line bg-surface p-3 md:grid-cols-[1fr_1fr_auto]" onSubmit={async (e) => { e.preventDefault(); await save('/translations/ui', { lang, field: k, value: String(new FormData(e.currentTarget).get('value')) }); }}><span>{v}</span><Input name="value" aria-label={`Text for ${v}`} lang={lang} dir={languageInfo(lang).dir} defaultValue={texts!.own[k]} /><Button type="submit" size="sm" variant="outline" disabled={busy}>Save</Button></form></li>)}</ul>
    </>
  );
}
export function Languages() {
  const may = useMay();
  const langs = useRemote<{ items: Lang[] }>('/languages');
  const f = useFilters({ lang: '', pending: '1' });
  const { data, reload } = useRemote<Paged<Row>>('/translations', f.value);
  const [tab, setTab] = useState<'content' | 'interface'>('content');
  const change = async (l: Lang, c: Partial<Lang>) => {
    try {
      await api(`/admin/languages/${l.code}`, { method: 'PUT', body: { isEnabled: l.isEnabled, isReviewed: l.isReviewed, isIndexed: l.isIndexed, ...c } });
      toast.success('Saved');
      void langs.reload();
    } catch (e) {
      say(e);
    }
  };
  return (
    <>
      <Head title="Languages" lead="Turn a language off to hide it from visitors, or keep it on the site and only hide it from search engines." />
      <Table rows={langs.data?.items.map((l) => ({ ...l, id: l.code }))} busy={langs.busy} columns={[
        { name: 'Language', cell: (l) => <><span className="font-semibold">{l.name}</span> <span lang={l.code}>{l.nativeName}</span></> }, { name: 'Waiting', cell: (l) => (l.pending ? <button type="button" className="link" onClick={() => { setTab('content'); f.set({ lang: l.code, pending: '1' }); }}>{l.pending} texts to review</button> : 'None') },
        { name: 'On', cell: (l) => <fieldset disabled={!may('settings.edit') || l.code === 'en'}><Toggle label={<span className="md:sr-only">On the site</span>} checked={l.isEnabled} disabled={!may('settings.edit') || l.code === 'en'} onChange={(isEnabled) => change(l, { isEnabled })} /></fieldset> },
        { name: 'Reviewed by a native reader', cell: (l) => <Toggle label={<span className="md:sr-only">Reviewed</span>} checked={l.isReviewed} disabled={!may('settings.edit') || l.code === 'en'} onChange={(isReviewed) => change(l, { isReviewed })} /> },
        { name: 'Offered to search engines', cell: (l) => <Toggle label={<span className="md:sr-only">In search engines</span>} checked={l.isIndexed} disabled={!may('settings.edit')} onChange={(isIndexed) => change(l, { isIndexed })} /> },
      ]} />
      <div role="tablist" className="mt-10 mb-4 flex gap-2">{([['content', 'Festival texts'], ['interface', 'Interface texts']] as const).map(([k, l]) => <Button key={k} role="tab" aria-selected={tab === k} variant={tab === k ? 'primary' : 'outline'} onClick={() => setTab(k)}>{l}</Button>)}</div>
      {tab === 'interface' ? <InterfaceText /> : (
        <>
          <Bar><Pick label="Language" value={f.value.lang} onChange={(lang) => f.set({ lang })} options={[['', 'All languages'], ...LANGUAGES.filter((l) => l.code !== 'en').map((l) => [l.code, l.name] as const)]} /><Pick label="Status" value={f.value.pending} onChange={(pending) => f.set({ pending })} options={[['1', 'Waiting for review'], ['', 'All']]} /></Bar>
          {!data ? <Loading /> : data.items.length === 0 ? <p className="text-muted">Nothing is waiting.</p> : <ul className="space-y-3">{data.items.map((r) => <TranslationRow key={r.id} r={r} onDone={reload} />)}</ul>}
          <Pager data={data} onPage={(page) => f.set({ page })} />
        </>
      )}
    </>
  );
}
