import type { TemplateItem } from '@sendwish/shared';
import { Heart } from 'lucide-react';
import { Link } from 'react-router';
import { GreetingCard } from '@/greeting/card';
import { useAccount } from '@/lib/account';
import { useLocale, useT, type Translate } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';

const TYPES: Record<string, string> = { STATIC: 'Still', ANIMATED: 'Animated', INTERACTIVE: 'Opens like a letter', FULLSCREEN: 'Full screen', IMAGE: 'Photo' };
export const templateContent = (t: TemplateItem, say: Translate, lang: string) => ({ title: t.caption?.title ?? t.festival?.greeting ?? say('Best wishes'), message: t.caption?.message || t.sample || say('Your message goes here.'), senderName: say('forward.name'), lang, design: t.design, backgroundUrl: t.backgroundUrl });

export function TemplateCard({ t }: { t: TemplateItem }) {
  const tr = useT();
  const { lang } = useLocale();
  const name = lang === 'en' || !t.festival ? t.name : `${t.festival.name}: ${tr(t.style.name)}`;
  const { isSaved, toggleSaved } = useAccount();
  const saved = isSaved('template', t.slug);
  const to = `/create?${new URLSearchParams({ ...(t.festival ? { festival: t.festival.slug } : {}), template: t.slug })}`;
  return (
    <article className="group relative">
      <div className="overflow-hidden rounded-card shadow-soft transition-[translate,box-shadow] duration-300 group-hover:-translate-y-1 group-hover:shadow-lift" aria-hidden inert>
        <GreetingCard card={templateContent(t, tr, lang)} />
      </div>
      <div className="mt-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-sans text-lg leading-snug font-semibold"><Link to={to} className="after:absolute after:inset-0 after:content-['']" aria-label={tr('Personalize {name}', { name })}>{name}</Link></h3>
          <p className="text-[.92rem] text-muted">{tr(t.style.name)}, {tr(TYPES[t.type] ?? '')}</p>
        </div>
        <Button variant="ghost" size="icon" className="relative z-10 -mt-1.5 -me-2" onClick={() => toggleSaved('template', t.slug)} aria-pressed={saved} aria-label={`${tr('common.save')}: ${name}`}><Heart className={cn(saved && 'fill-accent text-accent')} /></Button>
      </div>
    </article>
  );
}
export const TemplateGrid = ({ items }: { items: TemplateItem[] }) => <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">{items.map((t) => <TemplateCard key={t.slug} t={t} />)}</div>;
