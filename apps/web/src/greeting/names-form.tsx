import { Field, Input, Toggle } from '@/components/ui/form';
import { useT } from '@/lib/i18n';

export interface Names { senderName: string; senderPhone: string; showPhone: boolean; recipientName: string }
export function SenderName({ value, onChange, error, hint }: { value: string; onChange: (v: string) => void; error?: string; hint?: string }) {
  const t = useT();
  return <Field label={t('forward.name')} error={error} hint={hint}>{(p) => <Input {...p} name="senderName" required maxLength={60} autoComplete="name" value={value} onChange={(e) => onChange(e.target.value)} />}</Field>;
}
/** The details nobody has to give. */
export function MoreNames({ value, onChange, errors }: { value: Names; onChange: (change: Partial<Names>) => void; errors: Record<string, string> }) {
  const t = useT();
  const optional = <span className="font-normal text-muted"> ({t('common.optional')})</span>;
  return (
    <>
      <Field label={<>{t('forward.recipient')}{optional}</>} error={errors.recipientName}>{(p) => <Input {...p} name="recipientName" maxLength={60} autoComplete="off" value={value.recipientName} onChange={(e) => onChange({ recipientName: e.target.value })} />}</Field>
      <Field label={<>{t('forward.phone')}{optional}</>} error={errors.senderPhone} hint={t('forward.phoneNote')}>{(p) => <Input {...p} name="senderPhone" type="tel" inputMode="tel" dir="ltr" maxLength={24} autoComplete="tel" value={value.senderPhone} onChange={(e) => onChange({ senderPhone: e.target.value, ...(e.target.value ? {} : { showPhone: false }) })} />}</Field>
      <Toggle label={t('forward.showPhone')} checked={value.showPhone} disabled={!value.senderPhone.trim()} onChange={(showPhone) => onChange({ showPhone })} />
    </>
  );
}
/** Sender and recipient details, for passing a greeting on. */
export function NamesForm({ value, onChange, errors, nameHint }: { value: Names; onChange: (v: Names) => void; errors: Record<string, string>; nameHint?: string }) {
  const set = (change: Partial<Names>) => onChange({ ...value, ...change });
  return (
    <div className="space-y-5">
      <SenderName value={value.senderName} onChange={(senderName) => set({ senderName })} error={errors.senderName} hint={nameHint} />
      <MoreNames value={value} onChange={set} errors={errors} />
    </div>
  );
}
/** Hidden from people. Automated form fillers complete it and are turned away. */
export const Trap = ({ onChange }: { onChange: (v: string) => void }) => {
  const t = useT();
  return <div aria-hidden className="pointer-events-none absolute size-px overflow-hidden opacity-0"><label>{t('Website')}<input name="website" tabIndex={-1} autoComplete="off" onChange={(e) => onChange(e.target.value)} /></label></div>;
};
