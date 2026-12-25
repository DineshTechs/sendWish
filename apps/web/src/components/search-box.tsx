import type { FestivalCard } from '@sendwish/shared';
import { Search } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { useNavigate } from 'react-router';
import { api } from '@/lib/api';
import { formatDate, useLocale, useT } from '@/lib/i18n';
import { getPrefs } from '@/lib/prefs';
import { cn, tile } from '@/lib/utils';

/** Search field with festival suggestions. Works as a plain form without scripts. */
export function SearchBox({ className, autoFocus, initial = '', onDone }: { className?: string; autoFocus?: boolean; initial?: string; onDone?: () => void }) {
  const t = useT();
  const { lang } = useLocale();
  const navigate = useNavigate();
  const id = useId();
  const [q, setQ] = useState(initial);
  const [items, setItems] = useState<FestivalCard[]>([]);
  const [active, setActive] = useState(-1);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2 || !open) return setItems([]);
    const stop = new AbortController();
    const timer = setTimeout(() => {
      const { country, state, tz } = getPrefs();
      api<{ items: FestivalCard[] }>('/festivals', { query: { q: term, lang, country, state, tz }, signal: stop.signal }).then((r) => {
        setItems(r.items.slice(0, 6));
        setActive(-1);
      }, () => {});
    }, 160);
    return () => {
      clearTimeout(timer);
      stop.abort();
    };
  }, [q, lang, open]);
  const go = (path: string) => {
    setOpen(false);
    navigate(path);
    onDone?.();
  };
  const show = open && items.length > 0;
  return (
    <form action="/search" role="search" className={cn('relative', className)} onSubmit={(e) => {
      e.preventDefault();
      if (active >= 0 && items[active]) go(`/festivals/${items[active].slug}`);
      else if (q.trim()) go(`/search?q=${encodeURIComponent(q.trim())}`);
    }}>
      <label htmlFor={id} className="sr-only">{t('home.searchLabel')}</label>
      <Search className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
      <input
        id={id} name="q" type="search" autoComplete="off" autoFocus={autoFocus} value={q} maxLength={80} placeholder={t('home.searchLabel')} role="combobox" aria-expanded={show} aria-controls={`${id}-l`} aria-autocomplete="list" aria-activedescendant={active >= 0 ? `${id}-${active}` : undefined}
        className="min-h-14 w-full rounded-full border border-line bg-surface ps-12 pe-5 text-lg shadow-soft placeholder:text-muted focus:border-accent focus:outline-3 focus:outline-accent/25"
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (!show) return;
          if (e.key === 'ArrowDown') setActive((a) => (a + 1) % items.length);
          else if (e.key === 'ArrowUp') setActive((a) => (a <= 0 ? items.length : a) - 1);
          else if (e.key === 'Escape') setOpen(false);
          else return;
          e.preventDefault();
        }}
      />
      {show && (
        <ul id={`${id}-l`} role="listbox" className="absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-2xl border border-line bg-surface p-1.5 text-start shadow-lift">
          {items.map((f, i) => (
            <li key={f.slug} id={`${id}-${i}`} role="option" aria-selected={i === active} onMouseDown={(e) => e.preventDefault()} onClick={() => go(`/festivals/${f.slug}`)} onMouseEnter={() => setActive(i)} className={cn('flex cursor-pointer items-center gap-3 rounded-xl p-2', i === active && 'bg-tint')}>
              <img src={tile(f.scene, f.palette)} alt="" className="h-10 w-13 rounded-lg object-cover" />
              <span className="font-semibold">{f.name}</span>
              {f.next && <span className="ms-auto text-[.92rem] text-muted">{formatDate(f.next.date, 'medium', lang)}</span>}
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
