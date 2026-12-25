import { useState } from 'react';
import { Link } from 'react-router';
import { Chips } from '@/components/ui/form';
import { Ranking, Tile, TimeChart } from '../charts';
import { Head, Loading, useMay, useRemote } from '../kit';

interface Top { name: string; count: number }
interface Data {
  totals: Record<'created' | 'forwarded' | 'inPeriod' | 'views' | 'shares' | 'visitorsToday' | 'visitorsMonth' | 'openReports' | 'users', number>;
  series: { day: string; created: number; forwarded: number; views: number; visitors: number }[];
  festivals: Top[]; templates: Top[]; wishes: Top[]; languages: Top[]; channels: Top[]; pages: Top[];
}
const CHANNEL: Record<string, string> = { whatsapp: 'WhatsApp', telegram: 'Telegram', facebook: 'Facebook', x: 'X', sms: 'SMS', email: 'Email', native: 'Other apps', copy: 'Copied link', image: 'Image download', pdf: 'PDF download', print: 'Print', qr: 'QR code' };
export default function Dashboard() {
  const [days, setDays] = useState('30');
  const may = useMay();
  const { data: d, busy } = useRemote<Data>('/dashboard', { days });
  if (!d) return <Loading />;
  const chart = (title: string, key: 'created' | 'forwarded' | 'views' | 'visitors') => <TimeChart title={title} faded={busy} points={d.series.map((s) => ({ day: s.day, value: s[key] }))} />;
  return (
    <>
      <Head title="Overview" lead="Totals only. Visitors are counted only when they agree, and days follow UTC."><Chips label="Period" hideLabel value={days} onChange={setDays} options={[{ value: '7', label: '7 days' }, { value: '30', label: '30 days' }, { value: '90', label: '90 days' }]} /></Head>
      {d.totals.openReports > 0 && may('reports.manage') && <p className="mb-5 rounded-card border border-danger/50 p-4"><Link className="link" to="/reports">{d.totals.openReports} {d.totals.openReports === 1 ? 'report is' : 'reports are'} waiting</Link></p>}
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile label="Greetings made" value={d.totals.created} note={`${d.totals.inPeriod.toLocaleString('en-IN')} in this period`} /><Tile label="Made by forwarding" value={d.totals.forwarded} note={d.totals.created ? `${Math.round((d.totals.forwarded / d.totals.created) * 100)}% of all greetings` : undefined} />
        <Tile label="Times opened" value={d.totals.views} /><Tile label="Times shared" value={d.totals.shares} /><Tile label="Visitors today" value={d.totals.visitorsToday} note="who agreed to be counted" /><Tile label="Visitors in 30 days" value={d.totals.visitorsMonth} /><Tile label="Accounts" value={d.totals.users} /><Tile label="Open reports" value={d.totals.openReports} />
      </div>
      <div className="grid gap-4 xl:grid-cols-2">{chart('New greetings per day', 'created')}{chart('Forwarded greetings per day', 'forwarded')}{chart('Greetings opened per day', 'views')}{chart('Visitors per day', 'visitors')}</div>
      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Ranking title="Popular festivals" items={d.festivals} faded={busy} /><Ranking title="Popular templates" items={d.templates} faded={busy} /><Ranking title="Popular messages, all time" items={d.wishes} faded={busy} />
        <Ranking title="Languages of greetings" items={d.languages} faded={busy} /><Ranking title="How greetings are shared" items={d.channels.map((c) => ({ ...c, name: CHANNEL[c.name] ?? c.name }))} faded={busy} /><Ranking title="Most visited pages" items={d.pages} faded={busy} />
      </div>
    </>
  );
}
