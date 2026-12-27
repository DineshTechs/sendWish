import { EXPIRY_DAYS, type CreatedGreeting, type FestivalCard, type Paged, type SavedDesignItem, type TemplateItem, type WishItem } from '@sendwish/shared';
import { ChevronDown, Eye, Loader2, MessageSquareText, Palette, Play, Shuffle, UserRound, WalletCards } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { PageHead } from '@/components/bits';
import { Button } from '@/components/ui/button';
import { Chips } from '@/components/ui/form';
import { useAccount } from '@/lib/account';
import { api, type ApiError } from '@/lib/api';
import { Rich, useLocale, useT } from '@/lib/i18n';
import { rememberMine } from '@/lib/storage';
import { GreetingCard } from './card';
import { isCaption, newDraft, readDraft, saveDraft, toCard, toRequest, withTemplate, type Draft } from './creator-state';
import { MessageStep, StyleStep, TemplateStep } from './creator-steps';
import { Effects } from './effects';
import { MoreNames, SenderName, Trap } from './names-form';
import { loadPool, nextMessage, withMessage, type Pool } from './ready-message';
import { SharePanel } from './share-panel';

export type Occasion = Pick<FestivalCard, 'slug' | 'name' | 'scene' | 'kind'>;
export interface MakerProps { occasion: Occasion; start: Draft; pool: Pool | null; cards: TemplateItem[] | null; /** Opened from a certain card or message, so an earlier draft must not replace it. */ chosen: boolean; saved: string | null }
type Part = 'card' | 'words' | 'style' | 'more';

/** A finished card from the first moment. Only the name is needed; everything else can be opened and changed. */
export function Maker({ occasion, start, pool: firstPool, cards, chosen, saved }: MakerProps) {
  const t = useT();
  const { lang } = useLocale();
  const { user } = useAccount();
  const general = (d: Draft) => (occasion.kind !== 'PERSONAL' && d.lang === lang ? t('With warm wishes to you and your family today.') : null);
  const [pool, setPool] = useState(firstPool);
  const [d, setD] = useState<Draft>(() => withMessage(start, firstPool, general(start)));
  const [part, setPart] = useState<Part | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  // Pressed before the page is ready, a submit button would reload the page.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [made, setMade] = useState<CreatedGreeting | null>(null);
  const [play, setPlay] = useState(0);
  const form = useRef<HTMLFormElement>(null);
  const trap = useRef('');
  const set = (change: Partial<Draft>) => setD((x) => ({ ...x, ...change }));

  useEffect(() => {
    const draft = readDraft();
    if (draft && !chosen && !saved && draft.festival === start.festival && (draft.lang === start.lang || !draft.autoMessage)) setD(draft);
    // Another occasion: the names stay, the card is new.
    else if (draft) set({ senderName: draft.senderName, senderPhone: draft.senderPhone, showPhone: draft.showPhone, recipientName: draft.recipientName });
    // On a slow phone the name may be typed before the page is ready.
    const typed = (form.current?.elements.namedItem('senderName') as HTMLInputElement | null)?.value;
    if (typed) set({ senderName: typed });
    if (saved)
      api<{ items: SavedDesignItem[] }>('/me/designs').then(({ items }) => {
        const s = items.find((i) => i.id === saved);
        if (s) set({ title: s.title, ownTitle: true, message: s.message, autoMessage: false, lang: s.lang, design: s.design, template: null, backgroundUrl: null });
      }, () => {});
  }, [chosen, saved, start]);
  useEffect(() => { if (!made) saveDraft(d); }, [d, made]);
  useEffect(() => {
    if (user?.senderName) setD((x) => (x.senderName ? x : { ...x, senderName: user.senderName!, senderPhone: user.senderPhone ?? '' }));
  }, [user]);

  // The heading and the message follow the language of the card until the person writes or picks their own.
  useEffect(() => {
    if (d.ownTitle) return;
    let live = true;
    api<FestivalCard>(`/festivals/${d.festival}`, { query: { lang: d.lang } }).then((f) => live && setD((x) => (x.ownTitle ? x : { ...x, title: f.greeting })), () => {});
    return () => void (live = false);
  }, [d.festival, d.lang, d.ownTitle]);
  const have = pool?.lang;
  useEffect(() => {
    if (have === d.lang) return;
    let live = true;
    loadPool((query) => api<Paged<WishItem>>('/wishes', { query: { ...query, lang } }), d.festival, d.lang).then((p) => live && setPool(p), () => {});
    return () => void (live = false);
  }, [have, d.festival, d.lang, lang]);
  const words = general(d);
  useEffect(() => setD((x) => withMessage(x, pool, words)), [pool, words, d.message, d.autoMessage]);
  // So do the words of a meme.
  const meme = isCaption(d) ? d.template : null;
  useEffect(() => {
    if (!meme) return;
    let live = true;
    api<TemplateItem>(`/templates/${meme}`, { query: { lang: d.lang } }).then(({ caption }) => live && caption && setD((x) => (isCaption(x) && x.template === meme && caption.title !== x.title ? { ...x, ...caption, caption } : x)), () => {});
    return () => void (live = false);
  }, [meme, d.lang]);

  const show = (p: Part) => {
    setPart(p);
    requestAnimationFrame(() => document.getElementById(`part-${p}`)?.scrollIntoView({ block: 'start', behavior: 'smooth' }));
  };
  const toName = () => requestAnimationFrame(() => (form.current?.elements.namedItem('senderName') as HTMLElement | null)?.focus());
  const create = async () => {
    if (!d.title.trim() || !d.message.trim()) {
      toast.error(t('Add a heading and a message'));
      return show('words');
    }
    if (!d.senderName.trim()) {
      setErrors({ senderName: t('Add your name') });
      return void toName();
    }
    setBusy(true);
    setErrors({});
    try {
      const r = await api<CreatedGreeting>('/greetings', { body: { ...toRequest(d), website: trap.current } });
      rememberMine({ token: r.token, manageToken: r.manageToken, title: d.title, to: d.recipientName || undefined, at: new Date().toISOString() });
      // The next card in this tab starts with the name filled in.
      saveDraft({ ...newDraft(lang), senderName: d.senderName });
      setMade(r);
      window.scrollTo({ top: 0 });
    } catch (e) {
      const { fields = {}, message } = e as ApiError;
      setErrors(fields);
      toast.error(message);
      if (fields.senderName) toName();
      else if (fields.message || fields.title) show('words');
      else if (fields.senderPhone || fields.recipientName) show('more');
    }
    setBusy(false);
  };
  const keep = async () => {
    try {
      await api('/me/designs', { body: { name: `${d.title}`.slice(0, 60), festival: d.festival, title: d.title, message: d.message, lang: d.lang, design: d.design } });
      toast.success(t('Saved to your designs'));
    } catch (e) {
      toast.error((e as ApiError).message);
    }
  };

  const card = toCard(d, t);
  if (made) {
    return (
      <div className="wrap grid items-start gap-10 py-10 lg:grid-cols-[1fr_24rem]">
        <div className="max-w-xl">
          <h1 className="text-[clamp(2.2rem,6vw,3.5rem)]">{t('forward.ready')}</h1>
          <p className="mt-2 mb-6 text-lg text-muted">{t('forward.readyText')}</p>
          <SharePanel g={{ ...made, title: d.title, festival: d.festival }} />
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line pt-5">
            <Button asChild><Link to={`/g/${made.token}`}><Eye />{t('forward.preview')}</Link></Button>
            <Link className="link" to={`/manage/${made.token}#${made.manageToken}`}>{t('Manage or remove it')}</Link>
            <Link className="link" to="/create">{t('greeting.createOwn')}</Link>
          </div>
        </div>
        <GreetingCard card={card} className="mx-auto w-full max-w-sm rounded-3xl shadow-lift" />
      </div>
    );
  }
  const section = (id: Part, Icon: typeof Play, label: string, body: () => ReactNode) => (
    <div id={`part-${id}`} className="scroll-mt-24 border-t border-line">
      <h3><button type="button" disabled={!ready} aria-expanded={part === id} onClick={() => (part === id ? setPart(null) : show(id))} className="flex min-h-14 w-full items-center gap-3 text-start text-lg hover:text-accent"><Icon className="size-5 shrink-0 text-accent" aria-hidden /><span className="flex-1">{label}</span><ChevronDown className={part === id ? 'rotate-180' : ''} aria-hidden /></button></h3>
      {part === id && <div className="pt-1 pb-6">{body()}</div>}
    </div>
  );
  return (
    <>
      <PageHead title={occasion.name} crumbs={[[t('nav.home'), '/'], [t('nav.create'), '/create'], [occasion.name]]} lead={t('Your card is ready. Add your name and get the link.')} />
      <div className="wrap grid items-start gap-x-12 gap-y-6 lg:grid-cols-[1fr_24rem]">
        <section aria-label={t('Preview')} className="lg:sticky lg:top-24 lg:order-2">
          <div className="relative mx-auto max-w-60 overflow-hidden rounded-3xl shadow-lift sm:max-w-80 lg:max-w-none">
            <GreetingCard key={play} card={card} live={play > 0} playKey={play} />
            {play > 0 && <Effects design={d.design} playing playKey={play} />}
          </div>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {d.autoMessage && !isCaption(d) && pool && pool.items.length > 1 && <Button variant="outline" size="sm" onClick={() => set(nextMessage(d, pool))}><Shuffle />{t('Another message')}</Button>}
            <Button variant="outline" size="sm" onClick={() => setPlay(play + 1)}><Play />{t('Play it')}</Button>
          </div>
        </section>
        <form ref={form} noValidate className="min-w-0" onSubmit={(e) => {
          e.preventDefault();
          if (!busy) void create();
        }}>
          <SenderName value={d.senderName} onChange={(senderName) => set({ senderName })} error={errors.senderName} />
          <h2 className="mt-8 mb-2 text-2xl">{t('Change anything you like')}</h2>
          {section('words', MessageSquareText, t('Message'), () => <MessageStep d={d} set={set} errors={errors} />)}
          {section('card', WalletCards, t('Choose a card'), () => <TemplateStep d={d} first={cards && { festival: start.festival, items: cards }} onPick={(x) => setD((old) => withTemplate(old, x))} />)}
          {section('style', Palette, t('Colours, sound and photo'), () => <StyleStep d={d} set={set} errors={errors} own={occasion.scene} />)}
          {section('more', UserRound, t('Who it is for, your phone number and more'), () => (
            <div className="space-y-6">
              <MoreNames value={d} onChange={set} errors={errors} />
              <Chips label={t('How long should the link work?')} value={String(d.expiryDays)} onChange={(v) => set({ expiryDays: Number(v) })} options={EXPIRY_DAYS.map((n) => ({ value: String(n), label: n ? t('{n} days', { n }) : t('No end date') }))} />
              {user && <Button variant="outline" onClick={keep}>{t('Save this design for later')}</Button>}
            </div>
          ))}
          <p className="border-t border-line pt-4 text-[.95rem] text-muted">{t('Anyone with the link can open the card, put their own name on a copy and pass it on. Yours never changes.')}{' '}<Rich text={t('By creating it you accept the <a>terms</a>.')} link={(x) => <Link to="/terms" className="link">{x}</Link>} /></p>
          <Trap onChange={(v) => (trap.current = v)} />
          <div className="sticky bottom-0 z-10 bg-bg py-3"><Button type={ready ? 'submit' : 'button'} size="lg" className="w-full" disabled={busy}>{busy && <Loader2 className="animate-spin" />}{busy ? t('forward.creating') : t('forward.submit')}</Button></div>
        </form>
      </div>
    </>
  );
}
