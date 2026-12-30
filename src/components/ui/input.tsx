import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

/** Base field styles shared by Input, Textarea and Select. Error state is driven by aria-invalid. */
export const fieldClasses =
  'w-full min-h-12 rounded-md border-[1.5px] border-border-strong bg-white px-4 text-base text-ink placeholder:text-ink-muted/80 transition-colors hover:border-ink focus-visible:border-primary focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-focus/40 aria-invalid:border-danger disabled:cursor-not-allowed disabled:bg-surface-alt disabled:opacity-70'

export function Input({ className, type = 'text', ...props }: ComponentProps<'input'>) {
  return <input type={type} className={cn(fieldClasses, className)} {...props} />
}
