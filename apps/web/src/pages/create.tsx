import { EXPIRY_DAYS, type CreatedGreeting, type FestivalCard, type Paged, type SavedDesignItem, type TemplateItem, type WishItem } from '@sendwish/shared';
import { ChevronDown, Eye, Loader2, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useLoaderData } from 'react-router';
import { toast } from 'sonner';
import { PageHead } from '@/components/bits';
import { Button } from '@/components/ui/button';
import { Chips } from '@/components/ui/form';
import { GreetingCard } from '@/greeting/card';
import { clearDraft, isCaption, missing, newDraft, readDraft, saveDraft, STEPS, toCard, toRequest, withFestival, withTemplate, type Draft } from '@/greeting/creator-state';
import { MessageStep, OccasionStep, StepTabs, StyleStep, TemplateStep } from '@/greeting/creator-steps';
import { Effects } from '@/greeting/effects';
import { NamesForm, Trap } from '@/greeting/names-form';
import { SharePanel } from '@/greeting/share-panel';
import { useAccount } from '@/lib/account';
import { api, ApiError, langOf, load, type Loader } from '@/lib/api';
import { Rich, useLocale, useT } from '@/lib/i18n';
import type { MetaFn } from '@/lib/seo';
import { rememberMine } from '@/lib/storage';

export async function loader(args: Loader) {
  const q = new URL(args.request.url).searchParams;
  const { items } = await load<{ items: FestivalCard[] }>(args, '/festivals');
  const skip = <T,>(p: Promise<T>) => p.catch(() => null);
  const [template, wishes] = await Promise.all([q.get('template') ? skip(load<TemplateItem>(args, `/templates/${encodeURIComponent(q.get('template')!)}`)) : null, q.get('wish') ? skip(load<Paged<WishItem>>(args, '/wishes', { ids: q.get('wish') })) : null]);
  const wish = wishes?.items[0] ?? null;
  // A link from a card, a message or a festival page starts further along.
  let start = newDraft(langOf(args.request));
  const festival = items.find((f) => f.slug === (q.get('festival') ?? wish?.festival.slug ?? template?.festival?.slug));
  if (festival) start = withFestival(start, festival);
  if (template) start = withTemplate(start, template);
  if (wish) start = { ...start, message: wish.text, wishId: wish.id, lang: wish.lang };
  const cards = festival && !template ? await skip(load<Paged<TemplateItem>>(args, '/templates', { festival: festival.slug })) : null;
  return { festivals: items, start, first: festival && cards ? { festival: festival.slug, items: cards.items } : null, fresh: Boolean(festival), saved: q.get('design'), step: !festival ? 0 : template ? (wish ? 3 : 2) : 1 };
}
type Data = Awaited<ReturnType<typeof loader>>;
export const shouldRevalidate = () => false;
export const meta: MetaFn<Data> = ({ url, t }) => ({ title: t('Create a greeting card'), description: t('Choose an occasion, a card and a message, add your name and get a link to share on WhatsApp. No account needed.'), canonical: '/create', noindex: url.search !== '' });

const HEADINGS = ['What are you celebrating?', 'Choose a card', 'What do you want to say?', 'Who is it from?', 'Make it yours', 'Check it and get your link'];
export default function Create() {
  const { festivals, start, fresh, saved, step: begin, first } = useLoaderData() as Data;
  const t = useT();
  const { lang } = useLocale();
  const { user } = useAccount();
  const [d, setD] = useState<Draft>(start);
  const [step, setStep] = useState(begin);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  // Pressed before the page is ready, a submit button would reload the page and lose the chosen card.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [made, setMade] = useState<CreatedGreeting | null>(null);
  const [shown, setOpen] = useState<boolean | null>(null);
  // On a phone the preview waits until there is a card to look at.
  const open = shown ?? step > 1;
  const [play, setPlay] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const trap = useRef('');
  const set = (change: Partial<Draft>) => setD((x) => ({ ...x, ...change }));

  useEffect(() => {
    if (saved) {
      api<{ items: SavedDesignItem[] }>('/me/designs').then(({ items }) => {
        const s = items.find((i) => i.id === saved);
        if (s) {
          setD((x) => ({ ...x, festival: s.festival, title: s.title, ownTitle: true, message: s.message, lang: s.lang, design: s.design, template: null }));
          setStep(3);
        }
      }, () => {});
    } else if (!fresh) {
      const draft = readDraft();
      if (draft?.festival) setD(draft);
    }
  }, [saved, fresh]);
  useEffect(() => { if (!made) saveDraft(d); }, [d, made]);
  useEffect(() => {
    if (user?.senderName) setD((x) => (x.senderName ? x : { ...x, senderName: user.senderName!, senderPhone: user.senderPhone ?? '' }));
  }, [user]);
  // The heading follows the language of the card until the person writes their own.
  useEffect(() => {
    if (d.ownTitle || !d.festival) return;
    let live = true;
    api<FestivalCard>(`/festivals/${d.festival}`, { query: { lang: d.lang } }).then((f) => live && setD((x) => (x.ownTitle ? x : { ...x, title: f.greeting })), () => {});
    return () => void (live = false);
  }, [d.festival, d.lang, d.ownTitle]);

  // So do the words of a meme.
  const meme = isCaption(d) ? d.template : null;
  useEffect(() => {
    if (!meme) return;
    let live = true;
    api<TemplateItem>(`/templates/${meme}`, { query: { lang: d.lang } }).then(({ caption }) => live && caption && setD((x) => (isCaption(x) && x.template === meme && caption.title !== x.title ? { ...x, ...caption, caption } : x)), () => {});
    return () => void (live = false);
  }, [meme, d.lang]);

  const gaps = missing(d);
  const go = (to: number) => {
    const blocking = Object.keys(gaps).map(Number).find((i) => i < to);
    const target = blocking ?? to;
    if (blocking !== undefined) toast.error(t(gaps[blocking]!));
    setStep(target);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    });
  };
  const create = async () => {
    setBusy(true);
    setErrors({});
    try {
      const r = await api<CreatedGreeting>('/greetings', { body: { ...toRequest(d), website: trap.current } });
      rememberMine({ token: r.token, manageToken: r.manageToken, title: d.title, to: d.recipientName || undefined, at: new Date().toISOString() });
      clearDraft();
      setMade(r);
      window.scrollTo({ top: 0 });
    } catch (e) {
      const { fields = {}, message } = e as ApiError;
      setErrors(fields);
      toast.error(message);
      if (fields.senderName || fields.senderPhone || fields.recipientName) setStep(3);
      else if (fields.message || fields.title) setStep(2);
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
  const last = step === STEPS.length - 1;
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
            <button type="button" className="link" onClick={() => { setMade(null); setD(newDraft(lang)); setStep(0); }}>{t('greeting.createOwn')}</button>
          </div>
        </div>
        <GreetingCard card={card} className="mx-auto w-full max-w-sm rounded-3xl shadow-lift" />
      </div>
    );
  }
  return (
    <>
      <PageHead title={t('nav.create')} crumbs={[[t('nav.home'), '/'], [t('nav.create')]]} />
      <div className="wrap grid items-start gap-x-12 gap-y-6 lg:grid-cols-[1fr_24rem]">
        <section aria-label={t('Preview')} className="z-10 lg:sticky lg:top-24 lg:order-2">
          <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="mb-2 flex min-h-11 items-center gap-2 font-semibold lg:hidden"><ChevronDown className={open ? 'rotate-180' : ''} />{open ? t('Hide the preview') : t('Show the preview')}</button>
          <div className={open ? '' : 'max-lg:hidden'}>
            <div className="relative mx-auto max-w-64 overflow-hidden rounded-3xl shadow-lift sm:max-w-80 lg:max-w-none">
              <GreetingCard key={play} card={card} live={play > 0 || last} playKey={play} />
              {(play > 0 || last) && <Effects design={d.design} playing playKey={play} />}
            </div>
            <div className="mt-3 text-center"><Button variant="outline" size="sm" onClick={() => setPlay(play + 1)}><Play />{t('Play it')}</Button></div>
          </div>
        </section>
        <div className="min-w-0">
          <StepTabs t={t} steps={STEPS} current={step} done={(i) => i <= step || !Object.keys(gaps).some((k) => Number(k) < i)} onGo={go} />
          <h2 ref={heading} tabIndex={-1} className="mt-6 mb-4 scroll-mt-24 text-3xl outline-none">{t(HEADINGS[step]!)}</h2>
          <form noValidate onSubmit={(e) => {
            e.preventDefault();
            if (busy) return;
            if (last) void create();
            else go(step + 1);
          }}>
            {step === 0 && <OccasionStep d={d} festivals={festivals} onPick={(f) => setD((x) => withFestival(x, f))} />}
            {step === 1 && <TemplateStep d={d} first={first} onPick={(x) => setD((old) => withTemplate(old, x))} />}
            {step === 2 && <MessageStep d={d} set={set} errors={errors} />}
            {step === 3 && <NamesForm value={d} onChange={(v) => set({ senderName: v.senderName, senderPhone: v.senderPhone, showPhone: v.showPhone, recipientName: v.recipientName })} errors={errors} />}
            {step === 4 && <StyleStep d={d} set={set} errors={errors} own={festivals.find((f) => f.slug === d.festival)?.scene} />}
            {last && (
              <div className="space-y-6">
                <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-[auto_1fr]">
                  {([[t('From'), d.senderName], [t('To'), d.recipientName || t('Anyone')], [t('Phone'), d.showPhone && d.senderPhone ? d.senderPhone : t('Not shown and not saved')], [t('Message'), d.message]] as const).map(([k, v]) => <div key={k} className="contents"><dt className="text-muted">{k}</dt><dd className="break-words whitespace-pre-line max-sm:mb-2">{v}</dd></div>)}
                </dl>
                <Chips label={t('How long should the link work?')} value={String(d.expiryDays)} onChange={(v) => set({ expiryDays: Number(v) })} options={EXPIRY_DAYS.map((n) => ({ value: String(n), label: n ? t('{n} days', { n }) : t('No end date') }))} />
                <p className="text-muted">{t('Anyone with the link can open the card, put their own name on a copy and pass it on. Yours never changes.')}{' '}{' '}<Rich text={t('By creating it you accept the <a>terms</a>.')} link={(x) => <Link to="/terms" className="link">{x}</Link>} /></p>
                {user && <Button variant="outline" onClick={keep}>{t('Save this design for later')}</Button>}
              </div>
            )}
            <Trap onChange={(v) => (trap.current = v)} />
            <div className="sticky bottom-0 z-10 mt-7 flex gap-3 border-t border-line bg-bg py-3">
              {step > 0 && <Button variant="outline" size="lg" onClick={() => setStep(step - 1)}>{t('common.back')}</Button>}
              <Button type={ready ? 'submit' : 'button'} size="lg" className="flex-1" disabled={busy}>{busy && <Loader2 className="animate-spin" />}{last ? t('forward.submit') : t('common.next')}</Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
