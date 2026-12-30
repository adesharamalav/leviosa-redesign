import type { ReactNode } from 'react'
import { m } from 'framer-motion'
import { cn } from '@/lib/utils'
import { tokens } from '@/theme/tokens'

const colours = {
  mint: 'bg-mint',
  peach: 'bg-peach',
  cyan: 'bg-cyan',
} as const

export type ScribbleColour = keyof typeof colours

interface ScribbleProps {
  children: ReactNode
  colour?: ScribbleColour
  /** Draw the hand-written squiggle on top of the pill (as on the live hero) */
  squiggle?: boolean
  /** Seconds before the pill sweeps in (e.g. to wait for words that rise in first) */
  delay?: number
}

/**
 * The live site's signature heading highlight: a coloured pill sweeps in behind a word
 * (their CSS: `fadeInBackgroundLeftToRight .7s`). Rebuilt with Framer Motion so it plays once
 * when it scrolls into view and is skipped for prefers-reduced-motion. Purely decorative:
 * the heading text is unchanged for screen readers. Text contrast on all pill colours is ≥5:1.
 */
export function Scribble({ children, colour = 'mint', squiggle = false, delay = 0.15 }: ScribbleProps) {
  return (
    <span className={cn('relative isolate inline-block whitespace-nowrap', squiggle && 'lg:mr-[1.5em]')}>
      <m.span
        aria-hidden="true"
        className={cn(
          'absolute top-[22%] -right-3 bottom-[4%] left-[35%] -z-10 origin-left rounded-full',
          // With a squiggle (desktop), the pill extends past the word so the line sits beside the text, never over it
          squiggle && 'lg:-right-[1.4em]',
          colours[colour],
        )}
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: tokens.motion.scribble, ease: tokens.motion.ease, delay }}
      />
      {children}
      {squiggle && (
        <svg
          aria-hidden="true"
          viewBox="0 0 80 28"
          className="absolute top-[34%] left-full hidden h-[0.5em] w-[1.3em] text-ink lg:block"
          fill="none"
        >
          <m.path
            d="M2 20c6-14 14-16 16-6s-6 10-2 2 12-10 14-2 4 8 10 2 10-8 14-4 6 6 22 6"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: 0.6, ease: 'easeInOut' }}
          />
        </svg>
      )}
    </span>
  )
}
