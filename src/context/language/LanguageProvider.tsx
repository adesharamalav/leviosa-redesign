import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { content, defaultLocale, loadLocale, type Locale } from '@/data'
import { LanguageContext } from './LanguageContext'
import { LOCALE_STORAGE_KEY, readStoredLocale } from './storedLocale'

interface ReadingAnchor {
  element: Element
  top: number
}

/**
 * What the reader is looking at: the first block that starts below the header. Blocks inside
 * a GSAP pin are skipped (pinned, they don't move with the scroll).
 */
function findReadingAnchor(): ReadingAnchor | null {
  if (window.scrollY < 1) return null
  const headerBottom = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0
  for (const element of document.querySelectorAll('main :is(section, h1, h2, h3, p, li, figure)')) {
    const { top, height } = element.getBoundingClientRect()
    if (top >= window.innerHeight) return null
    if (height > 0 && top >= headerBottom && !element.closest('.pin-spacer')) return { element, top }
  }
  return null
}

/**
 * Holds the active language. Defaults to Icelandic rather than the browser language:
 * many Icelandic users run English-language browsers but expect Icelandic content.
 *
 * English is a separate chunk (data/index.ts). Switching to it waits for that chunk, then
 * switches, so the page never shows a mix; the toggle prefetches it on hover or focus.
 *
 * A switch changes the words, not the layout: header and hero copy keep the size of their
 * longest language (shared/Stable.tsx), and the block being read keeps its place on screen.
 */
export function LanguageProvider({ children }: { children: ReactNode }) {
  // main.tsx loads a stored non-default language before the first render. If that failed
  // (offline), start in Icelandic rather than with missing text.
  const [locale, setLocaleState] = useState<Locale>(() => {
    const stored = readStoredLocale()
    return content[stored] ? stored : defaultLocale
  })
  // The last language asked for wins, even if an earlier one finishes loading after it
  const requested = useRef<Locale>(locale)
  const anchor = useRef<ReadingAnchor | null>(null)

  const setLocale = useCallback((next: Locale) => {
    requested.current = next
    const apply = () => {
      anchor.current = findReadingAnchor()
      setLocaleState(next)
    }
    if (content[next]) {
      apply()
      return
    }
    loadLocale(next).then(
      () => {
        if (requested.current === next) apply()
      },
      // Offline: stay in the current language
      () => undefined,
    )
  }, [])

  // The other language's text is longer or shorter, so blocks above the reader can change
  // height. Before the new text is painted, scroll by however far the block they were reading
  // moved, so it stays exactly where it was (browsers' own scroll anchoring is not universal).
  useLayoutEffect(() => {
    const saved = anchor.current
    anchor.current = null
    if (!saved?.element.isConnected) return
    const shift = saved.element.getBoundingClientRect().top - saved.top
    if (Math.abs(shift) >= 1) window.scrollBy({ top: shift, behavior: 'instant' })
  }, [locale])

  useEffect(() => {
    // Screen readers pick pronunciation from <html lang>
    document.documentElement.lang = locale
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, locale)
    } catch {
      /* storage unavailable (private mode): language still works for the session */
    }
  }, [locale])

  const value = useMemo(() => ({ locale, setLocale, t: content[locale] ?? content.is }), [locale, setLocale])

  return <LanguageContext value={value}>{children}</LanguageContext>
}
