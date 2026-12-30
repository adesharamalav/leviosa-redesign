import type { ComponentProps } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { LoaderCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * shadcn/ui-style Button. `buttonVariants` can also style <Link>/<a> so links that
 * look like buttons keep link semantics (navigation vs action).
 */
export const buttonVariants = cva(
  // Pill buttons with Mark Pro Medium 15px, as on www.leviosa.is.
  // Border colour lives in each variant (not the base) so classes never conflict when
  // buttonVariants() is used directly on <Link>/<a> without tailwind-merge.
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full border-[1.5px] font-medium text-[15px] leading-none no-underline transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 [&_svg]:size-[1.15em] [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'border-transparent bg-primary text-white hover:bg-primary-hover',
        /** Outlined pill (live site's "Our Story / The Team" buttons) */
        outline: 'border-ink bg-transparent text-ink hover:bg-ink hover:text-white',
        secondary: 'border-primary bg-white text-primary hover:bg-primary-soft',
        ghost: 'border-transparent bg-transparent text-primary hover:bg-primary-soft',
        /** For use on purple or ink surfaces */
        inverse: 'border-transparent bg-white text-primary hover:bg-lavender',
        'outline-inverse': 'border-white/80 bg-transparent text-white hover:bg-white/10',
        mint: 'border-transparent bg-mint text-ink hover:bg-[#7af4d6]',
      },
      size: {
        sm: 'min-h-10 px-4',
        md: 'min-h-12 px-5',
        lg: 'min-h-12 px-6 sm:min-h-14 sm:px-7 sm:text-base',
      },
      fullWidth: { true: 'w-full' },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

export type ButtonProps = ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    /** Shows a spinner, sets aria-busy and blocks further clicks */
    loading?: boolean
  }

export function Button({
  className,
  variant,
  size,
  fullWidth,
  loading = false,
  disabled,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, size, fullWidth }), className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" />}
      {children}
    </button>
  )
}
