import isCommon from './is/common.json'
import isHome from './is/home.json'
import isPatients from './is/patients.json'
import isDemo from './is/demo.json'
import isChat from './is/chat.json'
import isStory from './is/story.json'
import isTeam from './is/team.json'
import enCommon from './en/common.json'
import enHome from './en/home.json'
import enPatients from './en/patients.json'
import enDemo from './en/demo.json'
import enChat from './en/chat.json'
import enStory from './en/story.json'
import enTeam from './en/team.json'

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

// Annotating `en` as Content makes the build fail if the English files drift from the Icelandic structure.
const en: Content = {
  common: enCommon,
  home: enHome,
  patients: enPatients,
  demo: enDemo,
  chat: enChat,
  story: enStory,
  team: enTeam,
}

export const content: Record<Locale, Content> = { is, en }
