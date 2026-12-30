import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { content } from '@/data'
import { loadChatMatcher } from '@/lib/chat/loadChatMatcher'
import type { ChatMessage } from '@/types/chat'
import { ChatContext } from './ChatContext'

const STORAGE_KEY = 'leviosa.chat'
const REPLY_DELAY_MS = 600
const MAX_LENGTH = 300

const knownIntents = new Set(content.is.chat.intents.map((intent) => intent.id))

let counter = 0
const nextId = () => `msg-${Date.now().toString(36)}-${(counter++).toString(36)}`
const greeting = (): ChatMessage[] => [{ id: nextId(), from: 'bot', intent: 'greeting' }]

/** The conversation survives page changes and reloads within the tab (sessionStorage), never longer. */
function loadMessages(): ChatMessage[] {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? 'null') as ChatMessage[] | null
    if (Array.isArray(saved) && saved.length > 0) return saved
  } catch {
    // Ignore unreadable drafts
  }
  return greeting()
}

export function ChatProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>(loadMessages)
  const [isTyping, setIsTyping] = useState(false)
  const launcherRef = useRef<HTMLButtonElement | null>(null)
  const replyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages))
    } catch {
      // Storage full or blocked: the chat still works, it just isn't kept
    }
  }, [messages])

  useEffect(() => () => clearTimeout(replyTimer.current), [])

  const reply = useCallback((userText: string, intent: string) => {
    setMessages((current) => [...current, { id: nextId(), from: 'user', text: userText }])
    setIsTyping(true)
    clearTimeout(replyTimer.current)
    replyTimer.current = setTimeout(() => {
      setMessages((current) => [...current, { id: nextId(), from: 'bot', intent }])
      setIsTyping(false)
    }, REPLY_DELAY_MS)
  }, [])

  const ask = useCallback(
    (text: string) => {
      const question = text.trim().slice(0, MAX_LENGTH)
      if (!question) return
      // The matcher is a separate chunk, normally already fetched with the panel
      void loadChatMatcher()
        .then(
          ({ matchQuestion }) => matchQuestion(question) ?? 'fallback',
          () => 'fallback',
        )
        .then((intent) => reply(question, intent))
    },
    [reply],
  )

  const askIntent = useCallback(
    (intent: string, label: string) => reply(label, knownIntents.has(intent) ? intent : 'fallback'),
    [reply],
  )

  const restart = useCallback(() => {
    clearTimeout(replyTimer.current)
    setIsTyping(false)
    setMessages(greeting())
  }, [])

  const open = useCallback(() => setIsOpen(true), [])

  const close = useCallback(({ restoreFocus = true }: { restoreFocus?: boolean } = {}) => {
    setIsOpen(false)
    if (restoreFocus) setTimeout(() => launcherRef.current?.focus(), 0)
  }, [])

  const toggle = useCallback(() => setIsOpen((value) => !value), [])

  const askedIntents = useMemo(
    () => new Set(messages.flatMap((message) => (message.from === 'bot' ? [message.intent] : []))),
    [messages],
  )

  const value = useMemo(
    () => ({ isOpen, messages, isTyping, askedIntents, open, close, toggle, ask, askIntent, restart, launcherRef }),
    [isOpen, messages, isTyping, askedIntents, open, close, toggle, ask, askIntent, restart],
  )

  return <ChatContext value={value}>{children}</ChatContext>
}
