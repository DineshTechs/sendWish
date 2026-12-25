import { languageInfo, type WishItem } from '@sendwish/shared';
import { Check, Copy, Heart, PenLine, Share2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { useAccount } from '@/lib/account';
import { api } from '@/lib/api';
import { fontOf, useAddress, useT } from '@/lib/i18n';
import { cn, copyText } from '@/lib/utils';
import { Button } from './ui/button';

const count = (id: string, type: 'copy' | 'share') => void api(`/wishes/${id}/events`, { body: { type }, keepalive: true }).catch(() => {});

export function WishCard({ w, festival = true, onRelated }: { w: WishItem; festival?: boolean; onRelated?: (w: WishItem) => void }) {
  const t = useT();
  const address = useAddress();
  const { isSaved, toggleSaved } = useAccount();
  const [copied, setCopied] = useState(false);
  const saved = isSaved('wish', w.id);
  const info = languageInfo(w.lang);

  const copy = async () => {
    if (!(await copyText(w.text))) return void toast.error(t('Copying is blocked in this browser. Select the text and copy it.'));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
    count(w.id, 'copy');
  };
  const share = async () => {
    const text = `${w.text}\n\n${address(w.festival.wishesPath)}`;
    if (navigator.share) {
      try {
        await navigator.share({ text });
      } catch {
        return;
      }
    } else window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    count(w.id, 'share');
  };
  return (
    <article className="flex h-full flex-col rounded-card border border-line bg-surface p-5 shadow-soft">
      <p lang={w.lang} dir={info.dir} style={{ fontFamily: w.lang === 'en' ? undefined : fontOf(w.lang), lineHeight: info.leading }} className={cn('flex-1 whitespace-pre-line', w.text.length < 90 ? 'text-xl' : 'text-lg')}>{w.text}</p>
      <p className="mt-3 text-[.92rem] text-muted">
        {festival && <><Link className="font-semibold text-gold-ink hover:underline" to={w.festival.wishesPath}>{w.festival.name}</Link>{w.categories.length > 0 && ', '}</>}
        {w.categories.slice(0, 2).map((c) => t(c.name)).join(', ')}
      </p>
      <div className="no-print mt-4 flex flex-wrap items-center gap-1.5">
        <Button asChild size="sm"><Link to={`/create?festival=${w.festival.slug}&wish=${w.id}`}><PenLine />{t('common.useThis')}</Link></Button>
        <span className="flex-1" />
        <Button variant="ghost" size="icon" onClick={copy} aria-label={copied ? t('common.copied') : t('common.copy')}>{copied ? <Check className="text-leaf" /> : <Copy />}</Button>
        <Button variant="ghost" size="icon" onClick={share} aria-label={t('common.share')}><Share2 /></Button>
        <Button variant="ghost" size="icon" onClick={() => toggleSaved('wish', w.id)} aria-pressed={saved} aria-label={t('common.save')}><Heart className={cn(saved && 'fill-accent text-accent')} /></Button>
      </div>
      {onRelated && <button type="button" onClick={() => onRelated(w)} className="link no-print mt-2 self-start py-1 text-[.95rem]">{t('Similar messages')}</button>}
      <span className="sr-only" role="status">{copied ? t('common.copied') : ''}</span>
    </article>
  );
}
