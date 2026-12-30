import type { ReactNode } from 'react'
import { content, locales, type Content } from '@/data'
import { useLanguage } from '@/context/language/useLanguage'
import { cn } from '@/lib/utils'
import { GhostContext } from './ghostCopy'

interface StableOptions {
  /** The text (or markup) from one language's copy */
  render: (copy: Content) => ReactNode
  /** Other versions to make room for in every language, e.g. a button's open and closed labels */
  reserve?: (copy: Content) => ReactNode[]
  /** Centre the text in the reserved box (buttons) instead of starting it at the left */
  center?: boolean
  className?: string
}

/**
 * Keeps a piece of copy the same size in every language, so switching language changes the
 * words but moves nothing around them: the toggle stays under the pointer, the hero's buttons
 * stay put.
 *
 * Every language's version is laid out in one grid cell, and the cell takes the size of the
 * largest; only the current one is visible. The others are `visibility: hidden` and
 * aria-hidden (not read out, not found by find-in-page) and carry their own `lang`. Both
 * languages ship with the page (data/index.ts), so this holds from the first switch.
 */
export function Stable({ render, reserve, center, className }: StableOptions) {
  const { locale, t } = useLanguage()
  const ghosts = locales.flatMap((other) => {
    const versions = [...(other === locale ? [] : [render(content[other])]), ...(reserve?.(content[other]) ?? [])]
    return versions.map((version, index) => ({ key: `${other}-${index}`, lang: other, version }))
  })

  return (
    <span className={cn('grid', center && 'justify-items-center', className)}>
      <span className="[grid-area:1/1]">{render(t)}</span>
      <GhostContext value={true}>
        {ghosts.map(({ key, lang, version }) => (
          <span key={key} lang={lang} aria-hidden="true" className="invisible [grid-area:1/1]">
            {version}
          </span>
        ))}
      </GhostContext>
    </span>
  )
}
