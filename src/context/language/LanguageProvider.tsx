import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { content, defaultLocale, loadLocale, type Locale } from '@/data'
import { LanguageContext } from './LanguageContext'
import { LOCALE_STORAGE_KEY, readStoredLocale } from './storedLocale'

/**
 * Holds the active language. Defaults to Icelandic rather than the browser language:
 * many Icelandic users run English-language browsers but expect Icelandic content.
 *
 * English is a separate chunk (data/index.ts). Switching to it waits for that chunk, then
 * switches, so the page never shows a mix; the toggle prefetches it on hover or focus.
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

  const setLocale = useCallback((next: Locale) => {
    requested.current = next
    if (content[next]) {
      setLocaleState(next)
      return
    }
    loadLocale(next).then(
      () => {
        if (requested.current === next) setLocaleState(next)
      },
      // Offline: stay in the current language
      () => undefined,
    )
  }, [])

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
