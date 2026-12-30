import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, m } from 'framer-motion'
import { RotateCcw, SendHorizontal, X } from 'lucide-react'
import { useChat } from '@/context/chat/useChat'
import { useLanguage } from '@/context/language/useLanguage'
import { useLoginDialog } from '@/context/login-dialog/useLoginDialog'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { tokens } from '@/theme/tokens'
import { ChatBubble } from './ChatBubble'

const iconButton =
  'grid size-10 shrink-0 place-items-center rounded-full text-white transition-colors hover:bg-white/15 [&_svg]:size-5'

/**
 * Chat panel. Desktop: a non-modal window above the launcher, so the page stays usable.
 * Small screens: full screen, and the page behind is made `inert` so focus can't get lost behind it.
 * Rendered in a portal after #root so the tab order runs launcher → panel.
 */
export function ChatPanel() {
  const { isOpen, messages, isTyping, askedIntents, close, ask, askIntent, restart } = useChat()
  const { open: openLogin } = useLoginDialog()
  const { t } = useLanguage()
  const c = t.chat
  const isSmall = useMediaQuery('(max-width: 639px)')
  const isTouch = useMediaQuery('(pointer: coarse)')
  const [draft, setDraft] = useState('')
  const [seenCount, setSeenCount] = useState(messages.length)
  const [wasOpen, setWasOpen] = useState(isOpen)
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen)
    if (isOpen) setSeenCount(messages.length)
  }
  const panelRef = useRef<HTMLElement>(null)
  const logRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // On open, focus the input. On touch devices focus the panel instead so the keyboard doesn't pop up uninvited.
  useEffect(() => {
    if (isOpen) (isTouch ? panelRef.current : inputRef.current)?.focus()
  }, [isOpen, isTouch])

  useEffect(() => {
    if (!isOpen || !isSmall) return
    const root = document.getElementById('root')
    root?.setAttribute('inert', '')
    document.body.style.overflow = 'hidden'
    return () => {
      root?.removeAttribute('inert')
      document.body.style.overflow = ''
    }
  }, [isOpen, isSmall])

  // Keep the latest message in view
  useEffect(() => {
    const log = logRef.current
    if (log) log.scrollTop = log.scrollHeight
  }, [messages, isTyping, isOpen])

  // Chips disappear once used and the send button disables while empty, so focus goes back to a stable place.
  const refocus = () => (isTouch ? panelRef.current : inputRef.current)?.focus()

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!draft.trim() || isTyping) return
    ask(draft)
    setDraft('')
    refocus()
  }

  const onSuggestion = (intent: string, label: string) => {
    askIntent(intent, label)
    refocus()
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.stopPropagation()
      close()
    }
  }

  // On small screens the panel covers the page, so following a link closes it first.
  const onNavigate = () => {
    if (isSmall) close()
  }
  const onLogin = () => {
    if (!isSmall) return openLogin()
    close()
    // After focus is back on the launcher, so the login dialog returns focus there when it closes
    setTimeout(openLogin, 0)
  }

  const fresh = c.suggestions.filter((suggestion) => !askedIntents.has(suggestion.intent))
  const suggestions = (fresh.length > 0 ? fresh : c.suggestions).slice(0, 3)

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <m.section
          ref={panelRef}
          id="chat-panel"
          role="dialog"
          aria-modal={isSmall}
          aria-labelledby="chat-title"
          aria-describedby="chat-disclaimer"
          tabIndex={-1}
          onKeyDown={onKeyDown}
          initial={{ opacity: 0, y: 16, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.97 }}
          transition={{ duration: 0.2, ease: tokens.motion.ease }}
          style={{ transformOrigin: 'bottom right' }}
          className="fixed inset-0 z-50 flex flex-col bg-surface-alt outline-none sm:inset-auto sm:right-6 sm:bottom-24 sm:h-[min(560px,calc(100dvh-11rem))] sm:w-[400px] sm:overflow-hidden sm:rounded-xl sm:border sm:border-border sm:shadow-[0_16px_48px_rgba(30,20,60,0.22)]"
        >
          <header className="surface-dark flex items-center gap-3 bg-primary py-3 pr-2 pl-4 text-white">
            <img
              src="/favicon.svg"
              alt=""
              width={36}
              height={36}
              className="size-9 rounded-full ring-2 ring-white/30"
            />
            <div className="min-w-0 flex-1">
              <h2 id="chat-title" className="font-sans text-base leading-tight font-medium tracking-normal text-white">
                {c.header.title}
              </h2>
              <p className="flex items-center gap-1.5 text-[13px] text-white/85">
                <span aria-hidden="true" className="size-2 rounded-full bg-mint" />
                {c.header.subtitle}
              </p>
            </div>
            <button type="button" onClick={restart} aria-label={c.header.restart} className={iconButton}>
              <RotateCcw aria-hidden="true" />
            </button>
            <button type="button" onClick={() => close()} aria-label={c.header.close} className={iconButton}>
              <X aria-hidden="true" />
            </button>
          </header>

          <div
            ref={logRef}
            role="log"
            aria-label={c.logLabel}
            className="grid flex-1 content-start gap-3 overflow-y-auto overscroll-contain px-4 py-5"
          >
            {messages.map((message, index) => (
              <m.div
                key={message.id}
                // Messages already there when the panel opened appear at once; new ones slide in
                initial={index < seenCount ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: tokens.motion.ease }}
              >
                <ChatBubble message={message} onNavigate={onNavigate} onLogin={onLogin} />
              </m.div>
            ))}
            {isTyping && (
              <div className="flex items-end gap-2">
                <img src="/favicon.svg" alt="" width={28} height={28} className="mb-1 size-7 rounded-full" />
                <span className="flex gap-1 rounded-2xl rounded-bl-md border border-border bg-white px-4 py-3.5">
                  {[0, 1, 2].map((dot) => (
                    <span
                      key={dot}
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-primary/70 motion-safe:animate-pulse"
                      style={{ animationDelay: `${dot * 150}ms` }}
                    />
                  ))}
                  <span className="sr-only">{c.typing}</span>
                </span>
              </div>
            )}
          </div>

          <div className="border-t border-border bg-white px-4 pt-3 pb-3">
            {!isTyping && (
              <div role="group" aria-label={c.suggestionsLabel} className="mb-3 flex flex-wrap gap-2">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion.intent}
                    type="button"
                    onClick={() => onSuggestion(suggestion.intent, suggestion.label)}
                    className="min-h-9 rounded-full bg-primary-soft px-3.5 text-left text-sm font-medium text-primary transition-colors hover:bg-lavender"
                  >
                    {suggestion.label}
                  </button>
                ))}
              </div>
            )}
            <form onSubmit={onSubmit} className="flex items-center gap-2">
              <label htmlFor="chat-input" className="sr-only">
                {c.input.label}
              </label>
              <input
                ref={inputRef}
                id="chat-input"
                type="text"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder={c.input.placeholder}
                maxLength={300}
                autoComplete="off"
                enterKeyHint="send"
                className="min-h-11 min-w-0 flex-1 rounded-full border border-border-strong bg-white px-4 text-[15px] text-ink placeholder:text-ink-muted"
              />
              <button
                type="submit"
                aria-label={c.input.send}
                disabled={!draft.trim() || isTyping}
                className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
              >
                <SendHorizontal aria-hidden="true" className="size-5" />
              </button>
            </form>
            <p id="chat-disclaimer" className="mt-2 text-xs leading-snug text-ink-muted">
              {c.disclaimer}
            </p>
          </div>
        </m.section>
      )}
    </AnimatePresence>,
    document.body,
  )
}
