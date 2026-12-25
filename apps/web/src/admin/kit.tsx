import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field, Input, Select, Toggle } from '@/components/ui/form';
import { useAccount } from '@/lib/account';
import { api, type ApiError } from '@/lib/api';
import { cn } from '@/lib/utils';

export interface Paged<T> { items: T[]; total: number; page: number; pages: number }
export type Review = 'DRAFT' | 'NEEDS_REVIEW' | 'REVIEWED';
export const REVIEW: Record<Review, string> = { DRAFT: 'Draft', NEEDS_REVIEW: 'Needs review', REVIEWED: 'Reviewed' };
export const say = (e: unknown) => void toast.error((e as ApiError).message);

/** Loads from the admin API, keeps the old rows on screen while new ones arrive. */
export function useRemote<T>(path: string | null, query: Record<string, string | number | undefined> = {}) {
  const [data, setData] = useState<T | null>(null);
  const [busy, setBusy] = useState(false);
  const key = JSON.stringify(query);
  const latest = useRef(0);
  const reload = useCallback(async () => {
    if (!path) return;
    const mine = ++latest.current;
    setBusy(true);
    try {
      const next = await api<T>(`/admin${path}`, { query: JSON.parse(key) });
      if (mine === latest.current) setData(next);
    } catch (e) {
      if (mine === latest.current) say(e);
    } finally {
      if (mine === latest.current) setBusy(false);
    }
  }, [path, key]);
  useEffect(() => void reload(), [reload]);
  return { data, setData, busy, reload };
}
export const useMay = () => {
  const { user } = useAccount();
  return (permission: string) => user?.permissions.includes(permission) ?? false;
};
/** A save call with its field errors. */
export function useSave() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const save = async <T,>(path: string, body: unknown, method = 'POST', done = 'Saved'): Promise<T | null> => {
    setBusy(true);
    setErrors({});
    try {
      const r = await api<T>(`/admin${path}`, { method, body });
      if (done) toast.success(done);
      return r;
    } catch (e) {
      const { fields = {}, message } = e as ApiError;
      setErrors(fields);
      const [first] = Object.entries(fields);
      toast.error(first ? `${first[0]}: ${first[1]}` : message);
      return null;
    } finally {
      setBusy(false);
    }
  };
  return { errors, busy, save };
}

export function Head({ title, lead, children }: { title: string; lead?: ReactNode; children?: ReactNode }) {
  return <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3"><div><h1 className="text-4xl">{title}</h1>{lead && <p className="mt-1 text-muted">{lead}</p>}</div><div className="flex flex-wrap gap-2">{children}</div></div>;
}
export const Bar = ({ children }: { children: ReactNode }) => <div className="mb-4 grid gap-2 sm:flex sm:flex-wrap [&>*]:sm:w-auto [&>input]:sm:w-64">{children}</div>;
export const Badge = ({ tone = 'plain', children }: { tone?: 'plain' | 'good' | 'warn' | 'bad'; children: ReactNode }) => <span className={cn('inline-block rounded-full border px-2.5 py-0.5 text-[.88rem] whitespace-nowrap', tone === 'good' && 'border-[#1c7a4b]/40 text-[#14633b] dark:text-[#7fdcab]', tone === 'warn' && 'border-gold/60 text-[#7a4a00] dark:text-[#ffd27a]', tone === 'bad' && 'border-danger/50 text-danger', tone === 'plain' && 'border-line text-muted')}>{children}</span>;
export const ReviewBadge = ({ status }: { status: Review }) => <Badge tone={status === 'REVIEWED' ? 'good' : status === 'NEEDS_REVIEW' ? 'warn' : 'plain'}>{REVIEW[status]}</Badge>;
export const ReviewSelect = ({ value, onChange, error, hint }: { value: Review; onChange: (v: Review) => void; error?: string; hint?: string }) => <Field label="Review" error={error} hint={hint}>{(p) => <Select {...p} value={value} onChange={(e) => onChange(e.target.value as Review)}>{Object.entries(REVIEW).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select>}</Field>;

/** A table on wide screens, stacked rows on phones. */
export function Table<T extends { id: string }>({ rows, columns, busy, empty = 'Nothing here.' }: { rows: T[] | undefined; columns: { name: string; cell: (row: T) => ReactNode; className?: string }[]; busy?: boolean; empty?: string }) {
  if (!rows) return <Loading />;
  if (!rows.length) return <p className="rounded-card border border-dashed border-line p-8 text-center text-muted">{empty}</p>;
  return (
    <div className={cn('overflow-x-auto rounded-card border border-line bg-surface transition-opacity', busy && 'opacity-60')}>
      <table className="w-full text-start max-md:block">
        <thead className="max-md:sr-only"><tr className="border-b border-line">{columns.map((c) => <th key={c.name} scope="col" className="px-4 py-3 text-start font-semibold text-muted">{c.name}</th>)}</tr></thead>
        <tbody className="max-md:block">{rows.map((r) => <tr key={r.id} className="border-b border-line last:border-0 max-md:block max-md:p-3">{columns.map((c) => <td key={c.name} className={cn('px-4 py-2.5 align-middle max-md:block max-md:px-1 max-md:py-1', c.className)}>{c.cell(r)}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
export const Loading = () => <p className="flex items-center gap-2 p-6 text-muted"><Loader2 className="size-5 animate-spin" />Loading</p>;
export function Pager({ data, onPage }: { data: Paged<unknown> | null; onPage: (page: number) => void }) {
  if (!data) return null;
  return <div className="mt-4 flex items-center justify-between gap-3 text-muted"><span>{data.total.toLocaleString('en-IN')} in total</span>{data.pages > 1 && <span className="flex items-center gap-2"><Button variant="outline" size="icon" disabled={data.page <= 1} onClick={() => onPage(data.page - 1)} aria-label="Previous page"><ChevronLeft /></Button>{data.page} of {data.pages}<Button variant="outline" size="icon" disabled={data.page >= data.pages} onClick={() => onPage(data.page + 1)} aria-label="Next page"><ChevronRight /></Button></span>}</div>;
}
/** Filters in the state of a list; changing one returns to the first page. */
export function useFilters<T extends Record<string, string>>(start: T) {
  const [value, set] = useState<T & { page: number }>({ ...start, page: 1 });
  return { value, set: (change: Partial<T> & { page?: number }) => set((v) => ({ ...v, page: 1, ...change })) };
}
export const Search = ({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) => {
  const [text, setText] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => text !== value && onChange(text), 300);
    return () => clearTimeout(timer);
  });
  return <Input type="search" aria-label={label} placeholder={label} value={text} onChange={(e) => setText(e.target.value)} />;
};
export const Pick = ({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: (readonly [string, string])[] }) => <Select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select>;

/** Asks before something is lost. */
export function Confirm({ label, title, text, action, onYes, small }: { label: string; title: string; text: string; action: string; onYes: () => Promise<unknown>; small?: boolean }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <Button variant={small ? 'ghost' : 'danger'} size={small ? 'sm' : 'md'} onClick={() => setOpen(true)}>{label}</Button>
      <Dialog open={open} onOpenChange={setOpen}><DialogContent title={title} description={text}>
        <div className="flex gap-3"><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button variant="danger" disabled={busy} onClick={async () => {
          setBusy(true);
          try {
            await onYes();
            setOpen(false);
          } catch (e) {
            say(e);
          }
          setBusy(false);
        }}>{action}</Button></div>
      </DialogContent></Dialog>
    </>
  );
}
export const remove = (path: string, then: () => void) => async () => {
  await api(`/admin${path}`, { method: 'DELETE' });
  toast.success('Deleted');
  then();
};
export const Switches = ({ children }: { children: ReactNode }) => <div className="space-y-4 rounded-xl bg-tint p-4">{children}</div>;
export { Toggle };
export interface FestivalOption { slug: string; name: string; greeting: string; scene: string; palette: string }
export const useFestivals = () => useRemote<{ items: FestivalOption[] }>('/festival-options').data?.items ?? [];
/** Reads a file the person chose. */
export function FileButton({ accept, label, onFile, disabled }: { accept: string; label: ReactNode; onFile: (f: File) => void; disabled?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  return <><input ref={ref} type="file" accept={accept} hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onFile(f); }} /><Button variant="outline" disabled={disabled} onClick={() => ref.current?.click()}>{label}</Button></>;
}
export function ReportList({ title, lines }: { title: string; lines: { row: number; message: string }[] }) {
  if (!lines.length) return null;
  return <div role="alert" className="my-4 max-h-64 overflow-y-auto rounded-xl border border-danger/40 p-4"><p className="font-semibold">{title}</p><ul className="mt-2 list-disc ps-5">{lines.slice(0, 100).map((l, i) => <li key={i}>Row {l.row}: {l.message}</li>)}</ul></div>;
}
