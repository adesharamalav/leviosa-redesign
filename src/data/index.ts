import isCommon from './is/common.json'
import isHome from './is/home.json'
import isPatients from './is/patients.json'
import isDemo from './is/demo.json'
import isChat from './is/chat.json'
import isStory from './is/story.json'
import isTeam from './is/team.json'
// The one English file shipped with the page: header and footer copy, see `commonCopy`
import enCommon from './en/common.json'

/** Icelandic is the primary language (brief §5); English is secondary. */
export const locales = ['is', 'en'] as const
export type Locale = (typeof locales)[number]
export const defaultLocale: Locale = 'is'

const is = {
  common: isCommon,
  home: isHome,
  patients: isPatients,
  demo: isDemo,
  chat: isChat,
  story: isStory,
  team: isTeam,
}

/** The Icelandic JSON is the source of truth for the content shape. */
export type Content = typeof is

/**
 * Icelandic, the default, ships with the page. English (about 11 KB gzipped) is its own chunk,
 * fetched when someone picks it (or points at the toggle), or before the first render for a
 * returning visitor who chose it (main.tsx).
 */
export const content: { is: Content } & Partial<Record<Locale, Content>> = { is }

const loaders: Record<Exclude<Locale, 'is'>, () => Promise<{ default: Content }>> = {
  en: () => import('./en'),
}

export async function loadLocale(locale: Locale): Promise<Content> {
  const loaded = content[locale]
  if (loaded) return loaded
  const { default: module } = await loaders[locale as Exclude<Locale, 'is'>]()
  content[locale] = module
  return module
}

/**
 * Header, footer and shared labels in every language, from the first render. The header lays
 * out each label at the width of its longest language (shared/Stable.tsx), so switching
 * language never moves the toggle or the links next to it, even before English has loaded.
 * About 1.7 KB gzipped; the English chunk shares this file instead of shipping it twice.
 */
export const commonCopy = { is: isCommon, en: enCommon } satisfies Record<Locale, Content['common']>
