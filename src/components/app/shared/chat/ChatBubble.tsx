import { Link } from 'react-router'
import { ArrowRight, ExternalLink, Mail } from 'lucide-react'
import { Placeholder } from '@/components/app/shared/Placeholder'
import { isReviewMode } from '@/lib/reviewMode'
import { useLanguage } from '@/context/language/useLanguage'
import type { ChatIntent, ChatLink, ChatMessage } from '@/types/chat'

const chipClass =
  'inline-flex min-h-9 items-center gap-1.5 rounded-full border-[1.5px] border-primary bg-white px-3.5 text-sm font-medium text-primary no-underline transition-colors hover:bg-primary-soft'

type Answer = Pick<ChatIntent, 'answer' | 'list' | 'links' | 'placeholder'>

/** Looks up the text for a bot message in the active language. */
function useAnswer(intent: string): Answer {
  const { t } = useLanguage()
  const chat = t.chat
  const intents: ChatIntent[] = chat.intents
  if (intent === 'greeting') return { answer: chat.greeting.answer, list: [], links: [], placeholder: '' }
  const found = intents.find((item) => item.id === intent)
  return found ?? { answer: chat.fallback.answer, list: [], links: chat.fallback.links, placeholder: '' }
}

interface LinkChipProps {
  link: ChatLink
  onNavigate: () => void
  onLogin: () => void
}

/** Routes stay in the SPA, "#login" opens the staff-login dialog, mailto/https behave as normal links. */
function LinkChip({ link, onNavigate, onLogin }: LinkChipProps) {
  const { t } = useLanguage()
  if (link.to === '#login') {
    return (
      <button type="button" onClick={onLogin} className={chipClass}>
        {link.label}
        <ArrowRight aria-hidden="true" className="size-4" />
      </button>
    )
  }
  if (link.to.startsWith('/')) {
    return (
      <Link to={link.to} onClick={onNavigate} className={chipClass}>
        {link.label}
        <ArrowRight aria-hidden="true" className="size-4" />
      </Link>
    )
  }
  if (link.to.startsWith('mailto:')) {
    return (
      <a href={link.to} className={chipClass}>
        <Mail aria-hidden="true" className="size-4" />
        {link.label}
      </a>
    )
  }
  return (
    <a href={link.to} target="_blank" rel="noopener noreferrer" className={chipClass}>
      {link.label}
      <ExternalLink aria-hidden="true" className="size-4" />
      <span className="sr-only"> {t.chat.external}</span>
    </a>
  )
}

function BotBubble({ intent, onNavigate, onLogin }: { intent: string } & Omit<LinkChipProps, 'link'>) {
  const { t } = useLanguage()
  const { answer, list, links, placeholder } = useAnswer(intent)
  return (
    <div className="flex items-end gap-2">
      <img src="/favicon.svg" alt="" width={28} height={28} className="mb-1 size-7 shrink-0 rounded-full" />
      <div className="grid max-w-[85%] gap-2 rounded-2xl rounded-bl-md border border-border bg-white px-4 py-3 text-[15px] leading-relaxed text-ink">
        <span className="sr-only">{t.chat.bot}: </span>
        {answer.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        {list.length > 0 && (
          <ul className="grid list-disc gap-1 pl-5 marker:text-primary">
            {list.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
        {placeholder && isReviewMode && (
          <p>
            <Placeholder>{placeholder}</Placeholder>
          </p>
        )}
        {links.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-2">
            {links.map((link) => (
              <LinkChip key={link.to} link={link} onNavigate={onNavigate} onLogin={onLogin} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export function ChatBubble({ message, ...actions }: { message: ChatMessage } & Omit<LinkChipProps, 'link'>) {
  const { t } = useLanguage()
  if (message.from === 'bot') return <BotBubble intent={message.intent} {...actions} />
  return (
    <p className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-[15px] leading-relaxed break-words text-white">
      <span className="sr-only">{t.chat.you}: </span>
      {message.text}
    </p>
  )
}
