import { useId, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { formatDate } from '@/lib/i18n';
import { cn } from '@/lib/utils';

const number = (n: number) => n.toLocaleString('en-IN');
/** A round step so that about four grid lines cover the largest value. */
function ticks(max: number) {
  const raw = Math.max(1, max) / 4;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = Math.max(1, [1, 2, 5, 10].map((m) => m * power).find((s) => s >= raw)!);
  return Array.from({ length: Math.ceil(Math.max(1, max) / step) + 1 }, (_, i) => i * step);
}
const [W, H, LEFT, BOTTOM, TOP] = [640, 220, 44, 26, 12];

/** One measure over time. Pointer, touch and arrow keys read exact values; the table holds them all. */
export function TimeChart({ title, points, faded }: { title: string; points: { day: string; value: number }[]; faded?: boolean }) {
  const [at, setAt] = useState<number | null>(null);
  const id = useId();
  const marks = ticks(Math.max(...points.map((p) => p.value)));
  const top = marks.at(-1)!;
  const x = (i: number) => LEFT + (i / Math.max(1, points.length - 1)) * (W - LEFT - 12);
  const y = (v: number) => TOP + (1 - v / top) * (H - TOP - BOTTOM);
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.value).toFixed(1)}`).join('');
  const total = points.reduce((s, p) => s + p.value, 0);
  const move = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - box.left) / box.width) * W;
    setAt(Math.max(0, Math.min(points.length - 1, Math.round(((px - LEFT) / (W - LEFT - 12)) * (points.length - 1)))));
  };
  const keys = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    setAt((v) => Math.max(0, Math.min(points.length - 1, (v ?? points.length - 1) + step)));
  };
  const labels = [0, Math.floor((points.length - 1) / 2), points.length - 1];
  const now = at === null ? null : points[at]!;
  return (
    <figure className={cn('min-w-0 rounded-card border border-line bg-surface p-5 transition-opacity', faded && 'opacity-60')}>
      <figcaption id={id} className="flex items-baseline justify-between gap-3"><span className="font-semibold">{title}</span><span className="text-muted">{number(total)} in this period</span></figcaption>
      <div className="relative mt-3">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby={id} tabIndex={0} className="block w-full touch-pan-y" onPointerMove={move} onPointerDown={move} onPointerLeave={() => setAt(null)} onKeyDown={keys} onBlur={() => setAt(null)}>
          {marks.map((m) => <g key={m}><line x1={LEFT} x2={W - 12} y1={y(m)} y2={y(m)} stroke="var(--line)" /><text x={LEFT - 8} y={y(m) + 5} textAnchor="end" fontSize="14" fill="var(--muted)" className="tabular-nums">{number(m)}</text></g>)}
          {labels.map((i, k) => <text key={k} x={x(i)} y={H - 6} fontSize="14" fill="var(--muted)" textAnchor={k === 0 ? 'start' : k === 2 ? 'end' : 'middle'}>{formatDate(points[i]!.day, 'short')}</text>)}
          <path d={`${line}L${x(points.length - 1)} ${y(0)}L${x(0)} ${y(0)}Z`} fill="var(--accent)" opacity=".1" />
          <path d={line} fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          {at !== null && <><line x1={x(at)} x2={x(at)} y1={TOP} y2={H - BOTTOM} stroke="var(--muted)" /><circle cx={x(at)} cy={y(now!.value)} r="5" fill="var(--accent)" stroke="var(--surface)" strokeWidth="2" /></>}
        </svg>
        {now && <div role="status" className="pointer-events-none absolute top-0 rounded-lg border border-line bg-surface px-3 py-1.5 shadow-card" style={{ left: `${(x(at!) / W) * 100}%`, transform: `translateX(${at! > points.length / 2 ? 'calc(-100% - 10px)' : '10px'})` }}><strong>{number(now.value)}</strong><span className="block text-[.9rem] whitespace-nowrap text-muted">{formatDate(now.day, 'medium')}</span></div>}
      </div>
      <details className="mt-2 text-[.95rem] text-muted"><summary className="py-1">Show as a table</summary><div className="max-h-56 overflow-y-auto"><table className="w-full tabular-nums"><tbody>{points.map((p) => <tr key={p.day} className="border-t border-line"><th scope="row" className="py-1 text-start font-normal">{formatDate(p.day, 'medium')}</th><td className="text-end">{number(p.value)}</td></tr>)}</tbody></table></div></details>
    </figure>
  );
}
/** A ranking. Every bar carries its value, so no tooltip or table is needed. */
export function Ranking({ title, items, faded }: { title: string; items: { name: string; count: number }[]; faded?: boolean }) {
  const max = Math.max(1, ...items.map((i) => i.count));
  return (
    <section className={cn('min-w-0 rounded-card border border-line bg-surface p-5 transition-opacity', faded && 'opacity-60')}>
      <h2 className="font-body text-[1.06rem] font-semibold">{title}</h2>
      {items.length === 0 ? <p className="mt-3 text-muted">No data in this period.</p> : (
        <ol className="mt-3 space-y-2.5">
          {items.map((i) => <li key={i.name} title={`${i.name}: ${number(i.count)}`}><div className="truncate leading-snug">{i.name}</div><div className="flex items-center gap-2"><div className="h-3 min-w-1 rounded-e bg-accent" style={{ width: `${(i.count / max) * 82}%` }} /><span className="text-muted tabular-nums">{number(i.count)}</span></div></li>)}
        </ol>
      )}
    </section>
  );
}
export const Tile = ({ label, value, note }: { label: string; value: number; note?: string }) => <div className="rounded-card border border-line bg-surface p-4"><div className="text-muted">{label}</div><div className="text-3xl font-semibold">{number(value)}</div>{note && <div className="text-[.95rem] text-muted">{note}</div>}</div>;
