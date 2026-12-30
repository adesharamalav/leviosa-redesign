import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { Scribble, type ScribbleColour, type ScribbleLine } from './Scribble'

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn('mb-3 text-[15px] font-medium tracking-wide text-primary uppercase', className)}>{children}</p>
  )
}

interface SectionHeadingProps {
  id: string
  titleStart?: string
  /** The word that gets the live site's scribble highlight */
  titleHighlight?: string
  title?: string
  highlightColour?: ScribbleColour
  /** The hand-written line over the highlight (defaults by colour) */
  highlightLine?: ScribbleLine
  description?: string
  eyebrow?: string
  align?: 'center' | 'left'
  className?: string
}

/** Large Le Monde heading in brand purple with an optional scribble word, as used on every live-site section. */
export function SectionHeading({
  id,
  titleStart,
  titleHighlight,
  title,
  highlightColour = 'mint',
  highlightLine,
  description,
  eyebrow,
  align = 'center',
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn('mb-12 max-w-[760px] sm:mb-16', align === 'center' && 'mx-auto text-center', className)}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 id={id} className="text-4xl sm:text-5xl lg:text-[60px]">
        {title ?? (
          <>
            {titleStart}
            {titleHighlight && (
              <Scribble colour={highlightColour} line={highlightLine}>
                {titleHighlight}
              </Scribble>
            )}
          </>
        )}
      </h2>
      {description && (
        <p
          className={cn(
            'mt-6 text-lg leading-[1.4] text-ink sm:text-[21px]',
            align === 'center' && 'mx-auto max-w-[480px]',
          )}
        >
          {description}
        </p>
      )}
    </div>
  )
}
