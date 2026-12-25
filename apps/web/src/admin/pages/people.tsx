import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Chips, Field, Input, Select } from '@/components/ui/form';
import { api } from '@/lib/api';
import { formatDate } from '@/lib/i18n';
import { Badge, Bar, Confirm, Head, Loading, Pager, Pick, say, Search, Table, useFilters, useMay, useRemote, useSave, type Paged } from '../kit';

// ---------- Reports ----------
interface Report { id: string; reason: string; details: string | null; status: string; createdAt: string; resolvedBy: string | null; greeting: { token: string; title: string; message: string; senderName: string; recipientName: string | null; status: string } }
const REASON: Record<string, string> = { abusive: 'Hurtful or abusive', spam: 'Spam', impersonation: 'Pretending to be someone', privacy: 'Private details', other: 'Something else' };
export function Reports() {
  const f = useFilters({ status: 'OPEN' });
  const { data, reload } = useRemote<Paged<Report>>('/reports', f.value);
  const act = (id: string, action: string) => () => api(`/admin/reports/${id}`, { body: { action } }).then(() => reload());
  return (
    <>
      <Head title="Reports" lead="Greetings that visitors asked you to look at."><Chips label="Status" hideLabel value={f.value.status} onChange={(status) => f.set({ status })} options={[{ value: 'OPEN', label: 'Open' }, { value: 'RESOLVED', label: 'Blocked' }, { value: 'DISMISSED', label: 'Allowed' }]} /></Head>
      {!data ? <Loading /> : data.items.length === 0 ? <p className="rounded-card border border-dashed border-line p-8 text-center text-muted">No reports here.</p> : (
        <ul className="space-y-4">
          {data.items.map((r) => (
            <li key={r.id} className="rounded-card border border-line bg-surface p-5">
              <div className="flex flex-wrap items-center gap-2"><Badge tone="bad">{REASON[r.reason] ?? r.reason}</Badge><span className="text-muted">{formatDate(r.createdAt, 'medium')}{r.resolvedBy && `, decided by ${r.resolvedBy}`}</span></div>
              {r.details && <p className="mt-2">“{r.details}”</p>}
              <blockquote className="mt-3 border-s-4 border-line ps-4"><p className="font-semibold">{r.greeting.title}</p><p className="break-words whitespace-pre-line">{r.greeting.message}</p><p className="text-muted">From {r.greeting.senderName}{r.greeting.recipientName && ` to ${r.greeting.recipientName}`}</p></blockquote>
              <div className="mt-4 flex flex-wrap gap-2">
                {r.greeting.status === 'ACTIVE' && <Button asChild variant="outline" size="sm"><a href={`/g/${r.greeting.token}`} target="_blank" rel="noreferrer">Open the greeting</a></Button>}
                {r.greeting.status === 'ACTIVE' && <><Confirm small label="Block this greeting" title="Block this greeting?" text="Its link stops working. You can allow it again later." action="Block it" onYes={act(r.id, 'block')} /><Confirm small label="Block it and every copy" title="Block the whole chain?" text="This greeting, the one it came from and every forwarded copy stop working." action="Block them all" onYes={act(r.id, 'blockChain')} /></>}
                {r.status === 'OPEN' && r.greeting.status === 'ACTIVE' && <Button size="sm" variant="outline" onClick={() => act(r.id, 'dismiss')().catch(say)}>Nothing wrong</Button>}
                {r.greeting.status === 'BLOCKED' && <Button size="sm" variant="outline" onClick={() => act(r.id, 'restore')().catch(say)}>Allow it again</Button>}
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pager data={data} onPage={(page) => f.set({ page })} />
    </>
  );
}

// ---------- People ----------
interface User { id: string; email: string; name: string; status: 'ACTIVE' | 'BANNED'; role: string | null; createdAt: string; lastLoginAt: string | null; greetings: number }
interface Role { key: string; name: string }
export function Users() {
  const may = useMay();
  const f = useFilters({ q: '', staff: '' });
  const { data, busy, reload } = useRemote<Paged<User> & { roles: Role[] }>('/users', f.value);
  const [adding, setAdding] = useState(false);
  const { errors, busy: saving, save } = useSave();
  const status = (u: User, next: string) => () => api(`/admin/users/${u.id}/status`, { body: { status: next } }).then(() => reload());
  return (
    <>
      <Head title="People" lead="Visitors with an account, and staff.">{may('staff.manage') && <Button onClick={() => setAdding(true)}><Plus />Add staff member</Button>}</Head>
      <Bar><Search label="Search by name or email" value={f.value.q} onChange={(q) => f.set({ q })} /><Pick label="Who" value={f.value.staff} onChange={(staff) => f.set({ staff })} options={[['', 'Everyone'], ['1', 'Staff only']]} /></Bar>
      <Table rows={data?.items} busy={busy} columns={[
        { name: 'Name', cell: (u) => <><span className="font-semibold">{u.name}</span><span className="block break-all text-muted">{u.email}</span></> }, { name: 'Joined', cell: (u) => formatDate(u.createdAt, 'medium') }, { name: 'Greetings', cell: (u) => u.greetings },
        { name: 'Role', cell: (u) => (may('staff.manage') ? <Select aria-label={`Role of ${u.name}`} className="min-h-10 w-auto" value={u.role ?? ''} onChange={(e) => void api(`/admin/users/${u.id}/role`, { body: { role: e.target.value || null } }).then(() => reload(), (x) => { say(x); void reload(); })}><option value="">Visitor</option>{data!.roles.map((r) => <option key={r.key} value={r.key}>{r.name}</option>)}</Select> : (data!.roles.find((r) => r.key === u.role)?.name ?? 'Visitor')) },
        { name: 'Access', cell: (u) => (u.status === 'BANNED' ? <span className="flex items-center gap-2"><Badge tone="bad">Banned</Badge><Button size="sm" variant="ghost" onClick={() => status(u, 'ACTIVE')().catch(say)}>Allow again</Button></span> : <Confirm small label="Ban" title={`Ban ${u.name}?`} text="They are signed out, cannot sign in, and all their greetings stop working." action="Ban" onYes={status(u, 'BANNED')} />) },
      ]} />
      <Pager data={data} onPage={(page) => f.set({ page })} />
      <Dialog open={adding} onOpenChange={setAdding}><DialogContent title="Add staff member" description="Tell them the password in person. They can change it in their account.">
        <form noValidate className="space-y-4" onSubmit={async (e) => {
          e.preventDefault();
          if (await save('/users', Object.fromEntries(new FormData(e.currentTarget)))) {
            setAdding(false);
            void reload();
          }
        }}>
          <Field label="Name" error={errors.name}>{(p) => <Input {...p} name="name" autoComplete="off" />}</Field><Field label="Email" error={errors.email}>{(p) => <Input {...p} name="email" type="email" autoComplete="off" />}</Field>
          <Field label="First password" hint="At least 10 characters" error={errors.password}>{(p) => <Input {...p} name="password" type="password" autoComplete="new-password" />}</Field>
          <Field label="Role" error={errors.role}>{(p) => <Select {...p} name="role" defaultValue="editor">{data?.roles.map((r) => <option key={r.key} value={r.key}>{r.name}</option>)}</Select>}</Field>
          <Button type="submit" size="lg" className="w-full" disabled={saving}>Add</Button>
        </form>
      </DialogContent></Dialog>
    </>
  );
}

// ---------- Activity ----------
interface Entry { id: string; action: string; entityType: string; details: Record<string, unknown> | null; createdAt: string; user: { name: string } | null }
export function Activity() {
  const [page, setPage] = useState(1);
  const { data, busy } = useRemote<Paged<Entry>>('/activity', { page });
  return (
    <>
      <Head title="Activity" lead="Every change made in this admin area." />
      <Table rows={data?.items} busy={busy} columns={[
        { name: 'When', cell: (e) => new Date(e.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) }, { name: 'Who', cell: (e) => e.user?.name ?? 'Deleted account' }, { name: 'What', cell: (e) => `${e.action} ${e.entityType}` },
        { name: 'Details', cell: (e) => <span className="break-words text-muted">{e.details ? Object.entries(e.details).map(([k, v]) => `${k}: ${String(v)}`).join(', ') : ''}</span> },
      ]} />
      <Pager data={data} onPage={setPage} />
    </>
  );
}
