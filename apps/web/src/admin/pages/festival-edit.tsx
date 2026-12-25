import { languageInfo, LANGUAGES } from '@sendwish/shared';
import { MOTIF_IDS, PALETTES } from '@sendwish/templates';
import { Plus, Trash2 } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Button } from '@/components/ui/button';
import { Field, Input, Select, Textarea } from '@/components/ui/form';
import { api } from '@/lib/api';
import { formatDate } from '@/lib/i18n';
import { tile } from '@/lib/utils';
import { Confirm, FileButton, Head, Loading, remove, ReviewSelect, say, Switches, Toggle, useMay, useRemote, useSave, type Review } from '../kit';
import { RuleEditor, type Rule } from '../rule-editor';

interface DateRow { date: string; endDate: string | null; region: string; source: string; sourceUrl: string | null; note: string | null }
interface Festival {
  id?: string; slug: string; name: string; altNames: string[]; kind: string; category: string; categories: string[]; tradition: string | null; countries: string[]; greeting: string; summary: string; description: string;
  calendarSystem: string; dateRule: Rule | null; dateMethod: string; durationDays: number; languages: string[]; scene: string; palette: string; wishesPath: string; importance: number; isMajor: boolean; isPublished: boolean; reviewStatus: Review;
  imageId: string | null; imageUrl?: string | null; seoTitle: string | null; seoDescription: string | null; sections: { section: string; lang: string; body: string }[]; sources: { title: string; publisher: string; url: string }[];
  regions: { country: string; state: string; localName: string | null; note: string | null; dateOffset: number }[]; dates: DateRow[]; translations: { lang: string; field: string; value: string; status: Review }[];
}
const EMPTY: Festival = { slug: '', name: '', altNames: [], kind: 'FESTIVAL', category: '', categories: [], tradition: null, countries: ['IN'], greeting: '', summary: '', description: '', calendarSystem: 'GREGORIAN', dateRule: null, dateMethod: '', durationDays: 1, languages: [], scene: 'lights', palette: 'marigold', wishesPath: '', importance: 50, isMajor: false, isPublished: false, reviewStatus: 'DRAFT', imageId: null, seoTitle: null, seoDescription: null, sections: [], sources: [], regions: [], dates: [], translations: [] };
const SECTIONS: Record<string, string> = { HISTORY: 'History', ORIGIN: 'Origin', WHY: 'Why it is celebrated', SIGNIFICANCE: 'Significance', TRADITIONS: 'Traditions and customs', CELEBRATION: 'How people celebrate', FOOD: 'Food', SYMBOLS: 'Symbols', REGIONAL: 'Around the regions' };
const SYSTEMS: [string, string][] = [['GREGORIAN', 'Gregorian'], ['HINDU_LUNAR', 'Hindu lunar'], ['HINDU_SOLAR', 'Hindu solar'], ['HIJRI', 'Hijri'], ['CHINESE', 'Chinese'], ['HEBREW', 'Hebrew'], ['PERSIAN', 'Persian'], ['CHRISTIAN', 'Christian (Easter)'], ['TIBETAN', 'Tibetan'], ['NONE', 'No calendar']];
const list = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean);
const slugOf = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const Group = ({ title, lead, children }: { title: string; lead?: string; children: ReactNode }) => <section className="rounded-card border border-line bg-surface p-5"><h2 className="text-2xl">{title}</h2>{lead && <p className="mt-1 text-muted">{lead}</p>}<div className="mt-4 space-y-4">{children}</div></section>;
/** Rows that can be added and taken away. */
function Rows<T>({ items, onChange, blank, add, children }: { items: T[]; onChange: (v: T[]) => void; blank: T; add: string; children: (item: T, set: (c: Partial<T>) => void, i: number) => ReactNode }) {
  return (
    <>
      {items.map((item, i) => <div key={i} className="flex items-start gap-2 border-t border-line pt-4"><div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-2">{children(item, (c) => onChange(items.map((x, k) => (k === i ? { ...x, ...c } : x))), i)}</div><Button variant="ghost" size="icon" aria-label={`Remove row ${i + 1}`} onClick={() => onChange(items.filter((_, k) => k !== i))}><Trash2 /></Button></div>)}
      <Button variant="outline" size="sm" onClick={() => onChange([...items, blank])}><Plus />{add}</Button>
    </>
  );
}
const FIELDS = [['name', 'Name', 1], ['greeting', 'Greeting on cards', 1], ['summary', 'One-sentence summary', 2], ['description', 'Introduction', 4], ['dateMethod', 'How the date is found', 2]] as const;
/** The whole page in one other language, next to the English text. */
function TranslatedPage({ f, set, errors }: { f: Festival; set: (c: Partial<Festival>) => void; errors: Record<string, string> }) {
  const [lang, setLang] = useState('hi');
  const own = f.translations.filter((t) => t.lang === lang);
  const status = own.some((t) => t.status !== 'REVIEWED') ? own.find((t) => t.status !== 'REVIEWED')!.status : own.length ? 'REVIEWED' : 'NEEDS_REVIEW';
  const setText = (field: string, value: string) => {
    const at = f.translations.findIndex((t) => t.lang === lang && t.field === field);
    set({ translations: at < 0 ? [...f.translations, { lang, field, value, status }] : value ? f.translations.map((t, i) => (i === at ? { ...t, value } : t)) : f.translations.filter((_, i) => i !== at) });
  };
  const setSection = (section: string, body: string) => {
    const at = f.sections.findIndex((s) => s.lang === lang && s.section === section);
    set({ sections: at < 0 ? [...f.sections, { section, lang, body }] : body ? f.sections.map((s, i) => (i === at ? { ...s, body } : s)) : f.sections.filter((_, i) => i !== at) });
  };
  const area = { lang, dir: languageInfo(lang).dir };
  return (
    <Group title="Other languages" lead="An empty text shows in English on the page.">
      <Field label="Language">{(p) => <Select {...p} value={lang} onChange={(e) => setLang(e.target.value)}>{LANGUAGES.filter((l) => l.code !== 'en').map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}</Select>}</Field>
      {FIELDS.map(([field, label, rows]) => <Field key={field} label={label} hint={f[field] || undefined} error={errors[`translations.${f.translations.findIndex((t) => t.lang === lang && t.field === field)}.value`]}>{(p) => <Textarea {...p} {...area} rows={rows} value={own.find((t) => t.field === field)?.value ?? ''} onChange={(e) => setText(field, e.target.value)} />}</Field>)}
      {Object.entries(SECTIONS).filter(([k]) => f.sections.some((s) => s.section === k)).map(([k, label]) => <Field key={k} label={label} hint={f.sections.find((s) => s.lang === 'en' && s.section === k)?.body}>{(p) => <Textarea {...p} {...area} rows={3} value={f.sections.find((s) => s.lang === lang && s.section === k)?.body ?? ''} onChange={(e) => setSection(k, e.target.value)} />}</Field>)}
      {own.length > 0 && <ReviewSelect value={status} onChange={(status) => set({ translations: f.translations.map((t) => (t.lang === lang ? { ...t, status } : t)) })} />}
    </Group>
  );
}
export default function FestivalEdit() {
  const { id } = useParams();
  const may = useMay();
  const navigate = useNavigate();
  const { data } = useRemote<Festival>(id ? `/festivals/${id}` : null);
  const cats = useRemote<{ items: { slug: string; name: string }[] }>('/festival-categories').data?.items ?? [];
  const [f, setF] = useState<Festival | null>(id ? null : EMPTY);
  const { errors, busy, save } = useSave();
  useEffect(() => { if (data) setF(data); }, [data]);
  if (!f) return <Loading />;
  const set = (c: Partial<Festival>) => setF({ ...f, ...c });
  const text = (key: 'name' | 'slug' | 'greeting' | 'tradition' | 'wishesPath' | 'dateMethod' | 'seoTitle' | 'seoDescription' | 'summary' | 'description', label: string, o: { rows?: number; hint?: string; max?: number } = {}) => (
    <Field label={label} hint={o.hint} error={errors[key]}>{(p) => (o.rows ? <Textarea {...p} rows={o.rows} maxLength={o.max} value={f[key] ?? ''} onChange={(e) => set({ [key]: e.target.value })} /> : <Input {...p} maxLength={o.max} value={f[key] ?? ''} onChange={(e) => set({ [key]: e.target.value })} />)}</Field>
  );
  const choose = (key: 'kind' | 'category' | 'calendarSystem' | 'scene' | 'palette', label: string, options: (readonly [string, string])[]) => <Field label={label} error={errors[key]}>{(p) => <Select {...p} value={f[key]} onChange={(e) => set({ [key]: e.target.value })}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select>}</Field>;
  const submit = async () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id: _id, imageUrl, ...body } = f as Festival & { sourceStatus?: unknown };
    delete body.sourceStatus;
    const r = await save<{ id: string }>(id ? `/festivals/${id}` : '/festivals', body, id ? 'PUT' : 'POST');
    if (r && !id) navigate(`/festivals/${r.id}`, { replace: true });
  };
  const upload = async (file: File) => {
    const body = new FormData();
    body.append('file', file);
    try {
      const m = await api<{ id: string; url: string }>('/admin/media/festival', { body });
      set({ imageId: m.id, imageUrl: m.url });
    } catch (e) {
      say(e);
    }
  };
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); void submit(); }}>
      <Head title={f.name || 'New festival'} lead={<Link className="link" to="/festivals">All festivals</Link>}>
        {id && f.isPublished && <Button asChild variant="outline"><a href={`/festivals/${f.slug}`} target="_blank" rel="noreferrer">View page</a></Button>}
        {id && may('festivals.delete') && <Confirm label="Delete" title={`Delete ${f.name}?`} text="The page, its messages and its dates are deleted. This cannot be undone. To hide it instead, turn off “Published”." action="Delete it" onYes={remove(`/festivals/${id}`, () => navigate('/festivals'))} />}
        {may('festivals.edit') && <Button type="submit" disabled={busy}>Save</Button>}
      </Head>
      <fieldset disabled={!may('festivals.edit')} className="grid items-start gap-5 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-5">
          <Group title="Basics">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name" error={errors.name}>{(p) => <Input {...p} maxLength={100} value={f.name} onChange={(e) => set({ name: e.target.value, ...(id ? {} : { slug: slugOf(e.target.value), wishesPath: `/wishes/${slugOf(e.target.value)}-wishes` }) })} />}</Field>
              {text('greeting', 'Greeting on cards', { max: 80, hint: 'For example Happy Diwali' })}
              {text('slug', 'Address', { hint: 'Changing it breaks links others have saved.' })}{text('wishesPath', 'Address of its messages page')}
              {choose('kind', 'Kind', [['FESTIVAL', 'Festival'], ['OBSERVANCE', 'Observance'], ['NATIONAL_DAY', 'National day'], ['PERSONAL', 'Personal occasion']])}{choose('category', 'Main category', [['', 'Choose'], ...cats.map((c) => [c.slug, c.name] as const)])}
              <Field label="Other names" hint="Separate with commas">{(p) => <Input {...p} defaultValue={f.altNames.join(', ')} onBlur={(e) => set({ altNames: list(e.target.value) })} />}</Field>
              <Field label="Countries" hint="Two-letter codes, such as IN, NP. Empty means everywhere." error={errors.countries}>{(p) => <Input {...p} defaultValue={f.countries.join(', ')} onBlur={(e) => set({ countries: list(e.target.value.toUpperCase()) })} />}</Field>
            </div>
            {text('tradition', 'Tradition')}{text('summary', 'One-sentence summary', { rows: 2, max: 400 })}{text('description', 'Introduction', { rows: 5, max: 5000 })}
          </Group>
          <Group title="Story" lead="Write only what the sources support.">
            {Object.entries(SECTIONS).map(([k, label]) => {
              const at = f.sections.findIndex((s) => s.section === k && s.lang === 'en');
              return <Field key={k} label={label}>{(p) => <Textarea {...p} rows={3} value={at < 0 ? '' : f.sections[at]!.body} onChange={(e) => set({ sections: at < 0 ? [...f.sections, { section: k, lang: 'en', body: e.target.value }] : e.target.value ? f.sections.map((s, i) => (i === at ? { ...s, body: e.target.value } : s)) : f.sections.filter((_, i) => i !== at) })} />}</Field>;
            })}
          </Group>
          <Group title="Sources" lead="A page can be marked as reviewed only when it has a source.">
            <Rows items={f.sources} onChange={(sources) => set({ sources })} blank={{ title: '', publisher: '', url: '' }} add="Add source">{(s, up, i) => <><Field label="Title" error={errors[`sources.${i}.title`]}>{(p) => <Input {...p} value={s.title} onChange={(e) => up({ title: e.target.value })} />}</Field><Field label="Publisher" error={errors[`sources.${i}.publisher`]}>{(p) => <Input {...p} value={s.publisher} onChange={(e) => up({ publisher: e.target.value })} />}</Field><Field label="Link" className="sm:col-span-2" error={errors[`sources.${i}.url`]}>{(p) => <Input {...p} type="url" value={s.url} onChange={(e) => up({ url: e.target.value })} />}</Field></>}</Rows>
          </Group>
          <Group title="Verified dates" lead="An entry here replaces the calculated date for its year. Use it when an authority announces a date.">
            <Rows items={f.dates} onChange={(dates) => set({ dates })} blank={{ date: `${new Date().getFullYear()}-01-01`, endDate: null, region: '', source: '', sourceUrl: null, note: null }} add="Add date">{(d, up, i) => <><Field label="Date" error={errors[`dates.${i}.date`]}>{(p) => <Input {...p} type="date" value={d.date} onChange={(e) => up({ date: e.target.value })} />}</Field><Field label="Last day (optional)">{(p) => <Input {...p} type="date" value={d.endDate ?? ''} onChange={(e) => up({ endDate: e.target.value || null })} />}</Field><Field label="Region" hint="Empty for everywhere, IN for India, IN-KL for Kerala" error={errors[`dates.${i}.region`]}>{(p) => <Input {...p} value={d.region} onChange={(e) => up({ region: e.target.value.toUpperCase() })} />}</Field><Field label="Source" error={errors[`dates.${i}.source`]}>{(p) => <Input {...p} value={d.source} onChange={(e) => up({ source: e.target.value })} />}</Field><Field label="Source link (optional)" className="sm:col-span-2" error={errors[`dates.${i}.sourceUrl`]}>{(p) => <Input {...p} type="url" value={d.sourceUrl ?? ''} onChange={(e) => up({ sourceUrl: e.target.value || null })} />}</Field></>}</Rows>
          </Group>
          <Group title="Regions">
            <Rows items={f.regions} onChange={(regions) => set({ regions })} blank={{ country: 'IN', state: '', localName: null, note: null, dateOffset: 0 }} add="Add region">{(r, up, i) => <><Field label="Country code" error={errors[`regions.${i}.country`]}>{(p) => <Input {...p} maxLength={2} value={r.country} onChange={(e) => up({ country: e.target.value.toUpperCase() })} />}</Field><Field label="State code (optional)" error={errors[`regions.${i}.state`]}>{(p) => <Input {...p} maxLength={3} value={r.state} onChange={(e) => up({ state: e.target.value.toUpperCase() })} />}</Field><Field label="Local name">{(p) => <Input {...p} value={r.localName ?? ''} onChange={(e) => up({ localName: e.target.value || null })} />}</Field><Field label="Days earlier or later" hint="0 for the same day, -1 for a day earlier">{(p) => <Input {...p} type="number" value={r.dateOffset} onChange={(e) => up({ dateOffset: Number(e.target.value) })} />}</Field><Field label="What is different" className="sm:col-span-2">{(p) => <Input {...p} value={r.note ?? ''} onChange={(e) => up({ note: e.target.value || null })} />}</Field></>}</Rows>
          </Group>
          <TranslatedPage f={f} set={set} errors={errors} />
        </div>
        <div className="space-y-5">
          <Group title="Publishing">
            <Switches><Toggle label="Published" checked={f.isPublished} onChange={(isPublished) => set({ isPublished })} /><Toggle label="Major festival" checked={f.isMajor} onChange={(isMajor) => set({ isMajor })} /></Switches>
            <ReviewSelect value={f.reviewStatus} error={errors.sources} hint="Visitors see a note until the page is reviewed." onChange={(reviewStatus) => set({ reviewStatus })} />
            <Field label="Importance" hint="0 to 100. Higher ones come first.">{(p) => <Input {...p} type="number" min={0} max={100} value={f.importance} onChange={(e) => set({ importance: Number(e.target.value) })} />}</Field>
          </Group>
          <Group title="Date">
            {choose('calendarSystem', 'Calendar', SYSTEMS)}
            <RuleEditor value={f.dateRule} onChange={(dateRule) => set({ dateRule })} />
            <Field label="Length in days">{(p) => <Input {...p} type="number" min={1} max={60} value={f.durationDays} onChange={(e) => set({ durationDays: Number(e.target.value) })} />}</Field>
            {text('dateMethod', 'How the date is found, for visitors', { rows: 3 })}
            {f.dates.length > 0 && <p className="text-muted">Verified: {f.dates.map((d) => formatDate(d.date, 'medium')).join('; ')}</p>}
          </Group>
          <Group title="Picture" lead="An original drawing is used unless you upload a photo you have the rights to.">
            <img src={f.imageUrl ?? tile(f.scene, f.palette)} alt="" className="w-full rounded-xl" />
            {choose('scene', 'Drawing', MOTIF_IDS.map((m) => [m, m] as const))}{choose('palette', 'Colours', Object.entries(PALETTES).map(([k, p]) => [k, p.name] as const))}
            <div className="flex flex-wrap gap-2"><FileButton accept="image/*" label="Upload a photo" onFile={upload} />{f.imageId && <Button variant="ghost" onClick={() => set({ imageId: null, imageUrl: null })}>Use the drawing</Button>}</div>
          </Group>
          <Group title="Search engines">{text('seoTitle', 'Title', { max: 120, hint: 'Empty uses a title made from the name and date.' })}{text('seoDescription', 'Description', { rows: 3, max: 320 })}</Group>
        </div>
      </fieldset>
    </form>
  );
}
