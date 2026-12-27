import type { FestivalCard } from '@sendwish/shared';
import { useState } from 'react';
import { Link } from 'react-router';
import { Input } from '@/components/ui/form';
import { DateText, useT } from '@/lib/i18n';
import { tile } from '@/lib/utils';

/** The first screen of the creator. One tap on an occasion opens a finished card. */
export function OccasionPicker({ festivals }: { festivals: FestivalCard[] }) {
  const t = useT();
  const [q, setQ] = useState('');
  const word = q.trim().toLowerCase();
  const soon = festivals.filter((f) => [f.name, f.greeting].some((x) => x.toLowerCase().includes(word))).sort((a, b) => (a.next?.daysAway ?? 500) - (b.next?.daysAway ?? 500));
  const dated = soon.filter((f) => f.kind !== 'PERSONAL');
  const groups: [string, FestivalCard[]][] = word ? [['', soon]] : [[t('Upcoming'), dated.slice(0, 6)], [t('Any day'), soon.filter((f) => f.kind === 'PERSONAL')], [t('All occasions'), dated.slice(6)]];
  return (
    <>
      <Input type="search" aria-label={t('Find an occasion')} placeholder={t('Find an occasion')} value={q} onChange={(e) => setQ(e.target.value)} />
      {groups.map(([name, items]) => items.length > 0 && (
        <section key={name} aria-label={name || t('Occasion')} className="mt-7">
          {name && <h2 className="mb-3 text-2xl">{name}</h2>}
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {items.map((f) => (
              <li key={f.slug}>
                <Link to={`/create?festival=${f.slug}`} className="block h-full overflow-hidden rounded-xl border border-line hover:border-accent">
                  <img src={tile(f.scene, f.palette)} alt="" width={480} height={360} loading="lazy" className="aspect-[5/3] w-full object-cover" />
                  <span className="block px-3 pt-2 leading-tight font-semibold">{f.name}</span>
                  <span className="block px-3 pb-2.5 text-[.9rem] text-muted">{f.next && f.kind !== 'PERSONAL' ? <DateText date={f.next.date} style="short" /> : t('Any day')}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {soon.length === 0 && <p className="mt-4 text-muted">{t('No occasion by that name. Try another spelling.')}</p>}
    </>
  );
}
