import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { content, defaultLocale, locales, type Locale } from '@/data'
import { LanguageContext } from './LanguageContext'

const STORAGE_KEY = 'leviosa.locale'

function readStoredLocale(): Locale {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return locales.includes(stored as Locale) ? (stored as Locale) : defaultLocale
  } catch {
    return defaultLocale
  }
}

/**
 * Holds the active language. Defaults to Icelandic rather than the browser language:
 * many Icelandic users run English-language browsers but expect Icelandic content.
 */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(readStoredLocale)

  useEffect(() => {
    // Screen readers pick pronunciation from <html lang>
    document.documentElement.lang = locale
    try {
      localStorage.setItem(STORAGE_KEY, locale)
    } catch {
      /* storage unavailable (private mode): language still works for the session */
    }
  }, [locale])

  const value = useMemo(() => ({ locale, setLocale, t: content[locale] }), [locale])

  return <LanguageContext value={value}>{children}</LanguageContext>
}
