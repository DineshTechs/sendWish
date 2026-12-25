import { useT } from '@/lib/i18n';
import { X } from 'lucide-react';
import { Dialog as D } from 'radix-ui';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export const Dialog = D.Root;
export const DialogTrigger = D.Trigger;
export const DialogClose = D.Close;

/** A sheet from the bottom on phones, a centred window on larger screens. side="end" slides in from the side. */
export function DialogContent({ title, description, children, className, side }: { title: ReactNode; description?: ReactNode; children: ReactNode; className?: string; side?: 'end' }) {
  const t = useT();
  return (
    <D.Portal>
      <D.Overlay className="fixed inset-0 z-50 bg-[#1b0a22]/55 data-[state=open]:animate-[appear_.2s]" />
      <D.Content
        {...(description ? {} : { 'aria-describedby': undefined })}
        className={cn(
          'fixed z-50 flex flex-col overflow-y-auto overscroll-contain bg-surface text-ink shadow-lift outline-none data-[state=open]:animate-[sheet_.28s_cubic-bezier(.2,.8,.2,1)]',
          side === 'end' ? 'inset-y-0 end-0 w-[min(22rem,88vw)] p-5' : 'inset-x-0 bottom-0 max-h-[92dvh] rounded-t-3xl p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:inset-auto sm:top-1/2 sm:left-1/2 sm:w-[min(34rem,94vw)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-3xl sm:p-7',
          className,
        )}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <D.Title className="text-2xl">{title}</D.Title>
            {description && <D.Description className="mt-1 text-muted">{description}</D.Description>}
          </div>
          <D.Close className="-me-2 -mt-1 grid size-11 shrink-0 place-items-center rounded-full hover:bg-tint" aria-label={t('Close')}><X className="size-5" /></D.Close>
        </div>
        {children}
      </D.Content>
    </D.Portal>
  );
}
