import { useId, type ComponentProps } from 'react'
import { cn } from '@/lib/utils'

/**
 * Adapted from Magic UI "Dot Pattern" (https://magicui.design, MIT).
 * Change: kept as a static SVG <pattern>. No glow/animation variant, so it costs
 * nothing to render on older PCs.
 */
export function DotPattern({
  width = 20,
  height = 20,
  radius = 1,
  className,
  ...props
}: ComponentProps<'svg'> & { width?: number; height?: number; radius?: number }) {
  const id = useId()
  return (
    <svg aria-hidden="true" className={cn('pointer-events-none absolute inset-0 h-full w-full', className)} {...props}>
      <defs>
        <pattern id={id} width={width} height={height} patternUnits="userSpaceOnUse">
          <circle cx={width / 2} cy={height / 2} r={radius} fill="currentColor" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}
