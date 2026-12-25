import { formatPhone, type CreatedGreeting, type GreetingView } from '@sendwish/shared';
import { Eye, Loader2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { DialogContent } from '@/components/ui/dialog';
import { useAccount } from '@/lib/account';
import { api, ApiError } from '@/lib/api';
import { useT } from '@/lib/i18n';
import { rememberMine } from '@/lib/storage';
import { NamesForm, Trap, type Names } from './names-form';
import { SharePanel } from './share-panel';

/** "Make this wish yours": new details, a new link, the same card. */
export function ForwardPanel({ g }: { g: GreetingView }) {
  const t = useT();
  const { user } = useAccount();
  const [value, setValue] = useState<Names>(() => ({ senderName: user?.senderName ?? g.senderName, senderPhone: user?.senderPhone ?? (user?.senderName || !g.senderPhone ? '' : formatPhone(g.senderPhone)), showPhone: !user?.senderName && Boolean(g.senderPhone), recipientName: '' }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [made, setMade] = useState<CreatedGreeting | null>(null);
  const trap = useRef('');

  const change = (v: Names) => {
    // The number belongs to the previous sender, so it goes as soon as the name does.
    if (v.senderName !== value.senderName && g.senderPhone && v.senderPhone === formatPhone(g.senderPhone)) v = { ...v, senderPhone: '', showPhone: false };
    setValue(v);
  };
  const submit = async () => {
    setBusy(true);
    setErrors({});
    try {
      const r = await api<CreatedGreeting>(`/greetings/${g.token}/forward`, { body: { ...value, website: trap.current } });
      rememberMine({ token: r.token, manageToken: r.manageToken, title: g.title, to: value.recipientName || undefined, at: new Date().toISOString() });
      setMade(r);
    } catch (e) {
      const { fields, message } = e as ApiError;
      setErrors(fields && Object.keys(fields).length ? fields : { form: message });
    }
    setBusy(false);
  };
  if (made) {
    return (
      <DialogContent title={t('forward.ready')} description={t('forward.readyText')}>
        <SharePanel key={made.token} g={{ ...made, title: g.title, festival: g.festival.slug }} />
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-4">
          <Button asChild variant="outline"><Link to={`/g/${made.token}`}><Eye />{t('forward.preview')}</Link></Button>
          <Link className="link" to={`/manage/${made.token}#${made.manageToken}`}>{t('Manage or remove it')}</Link>
        </div>
      </DialogContent>
    );
  }
  return (
    <DialogContent title={t('forward.title')} description={t('forward.lead')}>
      <form noValidate onSubmit={(e) => {
        e.preventDefault();
        if (!busy) void submit();
      }}>
        <NamesForm value={value} onChange={change} errors={errors} nameHint={value.senderName === g.senderName ? t('This is the name of the person who sent it to you. Put yours here.') : undefined} />
        <Trap onChange={(v) => (trap.current = v)} />
        {errors.form && <p role="alert" className="mt-4 font-semibold text-danger">{errors.form}</p>}
        <Button type="submit" size="lg" disabled={busy} className="mt-6 w-full">{busy && <Loader2 className="animate-spin" />}{busy ? t('forward.creating') : t('forward.submit')}</Button>
      </form>
    </DialogContent>
  );
}
