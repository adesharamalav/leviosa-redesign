import { Children, isValidElement, useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, m, useInView, useReducedMotion } from 'framer-motion'
import { cn } from '@/lib/utils'

/**
 * Magic UI "Animated List" (magicui.design/docs/components/animated-list), adapted:
 * - `m.div` instead of `motion.div` (strict LazyMotion);
 * - starts when the list scrolls into view and stops after the last item (no cycling);
 * - items grow in height as they enter, so neighbours slide instead of jumping
 *   (the `layout` prop needs Framer's larger domMax bundle, which this app doesn't load);
 * - `order` picks notification style (newest on top) or chat style (newest at the bottom).
 * With prefers-reduced-motion every item is shown at once.
 */
interface AnimatedListProps {
  children: ReactNode
  /** Milliseconds between items */
  delay?: number
  /** Milliseconds before the first item, after the list is in view */
  startDelay?: number
  order?: 'newest-first' | 'oldest-first'
  className?: string
  /** Spacing lives inside each item (not as flex gap) so a zero-height entering item takes no room */
  itemClassName?: string
}

export function AnimatedList({
  children,
  delay = 900,
  startDelay = 300,
  order = 'newest-first',
  className,
  itemClassName = 'px-1 pt-1 pb-1.5',
}: AnimatedListProps) {
  const items = Children.toArray(children)
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.4 })
  const reduceMotion = useReducedMotion()
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!inView || reduceMotion || count >= items.length) return
    const timeout = setTimeout(() => setCount((current) => current + 1), count === 0 ? startDelay : delay)
    return () => clearTimeout(timeout)
  }, [inView, reduceMotion, count, items.length, delay, startDelay])

  const shown = items.slice(0, reduceMotion ? items.length : count)
  const ordered = order === 'newest-first' ? [...shown].reverse() : shown

  return (
    <div ref={ref} className={cn('flex flex-col', className)}>
      <AnimatePresence initial={false}>
        {ordered.map((item, index) => (
          <m.div
            key={isValidElement(item) && item.key != null ? item.key : index}
            initial={{ height: 0, opacity: 0, scale: 0.9 }}
            animate={{ height: 'auto', opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 350, damping: 40 }}
            style={{ originY: order === 'newest-first' ? 0 : 1 }}
            className="w-full overflow-hidden"
          >
            <div className={itemClassName}>{item}</div>
          </m.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
