import { useEffect, useRef, useState } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'
import { cn } from '@/lib/utils'

/**
 * Magic UI "Typing Animation" (magicui.design/docs/components/typing-animation), adapted:
 * - a plain <span> (it only needs Framer's useInView, no motion element);
 * - one string, typed once when it scrolls into view: the multi-word delete/loop mode is removed;
 * - the caret only shows while typing and doesn't blink, then disappears;
 * - the full text is always in the DOM for measuring: untyped characters are transparent,
 *   so the box never grows line by line and nothing around it shifts.
 * With prefers-reduced-motion the text appears complete.
 */
interface TypingAnimationProps {
  children: string
  /** Milliseconds per character */
  speed?: number
  /** Milliseconds after entering the viewport before typing starts */
  delay?: number
  className?: string
}

export function TypingAnimation({ children, speed = 28, delay = 400, className }: TypingAnimationProps) {
  const characters = Array.from(children)
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const reduceMotion = useReducedMotion()
  const [typed, setTyped] = useState(0)

  useEffect(() => {
    if (!inView || reduceMotion || typed >= characters.length) return
    const timeout = setTimeout(() => setTyped((current) => current + 1), typed === 0 ? delay : speed)
    return () => clearTimeout(timeout)
  }, [inView, reduceMotion, typed, characters.length, delay, speed])

  const shown = reduceMotion ? characters.length : typed
  const typing = !reduceMotion && inView && shown < characters.length

  return (
    <span ref={ref} className={cn('whitespace-pre-wrap', className)}>
      {characters.slice(0, shown).join('')}
      {typing && <span className="ml-px inline-block h-[1.05em] w-[2px] translate-y-[0.15em] bg-primary" />}
      <span className="text-transparent">{characters.slice(shown).join('')}</span>
    </span>
  )
}
