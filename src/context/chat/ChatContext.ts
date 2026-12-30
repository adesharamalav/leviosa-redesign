import { createContext, type RefObject } from 'react'
import type { ChatMessage } from '@/types/chat'

export interface ChatContextValue {
  isOpen: boolean
  messages: ChatMessage[]
  /** True while the scripted reply is "being typed" (short delay so answers don't appear instantly). */
  isTyping: boolean
  /** Intent ids already answered, so suggestion chips can offer new questions. */
  askedIntents: ReadonlySet<string>
  open: () => void
  /** Closes the panel. Focus returns to the launcher unless `restoreFocus` is false. */
  close: (options?: { restoreFocus?: boolean }) => void
  toggle: () => void
  /** Free-text question: matched to an intent, or answered with the fallback. */
  ask: (text: string) => void
  /** Suggestion chip: shows the label as the user's message and answers that intent directly. */
  askIntent: (intent: string, label: string) => void
  restart: () => void
  launcherRef: RefObject<HTMLButtonElement | null>
}

export const ChatContext = createContext<ChatContextValue | null>(null)
