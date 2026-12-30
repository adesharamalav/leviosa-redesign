import { defaultLocale, locales, type Locale } from '@/data'

export const LOCALE_STORAGE_KEY = 'leviosa.locale'

export function readStoredLocale(): Locale {
  try {
    const stored = localStorage.getItem(LOCALE_STORAGE_KEY)
    return locales.includes(stored as Locale) ? (stored as Locale) : defaultLocale
  } catch {
    return defaultLocale
  }
}
