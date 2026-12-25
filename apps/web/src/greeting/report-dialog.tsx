import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { DialogContent } from '@/components/ui/dialog';
import { Field, Select, Textarea } from '@/components/ui/form';
import { api, type ApiError } from '@/lib/api';
import { useT } from '@/lib/i18n';

const REASONS = [['abusive', 'It is hurtful or abusive'], ['spam', 'It is spam or advertising'], ['impersonation', 'Someone is pretending to be another person'], ['privacy', 'It shares private details'], ['other', 'Something else']];
export function ReportDialog({ token, onDone }: { token: string; onDone: () => void }) {
  const t = useT();
  const [reason, setReason] = useState('abusive');
  const [details, setDetails] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <DialogContent title={t('greeting.report')} description={t('A moderator will look at it. The sender is not told who reported it.')}>
      <form className="space-y-4" onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        try {
          await api(`/greetings/${token}/report`, { body: { reason, details } });
          toast.success(t('Thank you. We will look at it.'));
          onDone();
        } catch (x) {
          toast.error((x as ApiError).message);
        }
        setBusy(false);
      }}>
        <Field label={t('What is wrong?')}>{(p) => <Select {...p} value={reason} onChange={(e) => setReason(e.target.value)}>{REASONS.map(([v, l]) => <option key={v} value={v}>{t(l!)}</option>)}</Select>}</Field>
        <Field label={t('Anything else we should know? (optional)')}>{(p) => <Textarea {...p} rows={3} maxLength={500} value={details} onChange={(e) => setDetails(e.target.value)} />}</Field>
        <Button type="submit" size="lg" className="w-full" disabled={busy}>{t('Send report')}</Button>
      </form>
    </DialogContent>
  );
}
