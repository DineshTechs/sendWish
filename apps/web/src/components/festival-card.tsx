import type { DateInfo, FestivalCard as Festival } from '@sendwish/shared';
import { Link } from 'react-router';
import { DateText, useLocale, useRelative, useT } from '@/lib/i18n';
import { cn, tile } from '@/lib/utils';
import { Button } from './ui/button';

/** Address of a ready picture. The first one is wide, 1 to 4 are cards. */
export const pictureUrl = (slug: string, lang: string, n = 0) => `/images/${lang === 'en' ? '' : `${lang}/`}${slug}-wishes${n ? `-${n}` : ''}.jpg`;
/** Cards of one festival as pictures, to save or send, and for image search. */
export function Pictures({ f, count }: { f: Pick<Festival, 'slug' | 'name' | 'greeting'>; count: number }) {
  const t = useT();
  const { lang } = useLocale();
  return (
    <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {Array.from({ length: Math.min(4, count) }, (_, i) => i + 1).map((n) => (
        <li key={n}>
          <img src={pictureUrl(f.slug, lang, n)} alt={`${f.greeting}: ${t('{name} pictures', { name: f.name })} ${n}`} width={1080} height={1350} loading="lazy" decoding="async" className="aspect-[4/5] w-full rounded-2xl bg-tint object-cover" />
          <a href={pictureUrl(f.slug, lang, n)} download className="link inline-flex min-h-11 items-center">{t('Save picture')}<span className="sr-only"> {n}</span></a>
        </li>
      ))}
    </ul>
  );
}

export const Picture = ({ f, className, eager }: { f: Pick<Festival, 'scene' | 'palette'> & { image?: string | null }; className?: string; eager?: boolean }) => (
  <img src={f.image ?? tile(f.scene, f.palette)} alt="" width={480} height={360} loading={eager ? 'eager' : 'lazy'} decoding="async" className={cn('w-full bg-tint object-cover', className)} />
);
const CONFIDENCE: Record<string, [string, string]> = {
  EXPECTED: ['Expected', 'Depends on the sighting of the moon'], CALCULATED: ['Calculated', 'Worked out from the positions of the Sun and the Moon'], VERIFIED: ['Confirmed', 'Entered by an editor from a published source'],
};
export function Confidence({ date }: { date: Pick<DateInfo, 'confidence'> }) {
  const t = useT();
  const c = CONFIDENCE[date.confidence];
  return c ? <span title={t(c[1])} className="rounded-full border border-line px-2 py-0.5 text-[.8rem] text-muted">{t(c[0])}</span> : null;
}

export function FestivalCard({ f, date = f.next, eager }: { f: Festival; date?: DateInfo | null; eager?: boolean }) {
  const t = useT();
  const relative = useRelative();
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface shadow-soft transition-shadow hover:shadow-lift">
      <div className="relative overflow-hidden">
        <Picture f={f} eager={eager} className="aspect-[4/3] transition-transform duration-500 group-hover:scale-[1.04]" />
        {date && date.daysAway <= 60 && <span className="absolute start-3 top-3 rounded-full bg-white px-3 py-1 text-[.92rem] font-semibold text-[#2a1033]">{relative(date.daysAway)}</span>}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-[1.45rem]"><Link to={`/festivals/${f.slug}`} className="after:absolute after:inset-0 after:content-['']">{f.name}</Link></h3>
        {date && <p className="mt-1 flex flex-wrap items-center gap-2 font-semibold text-gold-ink"><DateText date={date.date} end={date.endDate} style="medium" /><Confidence date={date} /></p>}
        <p className="mt-1.5 line-clamp-2 text-muted">{f.summary}</p>
        <div className="relative z-10 mt-auto flex flex-wrap gap-2 pt-4">
          <Button asChild size="sm"><Link to={`/create?festival=${f.slug}`}>{t('common.createWish')}</Link></Button>
          <Button asChild size="sm" variant="outline"><Link to={`/festivals/${f.slug}`} aria-label={t('Explore {name}', { name: f.name })}>{t('Explore')}</Link></Button>
        </div>
      </div>
    </article>
  );
}
