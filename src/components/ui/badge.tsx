import type { ComponentProps } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

export const badgeVariants = cva(
  'inline-flex max-w-full items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold',
  {
    variants: {
      variant: {
        soft: 'bg-primary-soft text-primary',
        neutral: 'bg-surface-alt text-ink-muted',
        success: 'bg-success-soft text-success',
        danger: 'bg-danger-soft text-danger',
        /** Flags unverified or placeholder content (brief §5) */
        placeholder:
          'rounded-sm border border-dashed border-accent bg-placeholder-soft text-[0.6875rem] tracking-wide text-placeholder uppercase',
      },
    },
    defaultVariants: { variant: 'soft' },
  },
)

export type BadgeProps = ComponentProps<'span'> & VariantProps<typeof badgeVariants>

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}
