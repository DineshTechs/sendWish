import type { GreetingView } from '@sendwish/shared';
import { getPalette } from '@sendwish/templates';
import { Copy, Flag, Forward, MessageCircle, MoreHorizontal, Music, Pause, PenLine, Play, RotateCcw, Send, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useLoaderData } from 'react-router';
import { EarlyButton, takeEarlyTap } from '@/components/early-button';
import { LanguageSelect } from '@/components/header';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { GreetingCard } from '@/greeting/card';
import { Effects } from '@/greeting/effects';
import { Envelope } from '@/greeting/envelope';
import { ForwardPanel } from '@/greeting/forward-panel';
import { playMusic, stopMusic } from '@/greeting/music';
import { ReportDialog } from '@/greeting/report-dialog';
import { SharePanel, useSharing } from '@/greeting/share-panel';
import { api, load, type Loader } from '@/lib/api';
import { useSite, useT } from '@/lib/i18n';
import type { MetaFn } from '@/lib/seo';
import { rememberRecent } from '@/lib/storage';

export const loader = (args: Loader) => load<GreetingView>(args, `/greetings/${args.params.token}`);
export const shouldRevalidate = () => false;
/** Private page: hidden from search engines, but open to link previews. */
export const meta: MetaFn<GreetingView> = ({ data: g, site }) => ({
  title: g.title, description: (site.strings['greeting.sentBy'] ?? '{name}').replace('{name}', g.senderName), image: `/og/greeting/${g.token}.jpg`, noindex: true,
});

type Panel = 'forward' | 'share' | 'report' | null;
export default function Greeting() {
  const g = useLoaderData() as GreetingView;
  // Everything starts afresh when a visitor goes from one greeting to another.
  return <Page key={g.token} g={g} />;
}
function Page({ g }: { g: GreetingView }) {
  const t = useT();
  const site = useSite();
  const p = getPalette(g.design.palette);
  const [closed, setClosed] = useState(g.design.opening === 'envelope');
  const [playing, setPlaying] = useState(true);
  const [playKey, setPlayKey] = useState(0);
  const [music, setMusic] = useState(false);
  const [heard, setHeard] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const counted = useRef(false);
  const shareable = { token: g.token, url: `${site.url}/g/${g.token}`, title: g.title, festival: g.festival.slug };
  const { links, count, copy } = useSharing(shareable);

  useEffect(() => {
    if (counted.current) return;
    counted.current = true;
    api(`/greetings/${g.token}/view`, { method: 'POST', keepalive: true }).catch(() => {});
    rememberRecent({ token: g.token, title: g.title, from: g.senderName, palette: g.design.palette, scene: g.design.scene, at: new Date().toISOString() });
  }, [g]);
  useEffect(() => stopMusic, []);
  useEffect(() => {
    const tap = takeEarlyTap();
    if (tap === 'yours') setPanel('forward');
    else if (tap === 'share') setPanel('share');
    else if (tap === 'sound' && g.design.music) startMusic();
    if (tap) setClosed(false);
    // Only the first look at the address counts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startMusic = () => {
    playMusic(g.design.sound, g.design.scene + g.festival.slug, () => setMusic(false));
    setMusic(true);
    setHeard(true);
  };
  const open = () => {
    setClosed(false);
    setPlayKey((k) => k + 1);
    // Browsers allow sound only after a tap, and this is one.
    if (g.design.music) startMusic();
  };
  const round = 'grid size-11 place-items-center rounded-full bg-black/45 text-white backdrop-blur-sm hover:bg-black/65 focus-visible:outline-white [&_svg]:size-5';
  const quick = 'flex min-h-14 min-w-16 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[.85rem] leading-tight hover:bg-tint sm:min-w-20 [&_svg]:size-5.5';
  return (
    <main id="main" className="flex h-dvh min-h-[34rem] flex-col">
      <noscript><style>{'.envelope{display:none}'}</style></noscript>
      <div className="relative min-h-0 flex-1" style={{ background: p.bg[1] }}>
        <GreetingCard card={g} fill live={!closed} playKey={playKey} className="print-card size-full" />
        <Effects design={g.design} playing={playing && !closed} playKey={playKey} />
        <div className="envelope"><Envelope g={g} closed={closed} onOpen={open} /></div>
        {!closed && (
          <div className="no-print absolute end-3 top-3 z-20 flex gap-2 pt-[env(safe-area-inset-top)]">
            {g.design.music && <EarlyButton hash="sound" className={heard ? round : 'flex h-11 items-center gap-2 rounded-full bg-black/45 px-4 font-semibold text-white backdrop-blur-sm hover:bg-black/65 focus-visible:outline-white [&_svg]:size-5'} onPress={() => (music ? (stopMusic(), setMusic(false)) : startMusic())} aria-pressed={music} aria-label={heard ? t('greeting.music') : undefined}>{music ? <VolumeX /> : <Music />}{!heard && t('Play the sound')}</EarlyButton>}
            {g.design.effect !== 'none' && <button type="button" className={round} onClick={() => setPlaying(!playing)} aria-label={playing ? t('Pause the animation') : t('Play the animation')}>{playing ? <Pause /> : <Play />}</button>}
            <button type="button" className={round} onClick={() => { setPlaying(true); setPlayKey((k) => k + 1); }} aria-label={t('greeting.replay')}><RotateCcw /></button>
          </div>
        )}
      </div>
      <div className="no-print z-20 border-t border-line bg-bg px-3 pt-3 pb-[max(.6rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto flex max-w-5xl flex-col gap-1.5 md:flex-row md:items-center md:gap-3">
          <div className="grid grid-cols-2 gap-2 md:flex md:flex-1">
            <Button size="lg" className="px-3 text-base whitespace-normal leading-tight sm:text-lg md:px-6" asChild><EarlyButton hash="yours" onPress={() => setPanel('forward')}><PenLine />{t('greeting.makeYours')}</EarlyButton></Button>
            <Button size="lg" variant="outline" className="px-3 text-base whitespace-normal leading-tight sm:text-lg md:px-6" asChild><EarlyButton hash="share" onPress={() => setPanel('share')}><Forward />{t('greeting.forward')}</EarlyButton></Button>
          </div>
          <div className="flex">
            {site.sharing.whatsapp && <a className={quick} href={links.whatsapp} target="_blank" rel="noopener noreferrer" onClick={() => count('whatsapp')} aria-label={t('greeting.whatsapp')}><MessageCircle className="text-[#0b7a42] dark:text-[#4ed08a]" />WhatsApp</a>}
            {site.sharing.telegram && <a className={quick} href={links.telegram} target="_blank" rel="noopener noreferrer" onClick={() => count('telegram')} aria-label={t('greeting.telegram')}><Send className="text-[#12699e] dark:text-[#6bbcec]" />Telegram</a>}
            <button type="button" className={quick} onClick={copy}><Copy />{t('greeting.copyLink')}</button>
            <button type="button" className={quick} onClick={() => setPanel('share')} aria-label={t('greeting.more')}><MoreHorizontal />{t('More')}</button>
          </div>
        </div>
      </div>
      <Dialog open={panel !== null} onOpenChange={(o) => !o && setPanel(null)}>
        {panel === 'forward' && <ForwardPanel g={g} />}
        {panel === 'report' && <ReportDialog token={g.token} onDone={() => setPanel(null)} />}
        {panel === 'share' && (
          <DialogContent title={t('greeting.forward')} description={t('This link shows {name} as the sender.', { name: g.senderName })}>
            <Button size="lg" className="mb-5 w-full" onClick={() => setPanel('forward')}><PenLine />{t('greeting.makeYours')}</Button>
            <SharePanel g={shareable} />
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
              <Link to="/create" className="link">{t('greeting.createOwn')}</Link>
              <LanguageSelect />
              <button type="button" onClick={() => setPanel('report')} className="flex min-h-11 items-center gap-2 text-muted hover:text-danger"><Flag className="size-4" />{t('greeting.report')}</button>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </main>
  );
}
