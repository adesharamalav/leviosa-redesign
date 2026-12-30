import type { ComponentProps } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { CircleAlert, CircleCheck, Info } from 'lucide-react'
import { cn } from '@/lib/utils'

const alertVariants = cva('flex gap-3 rounded-md border p-4 text-[0.9375rem]', {
  variants: {
    variant: {
      info: 'border-primary/30 bg-primary-soft text-ink',
      error: 'border-danger/40 bg-danger-soft text-ink',
      success: 'border-success/40 bg-success-soft text-ink',
    },
  },
  defaultVariants: { variant: 'info' },
})

const icons = { info: Info, error: CircleAlert, success: CircleCheck }
const iconColor = { info: 'text-primary', error: 'text-danger', success: 'text-success' }

export type AlertProps = ComponentProps<'div'> & VariantProps<typeof alertVariants> & { title?: string }

/** Pass role="alert" only for messages that must interrupt (e.g. submit errors); default is a static note. */
export function Alert({ className, variant = 'info', title, children, ...props }: AlertProps) {
  const Icon = icons[variant ?? 'info']
  return (
    <div className={cn(alertVariants({ variant }), className)} {...props}>
      <Icon className={cn('mt-0.5 size-5 shrink-0', iconColor[variant ?? 'info'])} aria-hidden="true" />
      <div className="grid gap-1">
        {title && <p className="font-semibold">{title}</p>}
        <div className="text-ink-muted [&_a]:font-semibold [&_a]:text-primary">{children}</div>
      </div>
    </div>
  )
}
