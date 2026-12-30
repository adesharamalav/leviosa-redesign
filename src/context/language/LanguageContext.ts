import { createContext } from 'react'
import type { Content, Locale } from '@/data'

export interface LanguageContextValue {
  locale: Locale
  setLocale: (locale: Locale) => void
  /** All content for the active locale, e.g. `t.home.hero.title` */
  t: Content
}

export const LanguageContext = createContext<LanguageContextValue | null>(null)
