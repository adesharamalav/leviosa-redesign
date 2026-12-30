/** A link chip under a bot answer. `to` is a route ("/book-demo"), "#login", "mailto:" or an https URL. */
export interface ChatLink {
  label: string
  to: string
}

/**
 * A scripted answer. Keywords are matched against what the user types (see lib/chat/matchIntent.ts).
 * A keyword starting with "~" is weak: it only decides the answer when nothing more specific matches.
 */
export interface ChatIntent {
  id: string
  keywords: string[]
  answer: string[]
  list: string[]
  links: ChatLink[]
  /** Non-empty when the answer needs confirmation by Leviosa; rendered as a placeholder badge. */
  placeholder: string
}

/** Special answers that aren't matched from keywords. */
export type ChatSystemReply = 'greeting' | 'fallback'

/**
 * Bot messages store the intent id, not the text, so the whole conversation
 * re-renders in the other language when the user switches IS/EN.
 */
export type ChatMessage = { id: string; from: 'user'; text: string } | { id: string; from: 'bot'; intent: string }
