import { languageInfo, LANGUAGES } from '@sendwish/shared';
import { Download, Plus, Upload } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field, Select, Textarea } from '@/components/ui/form';
import { api } from '@/lib/api';
import { Badge, Bar, Confirm, FileButton, Head, Pager, Pick, remove, REVIEW, ReportList, ReviewBadge, ReviewSelect, Search, Switches, Table, Toggle, useFestivals, useFilters, useRemote, useSave, type FestivalOption, type Paged, type Review } from '../kit';

interface Wish { id: string; festival: string; festivalName: string; lang: string; text: string; categories: string[]; isFeatured: boolean; isPublished: boolean; reviewStatus: Review; copyCount: number; shareCount: number; useCount: number }
type Draft = Omit<Wish, 'id' | 'festivalName' | 'copyCount' | 'shareCount' | 'useCount'> & { id?: string };
interface Category { slug: string; name: string }

function Editor({ start, festivals, categories, onDone }: { start: Draft; festivals: FestivalOption[]; categories: Category[]; onDone: () => void }) {
  const [w, setW] = useState(start);
  const { errors, busy, save } = useSave();
  const set = (c: Partial<Draft>) => setW({ ...w, ...c });
  return (
    <DialogContent title={w.id ? 'Edit message' : 'Add message'} className="sm:w-[min(44rem,94vw)]">
      <form noValidate className="space-y-4" onSubmit={async (e) => {
        e.preventDefault();
        const { id, ...body } = w;
        if (await save(id ? `/wishes/${id}` : '/wishes', { festival: body.festival, lang: body.lang, text: body.text, categories: body.categories, isFeatured: body.isFeatured, isPublished: body.isPublished, reviewStatus: body.reviewStatus }, id ? 'PUT' : 'POST')) onDone();
      }}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Occasion" error={errors.festival}>{(p) => <Select {...p} value={w.festival} onChange={(e) => set({ festival: e.target.value })}><option value="">Choose</option>{festivals.map((f) => <option key={f.slug} value={f.slug}>{f.name}</option>)}</Select>}</Field>
          <Field label="Language">{(p) => <Select {...p} value={w.lang} onChange={(e) => set({ lang: e.target.value })}>{LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}</Select>}</Field>
        </div>
        <Field label="Message" error={errors.text} hint={`${w.text.length} of 700 characters`}>{(p) => <Textarea {...p} rows={4} maxLength={700} dir={languageInfo(w.lang).dir} lang={w.lang} value={w.text} onChange={(e) => set({ text: e.target.value })} />}</Field>
        <fieldset aria-describedby="cat-error"><legend className="mb-2 font-semibold">Categories</legend>{errors.categories && <p id="cat-error" className="mb-2 font-semibold text-danger">{errors.categories}</p>}<div className="flex flex-wrap gap-x-5 gap-y-1">{categories.map((c) => <label key={c.slug} className="flex min-h-9 items-center gap-2"><input type="checkbox" className="size-5 accent-accent" checked={w.categories.includes(c.slug)} onChange={(e) => set({ categories: e.target.checked ? [...w.categories, c.slug] : w.categories.filter((x) => x !== c.slug) })} />{c.name}</label>)}</div></fieldset>
        <Switches><Toggle label="Published" checked={w.isPublished} onChange={(isPublished) => set({ isPublished })} /><Toggle label="Featured" checked={w.isFeatured} onChange={(isFeatured) => set({ isFeatured })} /></Switches>
        <ReviewSelect value={w.reviewStatus} onChange={(reviewStatus) => set({ reviewStatus })} />
        <Button type="submit" size="lg" className="w-full" disabled={busy}>Save</Button>
      </form>
    </DialogContent>
  );
}
export default function Wishes() {
  const f = useFilters({ q: '', festival: '', lang: '', status: '' });
  const { data, busy, reload } = useRemote<Paged<Wish>>('/wishes', f.value);
  const festivals = useFestivals();
  const [categories, setCategories] = useState<Category[]>([]);
  const [edit, setEdit] = useState<Draft | null>(null);
  const [problems, setProblems] = useState<{ row: number; message: string }[]>([]);
  const { save, busy: saving } = useSave();
  useEffect(() => void api<{ items: Category[] }>('/wish-categories').then((r) => setCategories(r.items), () => {}), []);
  const upload = async (file: File) => {
    const text = await file.text();
    let body: unknown = { csv: text };
    if (file.name.endsWith('.json')) {
      try {
        const j = JSON.parse(text);
        body = { items: Array.isArray(j) ? j : j.items };
      } catch {
        return void toast.error('This is not a valid JSON file');
      }
    }
    const r = await save<{ added: number; duplicates: number; errors: { row: number; message: string }[] }>('/wishes/import', body, 'POST', '');
    if (!r) return;
    toast.success(`${r.added} added, ${r.duplicates} already in the library`);
    setProblems(r.errors);
    void reload();
  };
  return (
    <>
      <Head title="Messages" lead="The library people copy from and put on cards.">
        <Button asChild variant="outline"><a href="/api/v1/admin/wishes/export"><Download />Export</a></Button>
        <FileButton accept=".csv,.json" disabled={saving} label={<><Upload />Import</>} onFile={upload} />
        <Button onClick={() => setEdit({ festival: f.value.festival, lang: f.value.lang || 'en', text: '', categories: [], isFeatured: false, isPublished: true, reviewStatus: 'NEEDS_REVIEW' })}><Plus />Add message</Button>
      </Head>
      <p className="mb-4 text-muted">To import, use a CSV file with the columns festival, lang, text, categories (separated by spaces), featured, published and review. An export has the same columns.</p>
      <ReportList title="These rows were not added" lines={problems} />
      <Bar><Search label="Search messages" value={f.value.q} onChange={(q) => f.set({ q })} /><Pick label="Occasion" value={f.value.festival} onChange={(festival) => f.set({ festival })} options={[['', 'All occasions'], ...festivals.map((x) => [x.slug, x.name] as const)]} /><Pick label="Language" value={f.value.lang} onChange={(lang) => f.set({ lang })} options={[['', 'All languages'], ...LANGUAGES.map((l) => [l.code, l.name] as const)]} /><Pick label="Review status" value={f.value.status} onChange={(status) => f.set({ status })} options={[['', 'Any review status'], ...Object.entries(REVIEW)]} /></Bar>
      <Table rows={data?.items} busy={busy} empty="No messages match." columns={[
        { name: 'Message', className: 'md:w-1/2', cell: (w) => <span lang={w.lang} dir={languageInfo(w.lang).dir} className="line-clamp-3">{w.text}</span> },
        { name: 'Occasion', cell: (w) => <>{w.festivalName}<span className="block text-muted">{languageInfo(w.lang).name}</span></> },
        { name: 'Used', cell: (w) => <span title={`${w.useCount} on cards, ${w.copyCount} copied, ${w.shareCount} shared`} className="tabular-nums">{w.useCount + w.copyCount + w.shareCount}</span> },
        { name: 'Status', cell: (w) => <span className="flex flex-wrap gap-1.5"><ReviewBadge status={w.reviewStatus} />{!w.isPublished && <Badge>Hidden</Badge>}{w.isFeatured && <Badge>Featured</Badge>}</span> },
        { name: 'Actions', cell: (w) => <span className="flex"><Button variant="ghost" size="sm" onClick={() => setEdit(w)}>Edit</Button><Confirm small label="Delete" title="Delete this message?" text="Cards that already use it keep their text." action="Delete it" onYes={remove(`/wishes/${w.id}`, reload)} /></span> },
      ]} />
      <Pager data={data} onPage={(page) => f.set({ page })} />
      <Dialog open={edit !== null} onOpenChange={(o) => !o && setEdit(null)}>{edit && <Editor start={edit} festivals={festivals} categories={categories} onDone={() => { setEdit(null); void reload(); }} />}</Dialog>
    </>
  );
}
