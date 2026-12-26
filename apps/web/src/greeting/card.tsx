import { FONTS, formatPhone, languageInfo, type Design, type GreetingView } from '@sendwish/shared';
import { cardColours, drawScene, getPalette, MEME, memePicture, textBox } from '@sendwish/templates';
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useSite } from '@/lib/i18n';
import { cn, isBrowser } from '@/lib/utils';

export type CardContent = Pick<GreetingView, 'title' | 'message' | 'senderName' | 'lang' | 'design'> & Partial<Pick<GreetingView, 'senderPhone' | 'recipientName' | 'photoUrl' | 'backgroundUrl'>>;
const useIsoLayout = isBrowser ? useLayoutEffect : useEffect;

export function fontsFor(d: Design, lang: string) {
  const info = languageInfo(lang);
  const chosen = FONTS.find((f) => f.id === d.font)!;
  const latin = ['en', 'hi', 'mr'].includes(info.code);
  return { title: (chosen.scripts as readonly string[]).includes(lang) ? chosen.family : latin ? 'Rozha One' : info.font, body: info.font };
}

/** First guess at the text size, refined in the browser once the real width of the words is known. */
const guess = (c: CardContent) => Math.max(0.42, Math.min(1, 1.12 - c.message.length / 620 - c.title.length / 260));

interface Props {
  card: CardContent;
  className?: string;
  /** Plays the opening movement and shows live links. */
  live?: boolean;
  /** Draw at the exact size of the element (full-screen page) in place of a fixed 4:5 picture. */
  fill?: boolean;
  playKey?: number;
  children?: ReactNode;
}
export function GreetingCard({ card, className, live, fill, playKey = 0, children }: Props) {
  const site = useSite();
  const phrases = site.cardWords[card.lang] ?? site.cardWords.en!;
  const d = card.design;
  const p = getPalette(d.palette);
  const id = useId().replace(/[^\w]/g, '');
  const root = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(fill ? null : { w: 1080, h: 1350 });
  const [scale, setScale] = useState(() => guess(card));

  useIsoLayout(() => {
    if (!fill || !root.current) return;
    const measure = () => {
      const { width, height } = root.current!.getBoundingClientRect();
      if (width > 0 && height > 0) setSize((s) => (s && Math.abs(s.w - width) < 2 && Math.abs(s.h - height) < 2 ? s : { w: Math.round(width), h: Math.round(height) }));
    };
    measure();
    const o = new ResizeObserver(measure);
    o.observe(root.current);
    return () => o.disconnect();
  }, [fill]);

  // The largest text that fits its box.
  const signature = `${card.title}|${card.message}|${card.senderName}|${card.senderPhone}|${card.recipientName}|${card.photoUrl}|${d.font}|${d.layout}|${card.lang}|${size?.w}|${size?.h}`;
  useIsoLayout(() => {
    const el = text.current;
    if (!el) return;
    let live = true;
    const fit = () => {
      if (!live) return;
      let s = 1;
      for (; s > 0.24; s -= 0.04) {
        el.style.setProperty('--s', String(s));
        if (el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1) break;
      }
      setScale(s);
    };
    fit();
    document.fonts?.ready.then(fit);
    const o = new ResizeObserver(fit);
    o.observe(el);
    return () => {
      live = false;
      o.disconnect();
    };
  }, [signature]);

  const landscape = size ? size.w > size.h * 1.05 : false;
  const box = textBox(d.layout, landscape);
  const bare = Boolean(card.backgroundUrl) || Boolean(d.background);
  const { ink, accent, light } = cardColours(d);
  const fonts = fontsFor(d, card.lang);
  const info = languageInfo(card.lang);
  const centre = box.align === 'center';
  const inline = live || fill;
  const art = useMemo(() => (inline && size ? drawScene({ scene: d.scene, palette: d.palette, layout: d.layout, tone: d.tone, bare }, size.w, size.h, `g${id}`) : ''), [inline, size, d.scene, d.palette, d.layout, d.tone, bare, id]);

  // Plain CSS, so the wish is on screen before any script has loaded.
  const animate = live && d.animation !== 'none';
  const step = (i: number) => (animate ? { 'data-enter': d.animation === 'rise' || d.animation === 'unfold' ? d.animation : 'fade', style: { animationDelay: `${(0.25 + i * 0.35).toFixed(2)}s` } } : {});
  const words = card.title.split(' ');
  const meme = d.layout === 'meme';
  // The site name needs no shade where the foot of the card is paper.
  const plainFoot = meme ? !landscape : d.tone === 'light' && !bare;
  const background: CSSProperties = d.background ? { background: d.background } : d.tone === 'light' || meme ? { background: p.paper } : { background: `linear-gradient(${p.bg[0]}, ${p.bg[1]} 55%, ${p.bg[2]})` };
  // On a tall meme card the heading sits above the picture and the message below it.
  const split = meme && !landscape;
  const picture = memePicture(landscape);
  const zone = (h: number): CSSProperties => ({ minHeight: `${(h * 100).toFixed(2)}cqh` });
  const titleSize = meme ? 0.105 : fonts.title === 'Great Vibes' ? 0.17 : 0.145;

  return (
    <div ref={root} className={cn('relative isolate overflow-hidden', !fill && 'aspect-[4/5]', className)} style={{ ...background, containerType: 'size' }}>
      {card.backgroundUrl && <><img src={card.backgroundUrl} alt="" className="absolute inset-0 -z-10 size-full object-cover" /><div className={cn('absolute inset-0 -z-10 opacity-35', d.tone === 'light' ? 'bg-white' : 'bg-black')} /></>}
      {inline
        ? art && <svg viewBox={`0 0 ${size!.w} ${size!.h}`} className={cn('art absolute inset-0 -z-10 size-full', live ? 'fade-in' : 'still')} aria-hidden dangerouslySetInnerHTML={{ __html: art }} />
        : !bare && <img src={`/art/v1/card/${d.scene}/${d.palette}/${d.layout}/${d.tone}.svg`} alt="" loading="lazy" decoding="async" className="absolute inset-0 -z-10 size-full" />}
      {meme && card.photoUrl && <img src={card.photoUrl} alt="" className="absolute -z-10 object-cover" style={{ left: `${picture.x * 100}%`, top: `${picture.y * 100}%`, width: `${picture.w * 100}%`, height: `${picture.h * 100}%` }} />}
      <div
        ref={text}
        key={playKey}
        lang={card.lang}
        dir={info.dir}
        className={cn('absolute flex flex-col overflow-hidden', split ? 'justify-start' : 'justify-center', centre ? 'items-center text-center' : 'items-start text-start')}
        style={{ left: `${box.x * 100}%`, top: `${box.y * 100}%`, width: `${box.w * 100}%`, height: `${box.h * 100}%`, color: ink, fontFamily: `'${fonts.body}', Mukta, sans-serif`, lineHeight: Math.min(info.leading, info.code === 'ur' ? 2.2 : 1.6), '--s': scale, '--u': `calc(min(${box.w * 100}cqw, ${box.h * 115}cqh) * var(--s))` } as CSSProperties}
      >
        {!meme && card.photoUrl && <img data-enter={step(0)['data-enter']} src={card.photoUrl} alt="" className="shrink-0 rounded-full object-cover" style={{ width: `min(${box.w * 30}cqw, ${box.h * 30}cqh)`, aspectRatio: 1, border: `max(3px, .4cqw) solid ${p.a}`, marginBottom: 'calc(var(--u) * .03)', ...step(0).style }} />}
        <div className={split ? 'flex w-full shrink-0 flex-col justify-center' : 'contents'} style={split ? zone(MEME.top - box.y - 0.02) : undefined}>
        <p data-enter={d.animation === 'letters' ? undefined : step(0)['data-enter']} className="max-w-full" style={{ ...step(0).style, color: accent, fontFamily: `'${fonts.title}', 'Rozha One', '${fonts.body}'`, fontSize: `calc(var(--u) * ${titleSize})`, lineHeight: fonts.title.startsWith('Noto') ? info.leading * 0.8 : 1.12, marginBottom: split ? 0 : `calc(var(--u) * ${meme ? 0.07 : 0.035})`, fontWeight: fonts.title === 'Cinzel' ? 600 : 400 }} role="heading" aria-level={live ? 1 : 3}>
          {animate && d.animation === 'letters'
            ? words.map((w, i) => <span key={i} data-enter="letter" className="inline-block whitespace-pre" style={{ animationDelay: `${(0.25 + i * 0.22).toFixed(2)}s` }}>{w}{i < words.length - 1 ? ' ' : ''}</span>)
            : card.title}
        </p>
        </div>
        {split && <div className="w-full shrink-0" style={zone(MEME.bottom - MEME.top + 0.035)} />}
        <div className={cn('max-w-full', split && 'flex w-full shrink-0 flex-col justify-center', meme && 'font-semibold')} style={{ fontSize: meme ? 'min(calc(var(--u) * .078), 2.4rem)' : 'min(calc(var(--u) * .066), 2.1rem)', ...(split ? zone(box.y + box.h - MEME.bottom - 0.02) : {}) }}>
          {card.recipientName && <p {...step(1)} className="mb-[.25em] break-words">{phrases.dear.replace('{name}', () => card.recipientName!)}</p>}
          <p {...step(1.4)} className="break-words whitespace-pre-line">{card.message}</p>
          <div {...step(2.4)} className={meme ? 'mt-[.5em] text-[.62em] font-normal' : 'mt-[.8em]'}>
            <p className="text-[.86em] opacity-90">{phrases.from}</p>
            <p className="break-words" style={{ color: accent, fontFamily: `'${fonts.title}', 'Rozha One', '${fonts.body}'`, fontSize: '1.5em', lineHeight: 1.25 }}>{card.senderName}</p>
            {card.senderPhone && (live ? <a href={`tel:${card.senderPhone}`} dir="ltr" className="inline-block text-[.85em] underline underline-offset-4" style={{ outlineColor: light ? p.ink : '#fff' }}>{formatPhone(card.senderPhone)}</a> : <p dir="ltr" className="text-[.8em]">{formatPhone(card.senderPhone)}</p>)}
          </div>
        </div>
      </div>
      <p className={cn('pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-full px-[.6em] py-[.22em] leading-none whitespace-nowrap', !plainFoot && 'bg-black/30', fill ? 'bottom-[max(6px,1.6cqh)] text-[max(11px,min(1.8cqh,16px))]' : 'bottom-[1.8cqh] text-[2.6cqw]')} style={{ color: plainFoot ? p.ink : '#fff', fontFamily: 'Mukta, sans-serif' }} dir="ltr" data-brand>{site.siteName}</p>
      {children}
    </div>
  );
}
