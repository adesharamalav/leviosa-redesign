import { useId, useState, type FormEvent } from 'react'
import { Send } from 'lucide-react'
import { useLanguage } from '@/context/language/useLanguage'
import { cn } from '@/lib/utils'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

type Status = 'idle' | 'submitting' | 'success'

/**
 * The live footer's "Want to be in the loop?" signup, rebuilt with a visible label, inline
 * validation, a loading state and a privacy link (missing on the live form). Mock submit only.
 */
export function NewsletterForm() {
  const { t } = useLanguage()
  const n = t.common.footer.newsletter
  const id = useId()
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string>()
  const [status, setStatus] = useState<Status>('idle')

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const value = email.trim()
    if (!value) return setError(n.errorRequired)
    if (!EMAIL.test(value)) return setError(n.errorInvalid)
    setStatus('submitting')
    await new Promise((resolve) => setTimeout(resolve, 900))
    setStatus('success')
  }

  if (status === 'success') {
    return (
      <p role="status" className="rounded-md bg-white/10 p-4 font-medium text-white">
        {n.success}
      </p>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-2">
      <label htmlFor={id} className="text-sm text-white/85">
        {n.label}
      </label>
      <div className="flex items-end gap-3">
        <input
          id={id}
          type="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            setError(undefined)
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-help${error ? ` ${id}-error` : ''}`}
          className={cn(
            'min-h-11 w-full border-0 border-b-[1.5px] border-white/80 bg-transparent px-0 text-white placeholder:text-white/60 focus-visible:border-white focus-visible:outline-offset-4',
            error && 'border-peach',
          )}
        />
        <button
          type="submit"
          disabled={status === 'submitting'}
          className="grid size-11 shrink-0 place-items-center rounded-full border-[1.5px] border-white text-white transition-colors hover:bg-white hover:text-primary disabled:opacity-60"
        >
          <Send className="size-5" aria-hidden="true" />
          <span className="sr-only">{status === 'submitting' ? n.submitting : n.submit}</span>
        </button>
      </div>
      {error && (
        <p id={`${id}-error`} className="text-sm font-medium text-peach">
          {error}
        </p>
      )}
      <p id={`${id}-help`} className="text-xs text-white/80">
        {n.privacy}{' '}
        <a href={n.privacyHref} className="text-white underline underline-offset-2">
          {n.privacyLink}
        </a>
      </p>
    </form>
  )
}
