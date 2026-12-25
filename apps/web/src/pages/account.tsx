import type { Account as A, MyGreeting, Paged, SavedDesignItem } from '@sendwish/shared';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { PageHead } from '@/components/bits';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Field, Input } from '@/components/ui/form';
import { GreetingCard } from '@/greeting/card';
import { ScheduledList } from '@/greeting/schedule';
import { useAccount } from '@/lib/account';
import { api, type ApiError } from '@/lib/api';
import { DateText, useT } from '@/lib/i18n';
import type { MetaFn } from '@/lib/seo';
import { plural } from '@/lib/utils';
import { AuthForm } from './signin';

export const meta: MetaFn = () => ({ title: 'Your account', noindex: true });
const say = (e: unknown) => void toast.error((e as ApiError).message);

export default function Account() {
  const t = useT();
  const { user, ready, setUser, signOut } = useAccount();
  const navigate = useNavigate();
  const [greetings, setGreetings] = useState<Paged<MyGreeting> | null>(null);
  const [designs, setDesigns] = useState<SavedDesignItem[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const id = user?.id;
  const [query, setQuery] = useSearchParams();
  const confirmed = query.get('email');
  useEffect(() => {
    if (!confirmed) return;
    if (confirmed === 'confirmed') toast.success(t('Your email address is confirmed'));
    else toast.error(t('This link has ended. Ask for a new one when you schedule a wish.'));
    setQuery((q) => { q.delete('email'); return q; }, { replace: true });
  }, [confirmed, setQuery, t]);
  const refresh = useCallback(() => {
    if (!id) return;
    api<Paged<MyGreeting>>('/me/greetings').then(setGreetings, say);
    api<{ items: SavedDesignItem[] }>('/me/designs').then((r) => setDesigns(r.items), say);
  }, [id]);
  useEffect(refresh, [refresh]);
  if (!ready) return <PageHead title={t('Your account')} lead={t('Loading')} />;
  if (!user) return <><PageHead title={t('You are signed out')} lead={t('Sign in to see your scheduled wishes, greetings and designs.')} /><div className="wrap"><div className="max-w-md"><AuthForm onDone={setUser} /></div></div></>;
  const save = async (form: HTMLFormElement) => {
    setErrors({});
    try {
      setUser(await api<A>('/me', { method: 'PUT', body: Object.fromEntries(new FormData(form)) }));
      toast.success(t('Saved'));
    } catch (e) {
      setErrors((e as ApiError).fields ?? {});
      say(e);
    }
  };
  const password = async (form: HTMLFormElement) => {
    try {
      await api('/me/password', { body: Object.fromEntries(new FormData(form)) });
      form.reset();
      toast.success(t('Password changed. Other devices are signed out.'));
    } catch (e) {
      say(e);
    }
  };
  const remove = async (withGreetings: boolean) => {
    try {
      await api(`/me${withGreetings ? '?greetings=1' : ''}`, { method: 'DELETE' });
      setUser(null);
      toast.success(t('Your account is deleted'));
      navigate('/');
    } catch (e) {
      say(e);
    }
  };
  return (
    <>
      <PageHead title={`Hello, ${user.name}`} lead={user.email}><div className="mt-4 flex flex-wrap gap-3">{user.role && <Button asChild><a href="/admin">{t('Open the admin area')}</a></Button>}<Button variant="outline" onClick={() => signOut().then(() => navigate('/'), say)}>{t('Sign out')}</Button></div></PageHead>
      <div className="wrap grid gap-12 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-10">
          <ScheduledList />
          <section><h2 className="text-3xl">{t('Your greetings')}</h2>
            {greetings?.items.length === 0 && <p className="mt-2 text-muted">{t('Greetings you create while signed in appear here.')}{' '}<Link className="link" to="/create">{t('Make one')}</Link></p>}
            <ul className="mt-3 divide-y divide-line">
              {greetings?.items.map((g) => (
                <li key={g.token} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
                  <div className="me-auto"><p className="text-lg font-semibold">{g.status === 'ACTIVE' ? <Link className="hover:text-accent" to={`/g/${g.token}`}>{g.title}</Link> : g.title}{g.recipientName && <span className="font-normal text-muted"> · {g.recipientName}</span>}</p><p className="text-muted"><DateText date={g.createdAt} style="medium" />, {g.status === 'ACTIVE' ? plural(g.views, 'view') : { REVOKED: 'removed', EXPIRED: 'ended', BLOCKED: 'blocked' }[g.status]}</p></div>
                  {g.status === 'ACTIVE' && <Dialog><DialogTrigger asChild><Button variant="ghost" size="sm">{t('Remove')}</Button></DialogTrigger><DialogContent title={t('Remove this greeting?')} description={t('The link stops working at once. This cannot be undone.')}><Button variant="danger" onClick={() => api(`/me/greetings/${g.token}`, { method: 'DELETE' }).then(refresh, say)}>{t('Remove it')}</Button></DialogContent></Dialog>}
                </li>
              ))}
            </ul>
          </section>
          <section><h2 className="text-3xl">{t('Saved designs')}</h2>
            {designs.length === 0 && <p className="mt-2 text-muted">{t('Use “Save this design for later” in the last step of a new greeting.')}</p>}
            <ul className="mt-4 grid grid-cols-2 gap-5 sm:grid-cols-3">{designs.map((x) => <li key={x.id}><Link to={`/create?design=${x.id}`} className="block overflow-hidden rounded-xl" aria-label={t('Use {name}', { name: x.name })}><GreetingCard card={{ title: x.title, message: x.message, lang: x.lang, design: x.design, senderName: user.senderName ?? user.name }} /></Link><div className="mt-1 flex items-center justify-between gap-2"><span className="truncate font-semibold">{x.name}</span><Button variant="ghost" size="sm" onClick={() => api(`/me/designs/${x.id}`, { method: 'DELETE' }).then(refresh, say)}>{t('Remove')}</Button></div></li>)}</ul>
          </section>
        </div>
        <div className="space-y-10">
          <form noValidate className="space-y-4" onSubmit={(e) => { e.preventDefault(); void save(e.currentTarget); }}>
            <h2 className="text-3xl">{t('Your details')}</h2>
            <Field label={t('Account name')} error={errors.name}>{(p) => <Input {...p} name="name" defaultValue={user.name} maxLength={60} autoComplete="name" />}</Field>
            <Field label={t('Name on your cards')} hint={t('Fills in the form for you.')} error={errors.senderName}>{(p) => <Input {...p} name="senderName" defaultValue={user.senderName ?? ''} maxLength={60} />}</Field>
            <Field label={t('Phone number')} hint={t('Only fills in the form. It appears on a card only when you turn it on there.')} error={errors.senderPhone}>{(p) => <Input {...p} name="senderPhone" type="tel" dir="ltr" defaultValue={user.senderPhone ?? ''} autoComplete="tel" />}</Field>
            <Button type="submit">{t('Save')}</Button>
          </form>
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); void password(e.currentTarget); }}>
            <h2 className="text-3xl">{t('Password')}</h2>
            {user.hasPassword && <Field label={t('Current password')}>{(p) => <Input {...p} name="current" type="password" autoComplete="current-password" required />}</Field>}
            <Field label={t('New password')} hint={t('At least 10 characters.')}>{(p) => <Input {...p} name="password" type="password" autoComplete="new-password" minLength={10} required />}</Field>
            <Button type="submit" variant="outline">{t('Change password')}</Button>
          </form>
          {!user.role && <Dialog><DialogTrigger asChild><Button variant="danger">{t('Delete my account')}</Button></DialogTrigger><DialogContent title={t('Delete your account?')} description={t('Your details, favourites and saved designs are deleted at once. This cannot be undone.')}><div className="grid gap-3"><Button variant="danger" onClick={() => remove(true)}>{t('Delete it and remove my greetings')}</Button><Button variant="danger" onClick={() => remove(false)}>{t('Delete it but keep my greetings online')}</Button></div></DialogContent></Dialog>}
        </div>
      </div>
    </>
  );
}
