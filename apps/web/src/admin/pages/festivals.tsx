import { Download, Plus, Upload } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { plural } from '@/lib/utils';
import { Badge, Bar, FileButton, Head, Pager, Pick, REVIEW, ReportList, ReviewBadge, Search, Table, useFilters, useMay, useRemote, useSave, type Paged, type Review } from '../kit';

interface Row { id: string; slug: string; name: string; isPublished: boolean; isMajor: boolean; reviewStatus: Review; category: { name: string }; _count: { wishes: number; templates: number; sources: number; greetings: number } }
export default function Festivals() {
  const may = useMay();
  const f = useFilters({ q: '', status: '' });
  const { data, busy, reload } = useRemote<Paged<Row>>('/festivals', f.value);
  const { save } = useSave();
  const [problems, setProblems] = useState<{ row: number; message: string }[]>([]);
  const upload = async (file: File) => {
    let body: unknown;
    try {
      body = JSON.parse(await file.text());
    } catch {
      return void toast.error('This is not a valid JSON file');
    }
    const r = await save<{ saved: number; errors: { row: number; message: string }[] }>('/festivals/import', Array.isArray(body) ? { festivals: body } : body, 'POST', '');
    if (!r) return;
    toast.success(`${r.saved} festivals saved`);
    setProblems(r.errors);
    void reload();
  };
  return (
    <>
      <Head title="Festivals" lead="Dates, stories, sources and regions.">
        <Button asChild variant="outline"><a href="/api/v1/admin/festivals/export"><Download />Export</a></Button>
        {may('festivals.edit') && <><FileButton accept=".json,application/json" label={<><Upload />Import</>} onFile={upload} /><Button asChild><Link to="/festivals/new"><Plus />Add festival</Link></Button></>}
      </Head>
      <ReportList title="These entries were not saved" lines={problems} />
      <Bar><Search label="Search festivals" value={f.value.q} onChange={(q) => f.set({ q })} /><Pick label="Review status" value={f.value.status} onChange={(status) => f.set({ status })} options={[['', 'Any review status'], ...Object.entries(REVIEW)]} /></Bar>
      <Table rows={data?.items} busy={busy} columns={[
        { name: 'Festival', cell: (r) => <Link to={`/festivals/${r.id}`} className="font-semibold hover:text-accent">{r.name}</Link> },
        { name: 'Category', cell: (r) => r.category.name },
        { name: 'Content', cell: (r) => <span className="text-muted">{plural(r._count.wishes, 'message')}, {plural(r._count.templates, 'card')}, {plural(r._count.sources, 'source')}</span> },
        { name: 'Status', cell: (r) => <span className="flex flex-wrap gap-1.5"><ReviewBadge status={r.reviewStatus} />{!r.isPublished && <Badge>Hidden</Badge>}</span> },
      ]} />
      <Pager data={data} onPage={(page) => f.set({ page })} />
    </>
  );
}
