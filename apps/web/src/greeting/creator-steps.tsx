import { ANIMATIONS, EFFECTS, FONTS, languageInfo, LAYOUT_IDS, SOLEMN, SOUND_NAMES, soundsFor, type FestivalCard, type Paged, type SoundId, type TemplateItem, type WishItem } from '@sendwish/shared';
import { cardColours, CHARACTER_IDS, CHARACTER_NAMES, contrast, PALETTES } from '@sendwish/templates';
import { ImagePlus, Loader2, Shuffle, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { templateContent } from '@/components/template-card';
import { Button } from '@/components/ui/button';
import { Chips, Field, Input, Select, Textarea } from '@/components/ui/form';
import { api, type ApiError } from '@/lib/api';
import { DateText, fontOf, useLocale, useSite, useT, type Translate } from '@/lib/i18n';
import { cn, tile } from '@/lib/utils';
import { GreetingCard } from './card';
import { isCaption, type Draft } from './creator-state';
import { playMusic, stopMusic } from './music';

interface StepProps { d: Draft; set: (change: Partial<Draft>) => void; errors: Record<string, string> }

export function OccasionStep({ d, festivals, onPick }: { d: Draft; festivals: FestivalCard[]; onPick: (f: FestivalCard) => void }) {
  const t = useT();
  const [q, setQ] = useState('');
  const list = festivals.filter((f) => f.name.toLowerCase().includes(q.trim().toLowerCase()) || f.greeting.toLowerCase().includes(q.trim().toLowerCase()));
  const soon = [...list].sort((a, b) => (a.next?.daysAway ?? 500) - (b.next?.daysAway ?? 500));
  return (
    <>
      <Input type="search" aria-label={t('Find an occasion')} placeholder={t('Find an occasion')} value={q} onChange={(e) => setQ(e.target.value)} />
      <fieldset className="mt-4">
        <legend className="sr-only">{t('Occasion')}</legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {soon.map((f) => (
            <label key={f.slug} className="relative overflow-hidden rounded-xl border border-line has-checked:border-accent has-checked:outline-3 has-checked:outline-accent has-focus-visible:outline-3 has-focus-visible:outline-accent hover:border-accent">
              <input type="radio" name="festival" className="absolute opacity-0" checked={d.festival === f.slug} onChange={() => onPick(f)} />
              <img src={tile(f.scene, f.palette)} alt="" width={480} height={360} loading="lazy" className="aspect-[5/3] w-full object-cover" />
              <span className="block px-3 pt-2 leading-tight font-semibold">{f.name}</span>
              <span className="block px-3 pb-2.5 text-[.9rem] text-muted">{f.next && f.kind !== 'PERSONAL' ? <DateText date={f.next.date} style="short" /> : t('Any day')}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {soon.length === 0 && <p className="mt-4 text-muted">{t('No occasion by that name. Try another spelling.')}</p>}
    </>
  );
}

export function TemplateStep({ d, onPick, first }: { d: Draft; onPick: (t: TemplateItem) => void; first?: { festival: string; items: TemplateItem[] } | null }) {
  const tr = useT();
  const { lang } = useLocale();
  const [items, setItems] = useState<TemplateItem[] | null>(first && first.festival === d.festival ? first.items : null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (first && first.festival === d.festival) return setItems(first.items);
    setItems(null);
    setFailed(false);
    api<Paged<TemplateItem>>('/templates', { query: { festival: d.festival, lang } }).then((r) => setItems(r.items), () => setFailed(true));
  }, [d.festival, lang, first]);
  if (failed) return <p role="alert">{tr('The cards did not load. Check your connection and open this step again.')}</p>;
  if (!items) return <div role="status" aria-label={tr('common.loading')} className="grid grid-cols-2 gap-4 sm:grid-cols-3">{[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="mb-7 aspect-[4/5] rounded-xl bg-tint" />)}</div>;
  return (
    <fieldset>
      <legend className="sr-only">{tr('Card')}</legend>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {items.map((t) => (
          <label key={t.slug} className="group relative">
            <input type="radio" name="template" className="peer absolute opacity-0" checked={d.template === t.slug} onChange={() => onPick(t)} />
            <span className="block overflow-hidden rounded-xl outline-offset-3 peer-checked:outline-3 peer-checked:outline-accent peer-focus-visible:outline-3 peer-focus-visible:outline-accent" aria-hidden inert><GreetingCard card={{ ...templateContent(t, tr, lang), ...(isCaption(d) || (t.caption && !d.message) ? {} : { ...(d.message ? { message: d.message } : {}), ...(d.title ? { title: d.title } : {}) }), lang: d.lang }} /></span>
            <span className="mt-1.5 block leading-tight font-semibold">{tr(t.style.name)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function MessageStep({ d, set, errors }: StepProps) {
  const t = useT();
  const site = useSite();
  const { lang } = useLocale();
  const [items, setItems] = useState<WishItem[]>([]);
  const [tone, setTone] = useState('');
  const [other, setOther] = useState(false);
  useEffect(() => {
    let live = true;
    (async () => {
      const ask = (wishLang?: string) => api<Paged<WishItem>>('/wishes', { query: { festival: d.festival, category: tone, wishLang, lang } });
      const own = await ask(d.lang);
      const all = own.items.length ? own : await ask('en');
      if (live) {
        setItems(all.items);
        setOther(!own.items.length && all.items.length > 0);
      }
    })().catch(() => {});
    return () => void (live = false);
  }, [d.festival, d.lang, tone, lang]);
  const info = languageInfo(d.lang);
  const use = (w: WishItem) => set({ message: w.text, wishId: w.id });
  return (
    <div className="space-y-5">
      <Field label={t('Language of the card')}>{(p) => <Select {...p} value={d.lang} onChange={(e) => set({ lang: e.target.value })}>{site.languages.map((l) => <option key={l.code} value={l.code}>{l.nativeName}{l.code === 'en' ? '' : ` (${l.name})`}</option>)}</Select>}</Field>
      <Field label={t('Heading')} error={errors.title}>{(p) => <Input {...p} maxLength={80} value={d.title} dir={info.dir} lang={d.lang} style={{ fontFamily: `${fontOf(d.lang)}, Mukta` }} onChange={(e) => set({ title: e.target.value, ownTitle: true })} />}</Field>
      <Field label={t('Message')} error={errors.message} hint={t('{n} of {max} characters', { n: d.message.length, max: 700 })}>{(p) => <Textarea {...p} rows={5} maxLength={700} value={d.message} dir={info.dir} lang={d.lang} style={{ fontFamily: `${fontOf(d.lang)}, Mukta` }} onChange={(e) => set({ message: e.target.value })} />}</Field>
      <div>
        <div className="mb-2 flex items-center justify-between gap-3"><h3 className="text-xl">{t('Or start from one of ours')}</h3><Button variant="outline" size="sm" disabled={!items.length} onClick={() => { const rest = items.filter((w) => w.id !== d.wishId); use((rest.length ? rest : items)[Math.floor(Math.random() * (rest.length || items.length))]!); }}><Shuffle />{t('Surprise me')}</Button></div>
        <Chips label={t('Tone')} hideLabel value={tone} onChange={setTone} options={[{ value: '', label: 'All' }, { value: 'short', label: 'Short' }, { value: 'heart', label: 'Heartfelt' }, { value: 'funny', label: 'Funny' }, { value: 'sarcastic', label: 'Sarcastic' }, { value: 'formal', label: 'Formal' }, { value: 'family', label: 'Family' }, { value: 'friends', label: 'Friends' }]} />
        {other && <p className="mt-3 text-muted">{t('We have no messages in {language} for this yet. Here are English ones. You can also write your own above.', { language: info.nativeName })}</p>}
        <ul className="mt-3 max-h-96 space-y-2 overflow-y-auto pe-1">
          {items.map((w) => <li key={w.id}><button type="button" lang={w.lang} dir={languageInfo(w.lang).dir} aria-pressed={d.wishId === w.id && d.message === w.text} onClick={() => use(w)} className="w-full rounded-xl border border-line p-3.5 text-start hover:border-accent aria-pressed:border-accent aria-pressed:bg-tint">{w.text}</button></li>)}
          {items.length === 0 && <li className="text-muted">{t('Nothing in this tone yet.')}</li>}
        </ul>
      </div>
    </div>
  );
}

const LABELS: Record<string, string> = {
  spread: 'Open', centered: 'Framed', card: 'Paper', wreath: 'Wreath', minimal: 'Simple', band: 'Poster', arch: 'Arch', meme: 'Meme', none: 'None', fade: 'Fade in', rise: 'Rise', unfold: 'Unfold', letters: 'Word by word', sparkles: 'Sparkles', petals: 'Petals', snow: 'Snow', confetti: 'Confetti', fireworks: 'Fireworks', hearts: 'Hearts', colours: 'Colour powder', embers: 'Embers', envelope: 'Envelope',
};
const TEXT = [null, '#ffffff', '#ffe39a', '#2a1033', '#6a0a3c', '#07392f', '#121f4d'];
const GROUNDS = [null, '#2a1033', '#0b3d3a', '#7a1c0a', '#111827', '#fff8ea', '#fdeef4', '#eef6f3'];

export function StyleStep({ d, set, own }: StepProps & { own?: string }) {
  const t = useT();
  const site = useSite();
  const design = d.design;
  const fitting = soundsFor(d.festival, design.scene);
  // A choice made earlier stays visible, even if the card changed since.
  const sounds = design.music && !fitting.includes(design.sound) ? [...fitting, design.sound] : fitting;
  const change = (c: Partial<Draft['design']>) => set({ design: { ...design, ...c } });
  const file = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const { surface, ink } = cardColours(design);
  const weak = design.textColour !== null && !d.backgroundUrl && contrast(surface, ink) < 3;
  useEffect(() => stopMusic, []);
  const upload = async (f: File) => {
    if (f.size > site.uploads.maxMegabytes * 1048576) return void toast.error(t('Choose a photo smaller than {n} MB.', { n: site.uploads.maxMegabytes }));
    setBusy(true);
    const body = new FormData();
    body.append('file', f);
    try {
      set({ photo: await api<{ id: string; url: string }>('/media/photos', { body }) });
    } catch (e) {
      toast.error((e as ApiError).message);
    }
    setBusy(false);
  };
  const colour = (label: string, value: string | null, options: (string | null)[], onChange: (v: string | null) => void) => (
    <div>
      <Chips label={label} value={value} onChange={onChange} options={[...new Set([...options, value])].map((c) => ({ value: c, label: c ? <span className="sr-only">{c}</span> : 'From the card', swatch: c ?? undefined }))} />
      <label className="mt-2 inline-flex items-center gap-2 text-[.98rem] text-muted"><input type="color" value={value ?? '#ffffff'} onChange={(e) => onChange(e.target.value)} className="h-9 w-12 rounded border border-line bg-surface" />{t('Pick any colour')}</label>
    </div>
  );
  const chips = <T extends string>(ids: readonly T[]) => ids.map((v) => ({ value: v, label: t(LABELS[v] ?? v) }));
  return (
    <div className="space-y-7">
      <fieldset>
        <legend className="mb-2 font-semibold">{t('Colours')}</legend>
        <div className="grid grid-cols-5 gap-2 sm:grid-cols-7">
          {Object.entries(PALETTES).map(([k, p]) => <label key={k} title={p.name} className="relative aspect-square overflow-hidden rounded-xl border border-line has-checked:outline-3 has-checked:outline-offset-2 has-checked:outline-accent has-focus-visible:outline-3 has-focus-visible:outline-accent" style={{ background: `linear-gradient(${p.bg[0]}, ${p.bg[1]} 55%, ${p.bg[2]})` }}><input type="radio" name="palette" className="absolute opacity-0" aria-label={p.name} checked={design.palette === k} onChange={() => change({ palette: k })} /><span className="absolute inset-x-0 bottom-1.5 flex justify-center gap-1">{[p.a, p.b, p.c].map((c) => <i key={c} className="size-2.5 rounded-full" style={{ background: c }} />)}</span></label>)}
        </div>
      </fieldset>
      <Chips label={t('Layout')} value={design.layout} onChange={(layout) => change({ layout })} options={chips(LAYOUT_IDS.filter((l) => l !== 'meme' || !SOLEMN.has(d.festival)))} />
      {design.layout === 'meme' && (
        <fieldset>
          <legend className="mb-2 font-semibold">{t('Picture')}</legend>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
            {[...(own ? [own] : []), ...CHARACTER_IDS].map((c) => <label key={c} className="relative overflow-hidden rounded-xl border border-line has-checked:outline-3 has-checked:outline-offset-2 has-checked:outline-accent has-focus-visible:outline-3 has-focus-visible:outline-accent"><input type="radio" name="character" className="absolute opacity-0" aria-label={t(c in CHARACTER_NAMES ? CHARACTER_NAMES[c as 'meme-cat'] : 'The picture of the occasion')} checked={design.scene === c} onChange={() => change({ scene: c })} /><img src={tile(c, design.palette)} alt="" width={480} height={360} loading="lazy" className="aspect-[4/3] w-full object-cover" /></label>)}
          </div>
          <p className="mt-2 text-muted">{t('Your own photo works too. Add it below and it fills the picture.')}</p>
        </fieldset>
      )}
      <Chips label={t('Background')} value={design.tone} onChange={(tone) => change({ tone })} options={[{ value: 'dark', label: 'Deep' }, { value: 'light', label: 'Light' }]} />
      {colour(t('Plain background colour'), design.background, GROUNDS, (background) => change({ background }))}
      <Chips label={t('Lettering')} value={design.font} onChange={(font) => change({ font })} options={FONTS.map((f) => ({ value: f.id, label: <span style={{ fontFamily: `'${f.family}'` }}>{f.name}</span> }))} />
      {!FONTS.find((f) => f.id === design.font)!.scripts.some((s) => s === d.lang) && <p className="-mt-4 text-muted">{t('This lettering has no {language} letters, so the card uses a matching style.', { language: languageInfo(d.lang).nativeName })}</p>}
      {colour(t('Text colour'), design.textColour, TEXT, (textColour) => change({ textColour }))}
      {weak && <p role="status" className="-mt-4 font-semibold text-danger">{t('This text colour is hard to read on this card.')}</p>}
      <Chips label={t('How the words arrive')} value={design.animation} onChange={(animation) => change({ animation })} options={chips(ANIMATIONS)} />
      <Chips label={t('In the air')} value={design.effect} onChange={(effect) => change({ effect })} options={chips(EFFECTS)} />
      <Chips label={t('Opening')} value={design.opening} onChange={(opening) => change({ opening })} options={[{ value: 'none', label: 'Straight away' }, { value: 'envelope', label: 'In an envelope' }]} />
      <div>
        <Chips<SoundId | null> label={t('Sound')} value={design.music ? design.sound : null} onChange={(sound) => { change(sound ? { music: true, sound } : { music: false }); if (sound) playMusic(sound, design.scene + d.festival); else stopMusic(); }} options={[{ value: null, label: 'None' }, ...sounds.map((s) => ({ value: s, label: t(SOUND_NAMES[s]) }))]} />
        <p className="mt-2 text-muted">{t('Tap one to hear it. It plays when the person opens the card or taps the sound button, and they can turn it off.')}</p>
      </div>
      {site.uploads.photos && (
        <div>
          <p className="mb-2 font-semibold">{t('Photo')}</p>
          <input ref={file} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" tabIndex={-1} aria-label={t('Choose a photo')} onChange={(e) => { const f = e.target.files?.[0]; if (f) void upload(f); e.target.value = ''; }} />
          <div className="flex flex-wrap items-center gap-3">
            {d.photo && <img src={d.photo.url} alt={t('Your photo')} className="size-16 rounded-full object-cover" />}
            <Button variant="outline" disabled={busy} onClick={() => file.current?.click()}>{busy ? <Loader2 className="animate-spin" /> : <ImagePlus />}{d.photo ? t('Change photo') : t('Add a photo')}</Button>
            {d.photo && <Button variant="ghost" onClick={() => set({ photo: null })}><Trash2 />{t('Remove')}</Button>}
          </div>
          <p className="mt-2 text-muted">{t('Up to {n} MB. Location details are removed. Everyone who gets the card, or a forwarded copy, sees the photo.', { n: site.uploads.maxMegabytes })}</p>
        </div>
      )}
    </div>
  );
}
export const StepTabs = ({ steps, current, done, onGo, t }: { steps: readonly string[]; current: number; done: (i: number) => boolean; onGo: (i: number) => void; t: Translate }) => (
  <nav aria-label={t('Steps')} className="no-bar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
    <ol className="flex gap-1.5">
      {steps.map((s, i) => <li key={s}><button type="button" disabled={!done(i)} aria-current={i === current ? 'step' : undefined} onClick={() => onGo(i)} className={cn('flex min-h-11 items-center gap-2 rounded-full px-3.5 whitespace-nowrap', i === current ? 'bg-accent font-semibold text-on-accent' : 'text-muted enabled:hover:text-accent disabled:opacity-60')}><span className="font-display">{i + 1}</span>{t(s)}</button></li>)}
    </ol>
  </nav>
);
