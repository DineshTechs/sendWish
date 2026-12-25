import { useT } from '@/lib/i18n';
import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router';
import { cn } from '@/lib/utils';

export function Section({ title, lead, more, moreLabel, children, className, id }: { title: ReactNode; lead?: ReactNode; more?: string; moreLabel?: string; children: ReactNode; className?: string; id?: string }) {
  return (
    <section className={cn('wrap py-10 sm:py-14', className)} aria-labelledby={id}>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div>
          <h2 id={id} className="text-[clamp(1.75rem,4vw,2.5rem)]">{title}</h2>
          {lead && <p className="mt-1.5 max-w-[60ch] text-muted">{lead}</p>}
        </div>
        {more && <Link to={more} className="link py-2 font-semibold">{moreLabel}</Link>}
      </div>
      {children}
    </section>
  );
}
export function Crumbs({ items }: { items: [string, string?][] }) {
  const t = useT();
  return (
    <nav aria-label={t('Breadcrumb')} className="no-print">
      <ol className="flex flex-wrap items-center gap-1 text-[.95rem] text-muted">
        {items.map(([name, to], i) => (
          <li key={name} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="size-4 rtl:rotate-180" aria-hidden />}
            {to ? <Link to={to} className="py-1 hover:text-accent hover:underline">{name}</Link> : <span aria-current="page" className="text-ink">{name}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
export function PageHead({ title, lead, crumbs, children }: { title: ReactNode; lead?: ReactNode; crumbs?: [string, string?][]; children?: ReactNode }) {
  return (
    <header className="wrap pt-6 pb-6 sm:pt-9">
      {crumbs && <Crumbs items={crumbs} />}
      <h1 className="mt-2 text-[clamp(2.1rem,6vw,3.5rem)]">{title}</h1>
      {lead && <p className="mt-3 max-w-[62ch] text-lg text-muted">{lead}</p>}
      {children}
    </header>
  );
}
export function Pages({ page, pages }: { page: number; pages: number }) {
  const t = useT();
  const [params] = useSearchParams();
  if (pages < 2) return null;
  const to = (n: number) => {
    const p = new URLSearchParams(params);
    if (n === 1) p.delete('page');
    else p.set('page', String(n));
    return `?${p}`;
  };
  const near = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages);
  const box = 'grid min-h-11 min-w-11 place-items-center rounded-full px-3';
  return (
    <nav aria-label={t('Pages')} className="no-print mt-10 flex flex-wrap items-center justify-center gap-1.5">
      {page > 1 && <Link rel="prev" to={to(page - 1)} className={cn(box, 'border border-line hover:border-accent')}>{t('Previous')}</Link>}
      {near.map((n, i) => (
        <span key={n} className="flex items-center gap-1.5">
          {i > 0 && n - near[i - 1]! > 1 && <span aria-hidden>…</span>}
          <Link to={to(n)} aria-current={n === page ? 'page' : undefined} aria-label={t('Page {n}', { n })} className={cn(box, n === page ? 'bg-accent text-on-accent' : 'hover:bg-tint')}>{n}</Link>
        </span>
      ))}
      {page < pages && <Link rel="next" to={to(page + 1)} className={cn(box, 'border border-line hover:border-accent')}>{t('Next')}</Link>}
    </nav>
  );
}
export const Empty = ({ title, children }: { title: string; children?: ReactNode }) => (
  <div className="rounded-card border border-dashed border-line bg-tint px-6 py-12 text-center">
    <h2 className="text-2xl">{title}</h2>
    {children && <div className="mx-auto mt-2 max-w-[48ch] text-muted">{children}</div>}
  </div>
);
