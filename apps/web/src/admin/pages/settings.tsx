import type { SiteInfo } from '@sendwish/shared';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field, Input } from '@/components/ui/form';
import { api } from '@/lib/api';
import { formatDate } from '@/lib/i18n';
import { Badge, Confirm, Head, Loading, remove, say, Switches, Table, Toggle, useMay, useRemote, useSave } from '../kit';

type Settings = Pick<SiteInfo, 'siteName' | 'tagline' | 'contactEmail' | 'social' | 'home' | 'banner' | 'defaults' | 'sharing' | 'uploads'> & { seo: { indexing: boolean; googleVerification: string } };
const CHANNELS: Record<string, string> = { whatsapp: 'WhatsApp', telegram: 'Telegram', facebook: 'Facebook', x: 'X', sms: 'SMS', email: 'Email' };
export function SettingsPage() {
  const { data } = useRemote<Settings>('/settings');
  const [s, setS] = useState<Settings | null>(null);
  const { errors, busy, save } = useSave();
  useEffect(() => { if (data) setS(data); }, [data]);
  if (!s) return <Loading />;
  const set = (c: Partial<Settings>) => setS({ ...s, ...c });
  return (
    <form noValidate className="max-w-3xl space-y-8" onSubmit={(e) => { e.preventDefault(); void save('/settings', s, 'PUT'); }}>
      <Head title="Settings"><Button type="submit" disabled={busy}>Save</Button></Head>
      <section className="grid gap-4 sm:grid-cols-2">
        <Field label="Site name" error={errors.siteName}>{(p) => <Input {...p} maxLength={40} value={s.siteName} onChange={(e) => set({ siteName: e.target.value })} />}</Field>
        <Field label="Contact email" hint="Shown on the contact page." error={errors.contactEmail}>{(p) => <Input {...p} type="email" value={s.contactEmail} onChange={(e) => set({ contactEmail: e.target.value })} />}</Field>
        <Field label="Tagline" className="sm:col-span-2" error={errors.tagline}>{(p) => <Input {...p} maxLength={160} value={s.tagline} onChange={(e) => set({ tagline: e.target.value })} />}</Field>
        {(['facebook', 'instagram', 'x', 'youtube'] as const).map((k) => <Field key={k} label={`${k === 'x' ? 'X' : k[0]!.toUpperCase() + k.slice(1)} page`} hint="Empty hides the link." error={errors[`social.${k}`]}>{(p) => <Input {...p} type="url" placeholder="https://" value={s.social[k]} onChange={(e) => set({ social: { ...s.social, [k]: e.target.value } })} />}</Field>)}
        <Field label="Default country" hint="Two letters, used until a visitor chooses." error={errors['defaults.country']}>{(p) => <Input {...p} maxLength={2} value={s.defaults.country} onChange={(e) => set({ defaults: { ...s.defaults, country: e.target.value.toUpperCase() } })} />}</Field>
        <Field label="Default time zone" error={errors['defaults.timezone']}>{(p) => <Input {...p} value={s.defaults.timezone} onChange={(e) => set({ defaults: { ...s.defaults, timezone: e.target.value } })} />}</Field>
      </section>
      <section><h2 className="mb-3 text-2xl">Sharing buttons</h2><Switches>{Object.entries(CHANNELS).map(([k, l]) => <Toggle key={k} label={l} checked={s.sharing[k as 'x']} onChange={(v) => set({ sharing: { ...s.sharing, [k]: v } })} />)}</Switches></section>
      <section><h2 className="mb-3 text-2xl">Photos on cards</h2><Switches><Toggle label="Visitors can add a photo" checked={s.uploads.photos} onChange={(photos) => set({ uploads: { ...s.uploads, photos } })} /></Switches><Field className="mt-4 max-w-xs" label="Largest file, in MB" error={errors['uploads.maxMegabytes']}>{(p) => <Input {...p} type="number" min={1} max={10} value={s.uploads.maxMegabytes} onChange={(e) => set({ uploads: { ...s.uploads, maxMegabytes: Number(e.target.value) } })} />}</Field></section>
      <section><h2 className="mb-3 text-2xl">Search engines</h2><Switches><Toggle label="Allow search engines" hint="Turn off for a test site." checked={s.seo.indexing} onChange={(indexing) => set({ seo: { ...s.seo, indexing } })} /></Switches><Field className="mt-4" label="Google Search Console code" hint="Only the code, not the whole tag." error={errors['seo.googleVerification']}>{(p) => <Input {...p} value={s.seo.googleVerification} onChange={(e) => set({ seo: { ...s.seo, googleVerification: e.target.value } })} />}</Field></section>
    </form>
  );
}

interface Category { id: string; slug: string; name: string; description: string; sortOrder: number; _count?: { festivals: number } }
export function Categories() {
  const may = useMay();
  const { data, busy, reload } = useRemote<{ items: Category[] }>('/festival-categories');
  const [edit, setEdit] = useState<Partial<Category> | null>(null);
  const { errors, busy: saving, save } = useSave();
  return (
    <>
      <Head title="Categories" lead="Traditions and kinds of occasions.">{may('festivals.edit') && <Button onClick={() => setEdit({})}>Add category</Button>}</Head>
      <Table rows={data?.items} busy={busy} columns={[
        { name: 'Name', cell: (c) => <><span className="font-semibold">{c.name}</span><span className="block text-muted">{c.description}</span></> }, { name: 'Festivals', cell: (c) => c._count?.festivals ?? 0 },
        { name: 'Actions', cell: (c) => may('festivals.edit') && <span className="flex"><Button size="sm" variant="ghost" onClick={() => setEdit(c)}>Edit</Button>{may('festivals.delete') && !c._count?.festivals && <Confirm small label="Delete" title={`Delete ${c.name}?`} text="This cannot be undone." action="Delete it" onYes={remove(`/festival-categories/${c.id}`, reload)} />}</span> },
      ]} />
      <Dialog open={edit !== null} onOpenChange={(o) => !o && setEdit(null)}>{edit && <DialogContent title={edit.id ? 'Edit category' : 'Add category'}>
        <form noValidate className="space-y-4" onSubmit={async (e) => {
          e.preventDefault();
          const v = Object.fromEntries(new FormData(e.currentTarget));
          if (await save(edit.id ? `/festival-categories/${edit.id}` : '/festival-categories', { ...v, sortOrder: Number(v.sortOrder) }, edit.id ? 'PUT' : 'POST')) {
            setEdit(null);
            void reload();
          }
        }}><Field label="Name" error={errors.name}>{(p) => <Input {...p} name="name" defaultValue={edit.name} />}</Field><Field label="Address" error={errors.slug} hint="Small letters, digits and hyphens">{(p) => <Input {...p} name="slug" defaultValue={edit.slug} />}</Field><Field label="Description">{(p) => <Input {...p} name="description" defaultValue={edit.description} />}</Field><Field label="Order" error={errors.sortOrder}>{(p) => <Input {...p} name="sortOrder" type="number" min={0} defaultValue={edit.sortOrder ?? 100} />}</Field><Button type="submit" size="lg" className="w-full" disabled={saving}>Save</Button></form>
      </DialogContent>}</Dialog>
    </>
  );
}

interface Source { id: string; title: string; url: string; status: number | null; checked: string | null; festival: { id: string; name: string } }
export function SourceLinks() {
  const may = useMay();
  const { data, busy, reload } = useRemote<{ items: Source[]; checked: number; total: number }>('/broken-links');
  const [running, setRunning] = useState(false);
  const check = async () => {
    setRunning(true);
    try {
      const r = await api<{ checked: number }>('/admin/broken-links/check', { method: 'POST' });
      toast.success(`${r.checked} links checked`);
      await reload();
    } catch (e) {
      say(e);
    }
    setRunning(false);
  };
  return (
    <>
      <Head title="Source links" lead={data ? `${data.checked} of ${data.total} links have been checked. The site also checks a few every day.` : undefined}>{may('festivals.edit') && <Button disabled={running} onClick={check}>{running ? 'Checking' : 'Check 40 now'}</Button>}</Head>
      <Table rows={data?.items} busy={busy} empty="Every checked link works." columns={[
        { name: 'Link', cell: (l) => <a className="link break-all" href={l.url} target="_blank" rel="noreferrer">{l.title}</a> }, { name: 'Festival', cell: (l) => <Link className="link" to={`/festivals/${l.festival.id}`}>{l.festival.name}</Link> },
        { name: 'Result', cell: (l) => (!l.checked ? <Badge>Not checked yet</Badge> : <Badge tone="bad">{l.status ? `Error ${l.status}` : 'No answer'}</Badge>) }, { name: 'Checked', cell: (l) => (l.checked ? formatDate(l.checked, 'medium') : '') },
      ]} />
    </>
  );
}
