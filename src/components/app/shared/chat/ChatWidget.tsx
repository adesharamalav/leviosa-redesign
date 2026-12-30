import { lazy, Suspense, useState } from 'react'
import { AnimatePresence, m } from 'framer-motion'
import { MessageCircle, X } from 'lucide-react'
import { useChat } from '@/context/chat/useChat'
import { useLanguage } from '@/context/language/useLanguage'
import { loadChatMatcher } from '@/lib/chat/loadChatMatcher'
import { cn } from '@/lib/utils'
import { tokens } from '@/theme/tokens'

// Only the round button ships with the page. The panel and the question matcher are separate
// chunks, fetched when the visitor hovers or focuses the button (or on first click).
const loadChatPanel = () => import('./ChatPanel').then((module) => ({ default: module.ChatPanel }))
const ChatPanel = lazy(loadChatPanel)
const prefetch = () => {
  void loadChatPanel()
  void loadChatMatcher()
}

/** Bottom-right chat launcher, present on every page. */
export function ChatWidget() {
  const { isOpen, toggle, launcherRef } = useChat()
  const { t } = useLanguage()
  const [mounted, setMounted] = useState(false)
  // Stay mounted after the first open so the exit animation can run
  if (isOpen && !mounted) setMounted(true)

  return (
    <>
      <m.button
        ref={launcherRef}
        type="button"
        onClick={toggle}
        onPointerEnter={prefetch}
        onFocus={prefetch}
        aria-expanded={isOpen}
        aria-controls={isOpen ? 'chat-panel' : undefined}
        aria-label={isOpen ? t.chat.launcher.close : t.chat.launcher.open}
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.8, duration: 0.3, ease: tokens.motion.ease }}
        className={cn(
          'fixed right-4 bottom-4 z-40 grid size-14 place-items-center rounded-full bg-primary text-white ring-2 ring-white shadow-[0_8px_24px_rgba(78,0,221,0.35)] transition-colors hover:bg-primary-hover sm:right-6 sm:bottom-6',
          // On small screens the open panel is full screen and has its own close button
          isOpen && 'max-sm:hidden',
        )}
      >
        <AnimatePresence initial={false} mode="wait">
          <m.span
            key={isOpen ? 'close' : 'open'}
            initial={{ opacity: 0, rotate: -45 }}
            animate={{ opacity: 1, rotate: 0 }}
            exit={{ opacity: 0, rotate: 45 }}
            transition={{ duration: 0.15 }}
            className="grid place-items-center"
          >
            {isOpen ? (
              <X aria-hidden="true" className="size-6" />
            ) : (
              <MessageCircle aria-hidden="true" className="size-6" />
            )}
          </m.span>
        </AnimatePresence>
      </m.button>
      {mounted && (
        <Suspense fallback={null}>
          <ChatPanel />
        </Suspense>
      )}
    </>
  )
}
