import type { FestivalCard, ScheduledWishItem } from '@sendwish/shared';
import { BellRing, CalendarPlus, Check, Clock, Loader2, Mail, MessageCircle } from 'lucide-react';
import { useCallback, useEffect, useId, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Chips, Field, Input } from '@/components/ui/form';
import { useAccount } from '@/lib/account';
import { api, ApiError } from '@/lib/api';
import { formatDate, Rich, useLocale, useSite, useT, type Translate } from '@/lib/i18n';
import { canRemind, needsHomeScreen, turnOnReminders } from '@/lib/reminders';
import { countShare, shareLinks, shareText } from '@/lib/share';
import { cn } from '@/lib/utils';
import { AuthForm } from '@/pages/signin';
import type { Shareable } from './share-panel';

const zone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
const pad = (n: number) => String(n).padStart(2, '0');
const localDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** Date and time as shown on a clock in the zone the wish was planned in. */
function onClock(iso: string, timeZone: string) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
}
const HOME_SCREEN = 'On iPhone and iPad, open this site in Safari, tap Share, then “Add to Home Screen”. Open it from there, sign in and turn on reminders on your account page.';
const test = (t: Translate) => api<{ reached: number }>('/me/devices/test', { method: 'POST' }).then((r) => (r.reached ? toast.success(t('Sent. It should pop up in a moment. If it does not, allow notifications for your browser in the phone settings.')) : toast.error(t('It did not reach any device. Turn on reminders again.'))), (e) => toast.error((e as ApiError).message));
export function whenText(iso: string, timeZone: string, lang: string) {
  const time = new Intl.DateTimeFormat('en-IN', { timeZone, timeStyle: 'short', hour12: true }).format(new Date(iso));
  return `${formatDate(onClock(iso, timeZone).date, 'full', lang)}, ${time}${timeZone === zone() ? '' : ` (${timeZone.replaceAll('_', ' ')})`}`;
}

interface When { date: string; time: string }
function WhenFields({ value, onChange, errors, special }: { value: When; onChange: (v: When) => void; errors: Record<string, string>; special?: { name: string; date: string } | null }) {
  const t = useT();
  const { lang } = useLocale();
  return (
    <div>
      {special && special.date !== value.date && <button type="button" className="link mb-3" onClick={() => onChange({ ...value, date: special.date })}>{special.name}: {formatDate(special.date, 'medium', lang)}</button>}
      <div className="grid grid-cols-2 gap-3">
        <Field label={t('Date')} error={errors.date}>{(p) => <Input {...p} type="date" className="px-3" min={localDate(new Date())} value={value.date} onChange={(e) => onChange({ ...value, date: e.target.value })} />}</Field>
        <Field label={t('Time')} error={errors.time}>{(p) => <Input {...p} type="time" className="px-3" value={value.time} onChange={(e) => onChange({ ...value, time: e.target.value })} />}</Field>
      </div>
    </div>
  );
}

/** "Schedule for later", under the share buttons. The only part of the site that asks for an account. */
export function ScheduleBox({ g }: { g: Shareable }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const { user, setUser } = useAccount();
  const id = useId();
  return (
    <div className="rounded-2xl border border-line">
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="flex min-h-13 w-full items-center gap-3 rounded-2xl px-4 text-start font-semibold hover:text-accent"><Clock className="size-5 shrink-0" />{t('Schedule for later')}</button>
      {open && (
        <div id={id} className="border-t border-line p-4">
          {user ? <ScheduleForm g={g} /> : (
            <>
              <p className="mb-5">{t('Create a free account, so that we know whom to remind. Sending the wish now never needs one, and your card is kept.')}</p>
              <AuthForm startFresh onDone={setUser} next={`/g/${g.token}#share`} />
            </>
          )}
        </div>
      )}
    </div>
  );
}

function ScheduleForm({ g }: { g: Shareable }) {
  const t = useT();
  const site = useSite();
  const { user, setUser } = useAccount();
  const [when, setWhen] = useState<When>(() => ({ date: localDate(new Date(Date.now() + 86_400_000)), time: '09:00' }));
  const [channel, setChannel] = useState<'REMINDER' | 'EMAIL'>('REMINDER');
  const [email, setEmail] = useState('');
  const [special, setSpecial] = useState<{ name: string; date: string } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ item: ScheduledWishItem; device: 'on' | 'blocked' | 'failed' } | null>(null);
  useEffect(() => {
    api<FestivalCard>(`/festivals/${g.festival}`).then((f) => {
      if (f.next && f.next.date > localDate(new Date())) setSpecial({ name: f.name, date: f.next.date });
    }, () => {});
  }, [g.festival]);

  const submit = async () => {
    setBusy(true);
    setErrors({});
    try {
      // Started first, because the browser shows its question only straight after a tap. The plan is saved whatever comes of it.
      const reminding = channel === 'REMINDER' && site.pushKey ? turnOnReminders(site.pushKey) : ('failed' as const);
      const item = await api<ScheduledWishItem>('/me/schedules', { body: { token: g.token, channel, ...when, timezone: zone(), ...(channel === 'EMAIL' ? { email } : {}) } });
      setDone({ item, device: await reminding });
    } catch (e) {
      const { fields, message } = e as ApiError;
      setErrors(fields && Object.keys(fields).length ? fields : { form: message });
    }
    setBusy(false);
  };
  if (done) return <Planned {...done} again={() => setDone(null)} />;
  return (
    <form noValidate className="space-y-5" onSubmit={(e) => {
      e.preventDefault();
      if (!busy) void submit();
    }}>
      <WhenFields value={when} onChange={setWhen} errors={errors} special={special} />
      {site.mail && <Chips label={t('How should it go out?')} value={channel} onChange={setChannel} options={[{ value: 'REMINDER', label: 'Remind me to send it' }, { value: 'EMAIL', label: 'Email it for me' }]} />}
      {channel === 'REMINDER' ? <p className="text-muted">{t('At that time a notification pops up on this phone or computer. Tap it, and WhatsApp opens with your wish ready. You press send, so it comes from your own number.')}</p> : user!.emailVerified ? (
        <Field label={t('Email address of the recipient')} error={errors.email} hint={t('We delete it after sending.')}>{(p) => <Input {...p} type="email" autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} />}</Field>
      ) : (
        <div className="space-y-3 rounded-xl bg-tint p-4"><p>{t('First confirm that {email} is yours. Open the link that we sent you, then come back.', { email: user!.email })}</p><div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={() => api<{ user: typeof user }>('/auth/me').then((r) => { if (r.user) setUser(r.user); if (!r.user?.emailVerified) toast.error(t('It is not confirmed yet')); }, (e) => toast.error((e as ApiError).message))}>{t('I have confirmed it')}</Button>
          <Button size="sm" variant="outline" onClick={() => api('/me/verify-email', { method: 'POST' }).then(() => toast.success(t('Sent. Look in your inbox.')), (e) => toast.error((e as ApiError).message))}>{t('Send the link again')}</Button></div></div>
      )}
      {(errors.form || errors.timezone || errors.token) && <p role="alert" className="font-semibold text-danger">{errors.form ?? errors.timezone ?? errors.token}</p>}
      <Button type="submit" size="lg" className="w-full" disabled={busy || (channel === 'EMAIL' && !user!.emailVerified)}>{busy && <Loader2 className="animate-spin" />}{t('Schedule it')}</Button>
    </form>
  );
}
function Planned({ item, device, again }: { item: ScheduledWishItem; device: 'on' | 'blocked' | 'failed'; again: () => void }) {
  const t = useT();
  const { user } = useAccount();
  const { lang } = useLocale();
  const { mail } = useSite();
  const byMail = mail && user?.emailVerified;
  return (
    <div role="status" className="space-y-3">
      <p className="flex items-start gap-2 text-lg font-semibold"><Check className="mt-1 size-5 shrink-0 text-accent" />{whenText(item.sendAt, item.timezone, lang)}</p>
      {item.channel === 'EMAIL' ? <p>{t('We will email the card to {email}.', { email: item.recipientEmail ?? '' })}</p> : device === 'on' ? <p>{t('This device will remind you.')}{byMail && ` ${t('We will also email you.')}`}</p> : (
        <p>{byMail ? `${t('We will email you a reminder.')} ` : ''}{device === 'blocked' ? t('Notifications are blocked for this site, so this device cannot remind you.') : needsHomeScreen() ? t(HOME_SCREEN) : t('This device could not be connected to notifications.')}{!byMail && ` ${t('Add the reminder to your calendar, so that you do not miss it.')}`}</p>
      )}
      <div className="flex flex-wrap gap-2">
        {item.channel === 'REMINDER' && device === 'on' && <Button size="sm" onClick={() => test(t)}><BellRing />{t('Send a test reminder')}</Button>}
        {item.channel === 'REMINDER' && <Button asChild size="sm" variant={device === 'on' || byMail ? 'outline' : 'primary'}><a href={`/api/v1/me/schedules/${item.id}/reminder.ics`} download><CalendarPlus />{t('Add to my calendar')}</a></Button>}
        <Button asChild size="sm" variant="outline"><Link to="/account#scheduled">{t('See scheduled wishes')}</Link></Button>
        <Button size="sm" variant="ghost" onClick={again}>{t('Schedule another time')}</Button>
      </div>
    </div>
  );
}

const STATUS = { PENDING: 'Waiting', SENDING: 'Being sent', READY: 'Ready to send', SENT: 'Sent', FAILED: 'Not sent', CANCELLED: 'Cancelled' } as const;
/** All planned wishes on the account page. Those that are due come first, with their send button. */
export function ScheduledList() {
  const t = useT();
  const { pushKey } = useSite();
  const [items, setItems] = useState<ScheduledWishItem[] | null>(null);
  const [query] = useSearchParams();
  const { hash } = useLocation();
  const [device, setDevice] = useState<NotificationPermission | null>(null);
  const [homeScreen, setHomeScreen] = useState(false);
  const waiting = items?.some((i) => i.channel === 'REMINDER' && i.status === 'PENDING');
  const wanted = query.get('send');
  const refresh = useCallback(() => void api<{ items: ScheduledWishItem[] }>('/me/schedules').then((r) => setItems(r.items), (e) => toast.error((e as ApiError).message)), []);
  useEffect(() => {
    refresh();
    setHomeScreen(needsHomeScreen());
    if (canRemind()) {
      setDevice(Notification.permission);
      // A device that was allowed before, but signed out since, is connected again without asking.
      if (Notification.permission === 'granted' && pushKey) void turnOnReminders(pushKey);
    }
    // Coming back from WhatsApp, or a wish that became due while the page was open.
    const timer = setInterval(() => document.visibilityState === 'visible' && refresh(), 60_000);
    return () => clearInterval(timer);
  }, [refresh, pushKey]);
  const loaded = items !== null;
  useEffect(() => {
    if (loaded && (wanted || hash === '#scheduled')) document.getElementById(wanted ? `wish-${wanted}` : 'scheduled')?.scrollIntoView({ block: 'center' });
  }, [loaded, wanted, hash]);
  const order = (i: ScheduledWishItem) => (i.status === 'READY' ? 0 : i.status === 'PENDING' || i.status === 'SENDING' ? 1 : 2);
  const sorted = [...(items ?? [])].sort((a, b) => order(a) - order(b));
  return (
    <section id="scheduled" className="scroll-mt-24">
      <h2 className="text-3xl">{t('Scheduled wishes')}</h2>
      {items?.length === 0 && <p className="mt-2 text-muted"><Rich text={t('Nothing is planned. <a>Make a greeting</a>, then choose “Schedule for later”.')} link={(x) => <Link className="link" to="/create">{x}</Link>} /></p>}
      {device === 'granted' && pushKey && waiting && <Button variant="outline" size="sm" className="mt-3" onClick={() => test(t)}><BellRing />{t('Send a test reminder')}</Button>}
      {device === 'denied' && waiting && <p className="mt-3 rounded-xl bg-tint p-4">{t('Notifications are blocked for this site on this device. Allow them in the settings of your browser to get reminders here.')}</p>}
      {homeScreen && waiting && <p className="mt-3 rounded-xl bg-tint p-4">{t(HOME_SCREEN)}</p>}
      {device === 'default' && pushKey && waiting && <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl bg-tint p-4"><p className="flex-1">{t('This device does not remind you yet.')}</p><Button size="sm" onClick={async () => { const r = await turnOnReminders(pushKey); setDevice(Notification.permission); if (r === 'on') toast.success(t('This device will remind you')); else toast.error(t('Reminders could not be turned on')); }}><BellRing />{t('Turn on reminders')}</Button></div>}
      <ul className="mt-3 space-y-3">{sorted.map((i) => <Item key={i.id} i={i} marked={i.id === wanted} onChange={refresh} />)}</ul>
    </section>
  );
}
function Item({ i, marked, onChange }: { i: ScheduledWishItem; marked: boolean; onChange: () => void }) {
  const t = useT();
  const { lang } = useLocale();
  const text = shareText({ url: i.url, title: i.title, festival: i.festival }, t);
  const links = shareLinks(text);
  const due = i.status === 'READY';
  const say = (e: unknown) => {
    toast.error((e as ApiError).message);
    onChange();
  };
  const sent = () => api(`/me/schedules/${i.id}/done`, { method: 'POST' }).then(onChange, say);
  return (
    <li id={`wish-${i.id}`} className={cn('rounded-card border p-4', due || marked ? 'border-accent bg-tint' : 'border-line bg-surface')}>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
        <p className="text-lg font-semibold">{i.available ? <Link className="hover:text-accent" to={`/g/${i.token}`}>{i.title}</Link> : i.title}{i.recipientName && <span className="font-normal text-muted"> · {i.recipientName}</span>}</p>
        <span className={cn('rounded-full border px-3 text-[.92rem] font-semibold', i.status === 'FAILED' ? 'border-danger text-danger' : due ? 'border-accent text-accent' : 'border-line text-muted')}>{t(STATUS[i.status])}</span>
      </div>
      <p className="mt-1 flex items-center gap-2 text-muted">{i.channel === 'EMAIL' ? <Mail className="size-4 shrink-0" aria-label={t('By email')} /> : <BellRing className="size-4 shrink-0" aria-label={t('Reminder')} />}<span>{whenText(i.sendAt, i.timezone, lang)}{i.recipientEmail && ` · ${i.recipientEmail}`}</span></p>
      {i.problem && <p className="mt-2">{i.problem}</p>}
      {!i.available && i.status !== 'SENT' && !i.problem && <p className="mt-2">{t('The greeting was removed or its link has ended, so it cannot be sent.')}</p>}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {(due || i.status === 'FAILED') && i.available && <Button asChild variant="whatsapp" size={due ? 'lg' : 'sm'}><a href={links.whatsapp} target="_blank" rel="noopener noreferrer" onClick={() => { countShare(i.token, 'whatsapp'); if (due) void sent(); }}><MessageCircle />{t('Send on WhatsApp')}</a></Button>}
        {due && i.available && <Button asChild variant="outline"><Link to={`/g/${i.token}#share`}>{t('Other ways to send')}</Link></Button>}
        {due && <Button variant="ghost" onClick={sent}>{t('I have sent it')}</Button>}
        {(i.status === 'PENDING' || due) && i.available && <Move i={i} onDone={onChange} />}
        {i.status !== 'SENDING' && <Button variant="ghost" size="sm" onClick={() => api(`/me/schedules/${i.id}`, { method: 'DELETE' }).then(onChange, say)}>{i.status === 'PENDING' ? t('Cancel it') : t('Remove')}</Button>}
      </div>
    </li>
  );
}
function Move({ i, onDone }: { i: ScheduledWishItem; onDone: () => void }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [when, setWhen] = useState<When>(() => onClock(i.sendAt, i.timezone));
  const [errors, setErrors] = useState<Record<string, string>>({});
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button variant="outline" size="sm">{t('Change time')}</Button></DialogTrigger>
      <DialogContent title={t('Change the time')} description={i.timezone === zone() ? undefined : t('The time is for {zone}.', { zone: i.timezone.replaceAll('_', ' ') })}>
        <form noValidate className="space-y-5" onSubmit={async (e) => {
          e.preventDefault();
          try {
            await api(`/me/schedules/${i.id}`, { method: 'PATCH', body: { ...when, timezone: i.timezone } });
            setOpen(false);
            toast.success(t('Time changed'));
            onDone();
          } catch (x) {
            const { fields, message } = x as ApiError;
            setErrors(fields && Object.keys(fields).length ? fields : { form: message });
          }
        }}>
          <WhenFields value={when} onChange={setWhen} errors={errors} />
          {errors.form && <p role="alert" className="font-semibold text-danger">{errors.form}</p>}
          <Button type="submit" size="lg" className="w-full">{t('Save')}</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
