import enChat from '@/data/en/chat.json'
import isChat from '@/data/is/chat.json'
import { buildKeywordIndex, matchIntent } from './matchIntent'

// Built once, when the chat is first used: keywords from both languages, merged per intent,
// so a question typed in either language matches whichever language the page is in.
const keywordIndex = buildKeywordIndex(isChat.intents, enChat.intents)

export function matchQuestion(question: string) {
  return matchIntent(question, keywordIndex)
}
