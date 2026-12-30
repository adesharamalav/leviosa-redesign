import type { ReactNode } from 'react'
import { commonCopy, content, locales, type Content, type Locale } from '@/data'
import { useLanguage } from '@/context/language/useLanguage'
import { cn } from '@/lib/utils'
import { GhostContext } from './ghostCopy'

interface StableOptions<Copy> {
  /** The text (or markup) from one language's copy */
  render: (copy: Copy) => ReactNode
  /** Other versions to make room for in every language, e.g. a button's open and closed labels */
  reserve?: (copy: Copy) => ReactNode[]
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
 * aria-hidden (not read out, not found by find-in-page) and carry their own `lang`.
 *
 * Page copy in English is fetched on demand, so until it's first shown only Icelandic (usually
 * the longer text) sets the size; from then on both do. Header and footer copy (StableCommon)
 * has every language from the first render.
 */
export function Stable(props: StableOptions<Content>) {
  const { locale } = useLanguage()
  return <StableBox {...props} locale={locale} copies={content} />
}

/** <Stable> for the shared header and footer copy (`t.common`) */
export function StableCommon(props: StableOptions<Content['common']>) {
  const { locale } = useLanguage()
  return <StableBox {...props} locale={locale} copies={commonCopy} />
}

function StableBox<Copy>({
  render,
  reserve,
  center,
  className,
  locale,
  copies,
}: StableOptions<Copy> & { locale: Locale; copies: Partial<Record<Locale, Copy>> }) {
  const current = copies[locale] ?? copies.is
  const ghosts = locales.flatMap((other) => {
    const copy = copies[other]
    if (!copy) return []
    const versions = [...(other === locale ? [] : [render(copy)]), ...(reserve?.(copy) ?? [])]
    return versions.map((version, index) => ({ key: `${other}-${index}`, lang: other, version }))
  })

  return (
    <span className={cn('grid', center && 'justify-items-center', className)}>
      <span className="[grid-area:1/1]">{current && render(current)}</span>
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
