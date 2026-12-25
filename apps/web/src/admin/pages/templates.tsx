import { ANIMATIONS, EFFECTS, FONTS, LAYOUT_IDS, type Design } from '@sendwish/shared';
import { MOTIF_IDS, PALETTES } from '@sendwish/templates';
import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field, Input, Select } from '@/components/ui/form';
import { GreetingCard } from '@/greeting/card';
import { api } from '@/lib/api';
import { Badge, Bar, Confirm, FileButton, Head, Loading, Pager, Pick, remove, say, Search, Switches, Toggle, useFestivals, useFilters, useRemote, useSave, type FestivalOption, type Paged } from '../kit';

interface Template { id?: string; slug: string; name: string; type: string; festival: string | null; greeting: string; style: string; design: Design; languages: string[]; backgroundId: string | null; backgroundUrl: string | null; isActive: boolean; isFeatured: boolean; sortOrder: number; useCount: number }
interface Style { slug: string; name: string }
const TYPES = [['STATIC', 'Still'], ['ANIMATED', 'Animated'], ['INTERACTIVE', 'Opens like a letter'], ['FULLSCREEN', 'Full screen'], ['IMAGE', 'Photo background']] as const;
const slugOf = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const preview = (t: Template) => ({ title: t.greeting, message: 'The message people write appears here.', senderName: 'Your name', lang: 'en', design: t.design, backgroundUrl: t.backgroundUrl });

function Editor({ start, festivals, styles, onDone }: { start: Template; festivals: FestivalOption[]; styles: Style[]; onDone: () => void }) {
  const [t, setT] = useState(start);
  const { errors, busy, save } = useSave();
  const set = (c: Partial<Template>) => setT((x) => ({ ...x, ...c }));
  const design = (c: Partial<Design>) => setT((x) => ({ ...x, design: { ...x.design, ...c } }));
  const pick = (label: string, value: string, onChange: (v: string) => void, options: readonly (readonly [string, string])[], error?: string) => <Field label={label} error={error}>{(p) => <Select {...p} value={value} onChange={(e) => onChange(e.target.value)}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select>}</Field>;
  const same = (ids: readonly string[]) => ids.map((i) => [i, i.charAt(0).toUpperCase() + i.slice(1)] as const);
  return (
    <DialogContent title={t.id ? 'Edit template' : 'Add template'} className="sm:w-[min(60rem,96vw)]">
      <form noValidate className="grid gap-6 md:grid-cols-[1fr_17rem]" onSubmit={async (e) => {
        e.preventDefault();
        const { slug, name, type, festival, style, languages, backgroundId, isActive, isFeatured, sortOrder } = t;
        if (await save(t.id ? `/templates/${t.id}` : '/templates', { slug, name, type, festival, style, design: t.design, languages, backgroundId, isActive, isFeatured, sortOrder }, t.id ? 'PUT' : 'POST')) onDone();
      }}>
        <div className="grid content-start gap-4 sm:grid-cols-2">
          <Field label="Name" error={errors.name}>{(p) => <Input {...p} value={t.name} maxLength={100} onChange={(e) => set({ name: e.target.value, ...(t.id ? {} : { slug: slugOf(e.target.value) }) })} />}</Field>
          <Field label="Address" error={errors.slug}>{(p) => <Input {...p} value={t.slug} onChange={(e) => set({ slug: e.target.value })} />}</Field>
          {pick('Occasion', t.festival ?? '', (v) => { const f = festivals.find((x) => x.slug === v); set({ festival: v || null, greeting: f?.greeting ?? 'Best wishes' }); if (f && !t.id) design({ scene: f.scene, palette: f.palette }); }, [['', 'Any occasion'], ...festivals.map((f) => [f.slug, f.name] as const)], errors.festival)}
          {pick('Style', t.style, (style) => set({ style }), [['', 'Choose'], ...styles.map((s) => [s.slug, s.name] as const)], errors.style)}
          {pick('Kind', t.type, (type) => set({ type }), TYPES)}{pick('Drawing', t.design.scene, (scene) => design({ scene }), MOTIF_IDS.map((m) => [m, m] as const))}
          {pick('Colours', t.design.palette, (palette) => design({ palette }), Object.entries(PALETTES).map(([k, p]) => [k, p.name] as const))}{pick('Layout', t.design.layout, (v) => design({ layout: v as Design['layout'] }), same(LAYOUT_IDS))}
          {pick('Background', t.design.tone, (v) => design({ tone: v as Design['tone'] }), [['dark', 'Deep'], ['light', 'Light']])}{pick('Lettering', t.design.font, (v) => design({ font: v as Design['font'] }), FONTS.map((f) => [f.id, f.name] as const))}
          {pick('Movement', t.design.animation, (v) => design({ animation: v as Design['animation'] }), same(ANIMATIONS))}{pick('Effect', t.design.effect, (v) => design({ effect: v as Design['effect'] }), same(EFFECTS))}
          {pick('Opening', t.design.opening, (v) => design({ opening: v as Design['opening'] }), [['none', 'Straight away'], ['envelope', 'In an envelope']])}
          <Field label="Order" hint="Lower numbers come first.">{(p) => <Input {...p} type="number" min={0} max={1000} value={t.sortOrder} onChange={(e) => set({ sortOrder: Number(e.target.value) })} />}</Field>
          <div className="sm:col-span-2"><p className="mb-1.5 font-semibold">Photo background</p><p className="mb-2 text-muted">Upload only pictures you made or have a licence for. They are saved as WebP and AVIF.</p><div className="flex flex-wrap gap-2"><FileButton accept="image/*" label="Upload a picture" onFile={async (file) => {
            const body = new FormData();
            body.append('file', file);
            try {
              const m = await api<{ id: string; url: string }>('/admin/media/background', { body });
              set({ backgroundId: m.id, backgroundUrl: m.url, type: 'IMAGE' });
            } catch (e) {
              say(e);
            }
          }} />{t.backgroundId && <Button variant="ghost" onClick={() => set({ backgroundId: null, backgroundUrl: null, type: 'STATIC' })}>Remove the picture</Button>}</div>{errors.backgroundId && <p className="mt-1 font-semibold text-danger">{errors.backgroundId}</p>}</div>
        </div>
        <div className="space-y-4"><GreetingCard card={preview(t)} className="w-full rounded-2xl" /><Switches><Toggle label="Available" checked={t.isActive} onChange={(isActive) => set({ isActive })} /><Toggle label="Featured" checked={t.isFeatured} onChange={(isFeatured) => set({ isFeatured })} /></Switches><Button type="submit" size="lg" className="w-full" disabled={busy}>Save</Button></div>
      </form>
    </DialogContent>
  );
}
export default function Templates() {
  const f = useFilters({ q: '', festival: '', style: '' });
  const { data, busy, reload } = useRemote<Paged<Template & { id: string }>>('/templates', f.value);
  const festivals = useFestivals();
  const [styles, setStyles] = useState<Style[]>([]);
  const [edit, setEdit] = useState<Template | null>(null);
  useEffect(() => void api<{ items: Style[] }>('/template-styles').then((r) => setStyles(r.items), () => {}), []);
  const blank: Template = { slug: '', name: '', type: 'ANIMATED', festival: null, greeting: 'Best wishes', style: '', languages: [], backgroundId: null, backgroundUrl: null, isActive: true, isFeatured: false, sortOrder: 0, useCount: 0, design: { scene: 'bouquet', palette: 'marigold', layout: 'spread', tone: 'dark', font: 'rozha', animation: 'rise', effect: 'sparkles', opening: 'none', textColour: null, background: null, music: false, sound: 'box' } };
  return (
    <>
      <Head title="Templates" lead="Changing a template does not change cards people already made."><Button onClick={() => setEdit(blank)}><Plus />Add template</Button></Head>
      <Bar><Search label="Search templates" value={f.value.q} onChange={(q) => f.set({ q })} /><Pick label="Occasion" value={f.value.festival} onChange={(festival) => f.set({ festival })} options={[['', 'All occasions'], ...festivals.map((x) => [x.slug, x.name] as const)]} /><Pick label="Style" value={f.value.style} onChange={(style) => f.set({ style })} options={[['', 'All styles'], ...styles.map((s) => [s.slug, s.name] as const)]} /></Bar>
      {!data ? <Loading /> : (
        <ul className={`grid grid-cols-2 gap-5 sm:grid-cols-3 xl:grid-cols-6 ${busy ? 'opacity-60' : ''}`}>
          {data.items.map((t) => <li key={t.id}><GreetingCard card={preview(t)} className="w-full rounded-xl" /><p className="mt-2 leading-tight font-semibold">{t.name}</p><p className="text-muted">{t.useCount} used {!t.isActive && <Badge>Hidden</Badge>} {t.isFeatured && <Badge>Featured</Badge>}</p><span className="-ms-3 flex"><Button variant="ghost" size="sm" onClick={() => setEdit(t)}>Edit</Button><Confirm small label="Delete" title={`Delete ${t.name}?`} text="Cards that already use it stay as they are." action="Delete it" onYes={remove(`/templates/${t.id}`, reload)} /></span></li>)}
        </ul>
      )}
      <Pager data={data} onPage={(page) => f.set({ page })} />
      <Dialog open={edit !== null} onOpenChange={(o) => !o && setEdit(null)}>{edit && <Editor start={edit} festivals={festivals} styles={styles} onDone={() => { setEdit(null); void reload(); }} />}</Dialog>
    </>
  );
}
