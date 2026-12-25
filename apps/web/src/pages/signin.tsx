import type { Account } from '@sendwish/shared';
import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { PageHead } from '@/components/bits';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/form';
import { Trap } from '@/greeting/names-form';
import { useAccount } from '@/lib/account';
import { api, type ApiError } from '@/lib/api';
import { useSite, useT } from '@/lib/i18n';
import type { MetaFn } from '@/lib/seo';

export const meta: MetaFn = () => ({ title: 'Sign in', noindex: true });
export function useAuthForm(onDone: (a: Account) => void) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const submit = async (path: string, body: object) => {
    setBusy(true);
    setErrors({});
    try {
      onDone(await api<Account>(path, { body }));
    } catch (e) {
      const { fields = {}, message } = e as ApiError;
      setErrors(Object.keys(fields).length ? fields : { form: message });
    }
    setBusy(false);
  };
  return { errors, setErrors, busy, submit };
}
/** Sign in or sign up, also inside another step so that nothing already made is lost. */
export function AuthForm({ onDone, startFresh = false, next }: { onDone: (a: Account) => void; startFresh?: boolean; next?: string }) {
  const t = useT();
  const site = useSite();
  const [fresh, setFresh] = useState(startFresh);
  const trap = useRef('');
  const { errors, setErrors, busy, submit } = useAuthForm(onDone);
  return (
    <div className="space-y-5">
      <form noValidate className="space-y-5" onSubmit={(e) => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(e.currentTarget));
        void submit(fresh ? '/auth/signup' : '/auth/signin', { ...f, website: trap.current });
      }}>
        {fresh && <Field label={t('Name')} error={errors.name}>{(p) => <Input {...p} name="name" autoComplete="name" required maxLength={60} />}</Field>}
        <Field label={t('Email address')} error={errors.email}>{(p) => <Input {...p} name="email" type="email" autoComplete="email" required />}</Field>
        <Field label={t('Password')} error={errors.password} hint={fresh ? t('At least 10 characters. A short sentence works well. We cannot reset it by email yet, so keep it safe.') : undefined}>{(p) => <Input {...p} name="password" type="password" autoComplete={fresh ? 'new-password' : 'current-password'} required />}</Field>
        <Trap onChange={(v) => (trap.current = v)} />
        {errors.form && <p role="alert" className="font-semibold text-danger">{errors.form}</p>}
        <Button type="submit" size="lg" className="w-full" disabled={busy}>{fresh ? t('Create account') : t('Sign in')}</Button>
      </form>
      {site.google && <Button asChild variant="outline" size="lg" className="w-full"><a href={`/api/v1/auth/google${next ? `?next=${encodeURIComponent(next)}` : ''}`}>{t('Continue with Google')}</a></Button>}
      <p>{fresh ? t('Already have an account?') : t('New here?')} <button type="button" className="link" onClick={() => { setFresh(!fresh); setErrors({}); }}>{fresh ? t('Sign in') : t('Create an account')}</button></p>
    </div>
  );
}
export default function SignIn() {
  const t = useT();
  const navigate = useNavigate();
  const { user, setUser } = useAccount();
  if (user) return <PageHead title={`Hello, ${user.name}`} lead={<>{t('You are signed in.')}{' '}<Link className="link" to="/account">{t('Open your account')}</Link></>} />;
  return (
    <>
      <PageHead title={t('Sign in')} lead={t('Only if you like. Making, opening and forwarding greetings never needs an account. You need one to schedule a wish, and it keeps your favourites and designs on every device.')} />
      <div className="wrap"><div className="max-w-md"><AuthForm onDone={(a) => { setUser(a); navigate('/saved'); }} /></div></div>
    </>
  );
}
