import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export const buttonStyles = cva(
  'inline-flex items-center justify-center gap-2 rounded-full text-center font-semibold whitespace-nowrap [html:not([lang=en])_&]:py-1 [html:not([lang=en])_&]:leading-snug [html:not([lang=en])_&]:whitespace-normal transition-[background,color,box-shadow,transform] duration-150 active:scale-[.98] disabled:opacity-50 disabled:active:scale-100 [&_svg]:size-[1.15em] [&_svg]:shrink-0 no-underline',
  {
    variants: {
      variant: {
        primary: 'bg-accent text-on-accent hover:bg-accent-strong shadow-soft',
        outline: 'border border-line bg-surface text-ink hover:border-accent hover:text-accent',
        soft: 'bg-tint text-ink hover:text-accent',
        ghost: 'text-ink hover:bg-tint',
        whatsapp: 'bg-[#0b7a42] text-white hover:bg-[#096536]',
        telegram: 'bg-[#12699e] text-white hover:bg-[#0e5682]',
        danger: 'border border-danger text-danger hover:bg-danger hover:text-bg',
      },
      size: { sm: 'min-h-9 px-3.5 text-[.95rem]', md: 'min-h-11 px-5 text-base', lg: 'min-h-13 px-7 text-lg', icon: 'size-11 shrink-0' },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);
export function Button({ className, variant, size, asChild, type, ...props }: ComponentProps<'button'> & VariantProps<typeof buttonStyles> & { asChild?: boolean }) {
  const Tag = asChild ? Slot.Root : 'button';
  return <Tag {...(asChild ? {} : { type: type ?? 'button' })} className={cn(buttonStyles({ variant, size }), className)} {...props} />;
}
