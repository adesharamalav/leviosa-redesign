import { useEffect, useId, useState, type RefObject } from 'react'
import { m, useReducedMotion } from 'framer-motion'
import { cn } from '@/lib/utils'

/**
 * Magic UI "Animated Beam" (magicui.design/docs/components/animated-beam), adapted:
 * - `m.linearGradient` instead of `motion.*` (this app runs LazyMotion in strict mode);
 * - the beam travels once when `play` turns true, instead of repeating forever
 *   (nothing on the site loops, WCAG 2.2.2), and reports arrival through `onArrive`;
 * - the path is measured only in the ResizeObserver callback, which also fires on observe.
 * With prefers-reduced-motion the full path is drawn in the end colour straight away.
 */
interface AnimatedBeamProps {
  className?: string
  containerRef: RefObject<Element | null>
  fromRef: RefObject<Element | null>
  toRef: RefObject<Element | null>
  play: boolean
  onArrive?: () => void
  curvature?: number
  delay?: number
  duration?: number
  pathColor?: string
  pathWidth?: number
  pathOpacity?: number
  gradientStartColor?: string
  gradientStopColor?: string
}

export function AnimatedBeam({
  className,
  containerRef,
  fromRef,
  toRef,
  play,
  onArrive,
  curvature = 0,
  delay = 0,
  duration = 1.4,
  pathColor = 'currentColor',
  pathWidth = 2,
  pathOpacity = 0.2,
  gradientStartColor = '#46efc8',
  gradientStopColor = '#4e00dd',
}: AnimatedBeamProps) {
  const id = useId()
  const reduceMotion = useReducedMotion()
  const [geometry, setGeometry] = useState({ d: '', width: 0, height: 0 })

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const observer = new ResizeObserver(() => {
      if (!fromRef.current || !toRef.current) return
      const box = container.getBoundingClientRect()
      const a = fromRef.current.getBoundingClientRect()
      const b = toRef.current.getBoundingClientRect()
      const startX = a.right - box.left
      const startY = a.top - box.top + a.height / 2
      const endX = b.left - box.left
      const endY = b.top - box.top + b.height / 2
      setGeometry({
        d: `M ${startX},${startY} Q ${(startX + endX) / 2},${startY - curvature} ${endX},${endY}`,
        width: box.width,
        height: box.height,
      })
    })
    observer.observe(container)
    return () => observer.disconnect()
  }, [containerRef, fromRef, toRef, curvature])

  return (
    <svg
      aria-hidden="true"
      fill="none"
      width={geometry.width}
      height={geometry.height}
      viewBox={`0 0 ${geometry.width} ${geometry.height}`}
      className={cn('pointer-events-none absolute top-0 left-0', className)}
    >
      <path
        d={geometry.d}
        stroke={reduceMotion ? gradientStopColor : pathColor}
        strokeWidth={pathWidth}
        strokeOpacity={reduceMotion ? 0.6 : pathOpacity}
        strokeLinecap="round"
      />
      {!reduceMotion && (
        <>
          <path d={geometry.d} strokeWidth={pathWidth} stroke={`url(#${id})`} strokeLinecap="round" />
          <defs>
            <m.linearGradient
              id={id}
              gradientUnits="userSpaceOnUse"
              initial={{ x1: '0%', x2: '0%', y1: '0%', y2: '0%' }}
              animate={play ? { x1: ['10%', '110%'], x2: ['0%', '100%'], y1: '0%', y2: '0%' } : undefined}
              transition={{ delay, duration, ease: [0.16, 1, 0.3, 1] }}
              onAnimationComplete={() => onArrive?.()}
            >
              <stop stopColor={gradientStartColor} stopOpacity="0" />
              <stop stopColor={gradientStartColor} />
              <stop offset="32.5%" stopColor={gradientStopColor} />
              <stop offset="100%" stopColor={gradientStopColor} stopOpacity="0" />
            </m.linearGradient>
          </defs>
        </>
      )}
    </svg>
  )
}
