import type { ManageInfo } from '@sendwish/shared';
import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import { toast } from 'sonner';
import { PageHead } from '@/components/bits';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Chips } from '@/components/ui/form';
import { api, type ApiError } from '@/lib/api';
import { DateText, useT } from '@/lib/i18n';
import type { MetaFn } from '@/lib/seo';
import { forgetMine, MINE, useStored } from '@/lib/storage';

export const meta: MetaFn = () => ({ title: 'Manage your greeting', noindex: true });
/** The private key is in the part after "#", which browsers never send to a server. */
export default function Manage() {
  const t = useT();
  const { token = '' } = useParams();
  const { hash } = useLocation();
  const mine = useStored('sw_mine', MINE);
  const key = hash.slice(1) || mine.find((m) => m.token === token)?.manageToken || '';
  const [info, setInfo] = useState<ManageInfo | null>(null);
  const [error, setError] = useState('');
  const headers = { 'x-manage-token': key };
  const refresh = useCallback(() => {
    api<ManageInfo>(`/greetings/${token}/manage`, { headers: { 'x-manage-token': key } }).then((i) => { setInfo(i); setError(''); }, (e: ApiError) => setError(e.message));
  }, [token, key]);
  useEffect(refresh, [refresh]);
  if (error) return <PageHead title={t('We could not open this greeting')} lead={t('Use the private link you received when you made it, or open this page in the same browser.')} />;
  if (!info) return <PageHead title={t('Your greeting')} lead={t('Loading')} />;
  const active = info.status === 'ACTIVE';
  const status = { ACTIVE: 'Online', EXPIRED: 'Ended', REVOKED: 'Removed', BLOCKED: 'Blocked by a moderator' }[info.status];
  const setDays = async (expiryDays: number) => {
    try {
      setInfo(await api<ManageInfo>(`/greetings/${token}/manage`, { method: 'PATCH', headers, body: { expiryDays } }));
      toast.success(t('Saved'));
    } catch (e) {
      toast.error((e as ApiError).message);
    }
  };
  return (
    <>
      <PageHead title={info.title} lead={`${info.senderName}${info.recipientName ? ` → ${info.recipientName}` : ''}`} />
      <div className="wrap max-w-3xl space-y-8">
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-4">
          {([[t('Status'), status], [t('Opened'), info.views], [t('Shared'), info.shares], [t('Made theirs'), info.forwards]] as const).map(([k, v]) => <div key={k} className="bg-surface p-4"><dt className="text-muted">{k}</dt><dd className="font-display text-2xl">{v}</dd></div>)}
        </dl>
        {active && (
          <>
            <p><Link to={`/g/${token}`} className="link text-lg">{t('Open the greeting')}</Link></p>
            <div><Chips label={t('How long should the link work?')} value={null as string | null} onChange={(v) => setDays(Number(v))} options={[{ value: '7', label: '7 days from now' }, { value: '30', label: '30 days' }, { value: '90', label: '90 days' }, { value: '0', label: 'No end date' }]} /><p className="mt-3 text-muted">{info.expiresAt ? <>{t('It works until')}{' '}<DateText date={info.expiresAt} />.</> : t('It has no end date.')}</p></div>
            <Dialog>
              <DialogTrigger asChild><Button variant="danger">{t('Remove this greeting')}</Button></DialogTrigger>
              <DialogContent title={t('Remove this greeting?')} description={t('The link stops working at once and your phone number is deleted. This cannot be undone. Copies that other people made with their own names stay online.')}>
                <div className="flex flex-wrap gap-3"><DialogClose asChild><Button variant="outline">{t('Keep it')}</Button></DialogClose><DialogClose asChild><Button variant="danger" onClick={async () => {
                  try {
                    await api(`/greetings/${token}/manage`, { method: 'DELETE', headers });
                    forgetMine(token);
                    toast.success(t('Your greeting was removed'));
                    setInfo({ ...info, status: 'REVOKED' });
                  } catch (e) {
                    toast.error((e as ApiError).message);
                  }
                }}>{t('Remove it')}</Button></DialogClose></div>
              </DialogContent>
            </Dialog>
          </>
        )}
        <p className="text-muted">{t('Keep the address of this page private. Anyone who has it can remove the greeting.')}</p>
      </div>
    </>
  );
}
