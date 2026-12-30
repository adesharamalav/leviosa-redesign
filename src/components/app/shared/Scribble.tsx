import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { m } from 'framer-motion'
import { trackScribbleLine } from '@/lib/scrollDraw'
import { cn } from '@/lib/utils'
import { tokens } from '@/theme/tokens'
import { useIsGhost } from './ghostCopy'

const colours = {
  mint: 'bg-mint',
  peach: 'bg-peach',
  cyan: 'bg-cyan',
} as const

export type ScribbleColour = keyof typeof colours

/**
 * The live site's three hand-written lines (its /image/scribbles/*.svg, copied to
 * public/brand/scribbles): images, so they're cached once and stay out of the JS bundle.
 */
const lines = {
  /** A big loop, then a long tail ("Scribble-writing") */
  loop: { src: '/brand/scribbles/scribble-1.svg', width: 144, height: 71 },
  /** A crossed stroke, then waves ("scribble-writing-2") */
  cross: { src: '/brand/scribbles/scribble-2.svg', width: 338, height: 150 },
  /** A curl, then a long tail ("scribble-writing-3") */
  curl: { src: '/brand/scribbles/scribble-3.svg', width: 347, height: 150 },
} as const

export type ScribbleLine = keyof typeof lines

// Unless chosen: the live pairings (hero mint with the crossed line, key features peach with
// the curl), and the loop for cyan
const defaultLines: Record<ScribbleColour, ScribbleLine> = { mint: 'cross', peach: 'curl', cyan: 'loop' }

interface ScribbleProps {
  children: ReactNode
  colour?: ScribbleColour
  /** Which hand-written line goes over the pill */
  line?: ScribbleLine
  /** Seconds before the pill sweeps in (e.g. to wait for words that rise in first) */
  delay?: number
}

/**
 * The live site's signature heading highlight: a small coloured pill tucked under the
 * bottom-right corner of a word, with a dark hand-written line across it. As on the live site
 * (`.scribble-block`: a fixed 130 × 62 px pill, `bottom: -31px`, its line `width: 110%`), the
 * pill is a set size rather than the word's width and hangs below the baseline, so it only
 * touches the foot of the last letters and the word stays clear to read. Both sit behind the
 * letters and are purely decorative: the heading text is unchanged for screen readers.
 *
 * The pill sweeps in once when it scrolls into view (their `fadeInBackgroundLeftToRight .7s`);
 * the line is written with the scroll (lib/scrollDraw.ts). Reduced motion shows both still.
 *
 * Where the pill reaches past the word (right and below) that room is reserved as margin, so
 * the next word, the next line or the paragraph under the heading never runs into it. Sizes are
 * in em, so it keeps its proportions on every heading size.
 */
export function Scribble({ children, colour = 'mint', line, delay = 0.15 }: ScribbleProps) {
  const lineRef = useRef<HTMLImageElement>(null)
  const art = lines[line ?? defaultLines[colour]]
  const ghost = useIsGhost()

  useLayoutEffect(() => {
    const element = lineRef.current
    if (!element) return
    return trackScribbleLine(element)
  }, [art, ghost])

  const box = 'relative isolate mr-[0.55em] mb-[0.55em] inline-block whitespace-nowrap'
  // In <Stable>'s hidden copy only the room it takes matters
  if (ghost) return <span className={box}>{children}</span>

  return (
    <span className={box}>
      {children}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-[0.55em] -bottom-[0.62em] -z-10 h-[1em] w-[2.1em]"
      >
        <m.span
          className={cn('absolute inset-0 origin-left rounded-full', colours[colour])}
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: tokens.motion.scribble, ease: tokens.motion.ease, delay }}
        />
        <img
          ref={lineRef}
          src={art.src}
          alt=""
          width={art.width}
          height={art.height}
          loading="lazy"
          decoding="async"
          draggable={false}
          // Like the live site: the pill's height, 10 % wider, right ends together
          className="scribble-line absolute top-0 right-0 h-full w-[110%] max-w-none select-none"
        />
      </span>
    </span>
  )
}
