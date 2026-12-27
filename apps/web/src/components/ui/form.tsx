import { Switch as S } from 'radix-ui';
import { useId, type ComponentProps, type ReactNode } from 'react';
import { useT } from '@/lib/i18n';
import { cn } from '@/lib/utils';

const control = 'w-full min-h-12 rounded-xl border border-line bg-surface px-4 text-ink placeholder:text-muted/80 focus:border-accent focus:outline-3 focus:outline-accent/25 aria-invalid:border-danger';
export const Input = ({ className, ...p }: ComponentProps<'input'>) => <input className={cn(control, className)} {...p} />;
export const Textarea = ({ className, ...p }: ComponentProps<'textarea'>) => <textarea className={cn(control, 'py-3 leading-normal', className)} {...p} />;
export const Select = ({ className, ...p }: ComponentProps<'select'>) => <select className={cn(control, 'pe-8', className)} {...p} />;

interface FieldProps { label: ReactNode; hint?: ReactNode; error?: string; className?: string; children: (props: { id: string; 'aria-describedby'?: string; 'aria-invalid'?: true }) => ReactNode }
export function Field({ label, hint, error, className, children }: FieldProps) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block font-semibold">{label}</label>
      {children({ id, 'aria-describedby': error || hint ? `${id}-d` : undefined, ...(error ? { 'aria-invalid': true } : {}) })}
      {(error || hint) && <p id={`${id}-d`} className={cn('mt-1.5 text-[.95rem]', error ? 'font-semibold text-danger' : 'text-muted')} role={error ? 'alert' : undefined}>{error ?? hint}</p>}
    </div>
  );
}
export function Toggle({ label, hint, checked, onChange, disabled }: { label: ReactNode; hint?: ReactNode; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4">
      <label htmlFor={id} className="font-semibold">{label}{hint && <span className="block text-[.95rem] font-normal text-muted">{hint}</span>}</label>
      <S.Root id={id} checked={checked} disabled={disabled} onCheckedChange={onChange} className="relative mt-0.5 h-7 w-12 shrink-0 rounded-full bg-muted/45 transition-colors data-[state=checked]:bg-accent disabled:opacity-50">
        <S.Thumb className="block size-5.5 translate-x-0.75 rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-5.75" />
      </S.Root>
    </div>
  );
}
/** One choice out of a few, shown as chips. */
export function Chips<T extends string | null>({ label, options, value, onChange, hideLabel }: { label: string; options: { value: T; label: ReactNode; swatch?: string }[]; value: T; onChange: (v: T) => void; hideLabel?: boolean }) {
  const t = useT();
  const name = useId();
  return (
    <fieldset>
      <legend className={cn('mb-2 font-semibold', hideLabel && 'sr-only')}>{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={String(o.value)} className="relative flex min-h-10 items-center gap-2 rounded-full border border-line bg-surface px-4 text-[.98rem] transition-colors has-checked:border-accent has-checked:bg-accent has-checked:text-on-accent has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent hover:border-accent">
            <input type="radio" name={name} className="absolute opacity-0" checked={o.value === value} onChange={() => onChange(o.value)} />
            {o.swatch && <span className="size-4 rounded-full border border-white/40" style={{ background: o.swatch }} />}
            {typeof o.label === 'string' ? t(o.label) : o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
