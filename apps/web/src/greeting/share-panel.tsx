import { shareMessage, type ShareChannel } from '@sendwish/shared';
import { Check, Copy, FileText, ImageDown, Mail, MessageCircle, MessageSquareText, Printer, QrCode, Send, Share2 } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useSite, useT } from '@/lib/i18n';
import { pauseGoogle } from '@/lib/google';
import { countShare, shareLinks, shareText } from '@/lib/share';
import { cn, copyText } from '@/lib/utils';
import { ScheduleBox } from './schedule';

export interface Shareable { token: string; url: string; title: string; festival: string }

export function useSharing(g: Shareable) {
  const t = useT();
  const text = shareText(g, t);
  const links = shareLinks(text);
  const count = (c: ShareChannel) => countShare(g.token, c);
  return {
    text, links, count,
    async copy() {
      const ok = await copyText(g.url);
      if (ok) {
        toast.success(t('greeting.linkCopied'));
        count('copy');
      } else toast.error(t('Copying is blocked in this browser. Press and hold the link to copy it.'));
      return ok;
    },
    async native() {
      try {
        await navigator.share({ title: text.title, text: `${text.before}\n`, url: text.url });
        count('native');
      } catch (e) {
        if ((e as Error).name !== 'AbortError') toast.error(t('Sharing did not work. Copy the link instead.'));
      }
    },
  };
}
export function LinkBox({ g }: { g: Shareable }) {
  const t = useT();
  const { copy } = useSharing(g);
  const [done, setDone] = useState(false);
  return (
    <div className="flex items-center gap-2 rounded-xl border border-line bg-tint p-1.5 ps-4">
      <input readOnly value={g.url} dir="ltr" aria-label={t('Link to the greeting')} onFocus={(e) => e.target.select()} className="min-w-0 flex-1 bg-transparent py-2 outline-none" />
      <Button size="sm" onClick={async () => setDone(await copy())}>{done ? <Check /> : <Copy />}{done ? t('common.copied') : t('greeting.copyLink')}</Button>
    </div>
  );
}
/** Every way to send or keep a greeting. */
export function SharePanel({ g, compact }: { g: Shareable; compact?: boolean }) {
  const t = useT();
  const { sharing } = useSite();
  const { links, count, native } = useSharing(g);
  const [canShare, setCanShare] = useState(false);
  const [qr, setQr] = useState(false);
  useEffect(pauseGoogle, []);
  useEffect(() => setCanShare(typeof navigator.share === 'function'), []);
  const api = `/api/v1/greetings/${g.token}`;
  const item = 'flex min-h-13 items-center gap-3 rounded-xl border border-line px-4 text-start hover:border-accent hover:text-accent [&_svg]:size-5 [&_svg]:shrink-0';
  const Out = ({ to, channel, children }: { to: string; channel: ShareChannel; children: ReactNode }) => <a href={to} target={/^https/.test(to) ? '_blank' : undefined} rel="noopener noreferrer" onClick={() => count(channel)} className={item}>{children}</a>;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2.5">
        {sharing.whatsapp && <Button asChild variant="whatsapp" size="lg" className={cn('px-3 text-base', !sharing.telegram && 'col-span-2')}><a href={links.whatsapp} target="_blank" rel="noopener noreferrer" onClick={() => count('whatsapp')}><MessageCircle />WhatsApp</a></Button>}
        {sharing.telegram && <Button asChild variant="telegram" size="lg" className={cn('px-3 text-base', !sharing.whatsapp && 'col-span-2')}><a href={links.telegram} target="_blank" rel="noopener noreferrer" onClick={() => count('telegram')}><Send />Telegram</a></Button>}
        <div className="col-span-2"><LinkBox g={g} /></div>
        {canShare && <button type="button" onClick={native} className={cn(item, 'col-span-2 justify-center font-semibold')}><Share2 />{t('Other apps on this device')}</button>}
        {sharing.facebook && <Out to={links.facebook} channel="facebook"><b aria-hidden className="grid size-5 place-items-center rounded bg-current/15 text-sm">f</b>Facebook</Out>}
        {sharing.x && <Out to={links.x} channel="x"><b aria-hidden className="grid size-5 place-items-center rounded bg-current/15 text-sm">X</b>{t('Post on X')}</Out>}
        {sharing.sms && <Out to={links.sms} channel="sms"><MessageSquareText />SMS</Out>}
        {sharing.email && <Out to={links.email} channel="email"><Mail />{t('Email')}</Out>}
      </div>
      {!compact && <ScheduleBox g={g} />}
      {!compact && (
        <>
          <h3 className="pt-1 text-xl">{t('Keep or print it')}</h3>
          <div className="grid grid-cols-2 gap-2.5">
            <a href={`${api}/card.png`} download onClick={() => count('image')} className={item}><ImageDown />{t('greeting.download')}</a>
            <a href={`${api}/card.pdf`} download onClick={() => count('pdf')} className={item}><FileText />{t('greeting.pdf')}</a>
            <button type="button" className={item} aria-expanded={qr} onClick={() => { if (!qr) count('qr'); setQr(!qr); }}><QrCode />{t('greeting.qr')}</button>
            <button type="button" className={item} onClick={() => { count('print'); window.print(); }}><Printer />{t('greeting.print')}</button>
          </div>
          {qr && <div className="grid place-items-center gap-3 rounded-2xl bg-white p-4 text-[#2a1033]"><img src={`${api}/qr.svg`} alt={t('QR code that opens this greeting')} width={220} height={220} /><a href={`${api}/qr.svg`} download="greeting-qr.svg" className="font-semibold underline underline-offset-4">{t('Save the QR code')}</a></div>}
        </>
      )}
      <details className="text-[.98rem] text-muted"><summary className="py-1">{t('See the message that goes with it')}</summary><p className="mt-2 rounded-xl bg-tint p-4 break-words whitespace-pre-line">{shareMessage(shareText(g, t))}</p></details>
    </div>
  );
}
