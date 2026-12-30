import type { Content } from './index'
import enCommon from './en/common.json'
import enHome from './en/home.json'
import enPatients from './en/patients.json'
import enDemo from './en/demo.json'
import enChat from './en/chat.json'
import enStory from './en/story.json'
import enTeam from './en/team.json'

// Annotated as Content: the build fails if the English files drift from the Icelandic structure.
const en: Content = {
  common: enCommon,
  home: enHome,
  patients: enPatients,
  demo: enDemo,
  chat: enChat,
  story: enStory,
  team: enTeam,
}

export default en
