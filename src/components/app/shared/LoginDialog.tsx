import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import Dialog from '@mui/material/Dialog'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { fieldClasses } from '@/components/ui/input'
import { useLanguage } from '@/context/language/useLanguage'
import { useLoginDialog } from '@/context/login-dialog/useLoginDialog'
import { cn, format } from '@/lib/utils'
import { FormField } from './FormField'
import { MuiScope } from './MuiScope'
import { Placeholder } from './Placeholder'

const STORAGE_KEY = 'leviosa.clinicSlug'
const SLUG = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/

/** Accepts "my-clinic", "my-clinic.leviosa.is" or a pasted URL and returns the bare subdomain. */
function normalizeClinicSlug(input: string) {
  return input
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/\.leviosa\.is.*$/, '')
    .replace(/\/.*$/, '')
}

const readRemembered = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? ''
  } catch {
    return ''
  }
}

/**
 * Staff login: each clinic has its own address (clinicname.leviosa.is). Replaces the current
 * site's footer link to a staging server. MUI Dialog provides focus trap, Escape and focus return.
 */
export function LoginDialog() {
  const { isOpen, close } = useLoginDialog()
  const { t } = useLanguage()
  const l = t.common.login
  const navigate = useNavigate()
  const [value, setValue] = useState(readRemembered)
  const [error, setError] = useState<string>()

  const slug = normalizeClinicSlug(value)
  const targetUrl = `https://${slug || l.placeholder}.leviosa.is`

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!slug) return setError(l.errorRequired)
    if (!SLUG.test(slug)) return setError(l.errorInvalid)
    try {
      localStorage.setItem(STORAGE_KEY, slug)
    } catch {
      /* ignore */
    }
    window.location.assign(targetUrl)
  }

  const goToPatients = () => {
    close()
    navigate('/patients')
  }

  return (
    <MuiScope>
      <Dialog
        open={isOpen}
        onClose={close}
        aria-labelledby="login-title"
        aria-describedby="login-description"
        disableRestoreFocus
        fullWidth
        maxWidth="xs"
        slotProps={{ paper: { className: 'rounded-lg m-4' } }}
      >
        <div className="relative p-6 sm:p-8">
          <button
            type="button"
            onClick={close}
            aria-label={l.close}
            className="absolute top-3 right-3 grid size-11 place-items-center rounded-md text-ink-muted hover:bg-surface-alt hover:text-ink"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
          <h2 id="login-title" className="mb-2 pr-10 text-2xl font-bold">
            {l.title}
          </h2>
          <p id="login-description" className="mb-6 text-ink-muted">
            {l.description}
          </p>

          <form onSubmit={handleSubmit} noValidate className="grid gap-4">
            <FormField id="clinic-slug" label={l.label} hint={l.hint} error={error}>
              {(control) => (
                <div
                  className={cn(
                    fieldClasses,
                    'flex items-stretch overflow-hidden p-0 focus-within:border-primary focus-within:outline-3 focus-within:outline-offset-1 focus-within:outline-focus/40',
                    error && 'border-danger',
                  )}
                >
                  <input
                    {...control}
                    value={value}
                    onChange={(event) => {
                      setValue(event.target.value)
                      setError(undefined)
                    }}
                    placeholder={l.placeholder}
                    autoComplete="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    autoFocus
                    className="min-w-0 flex-1 bg-transparent px-3 outline-none"
                  />
                  <span
                    className="flex items-center border-l border-border bg-surface-alt px-3 text-ink-muted"
                    aria-hidden="true"
                  >
                    {l.suffix}
                  </span>
                </div>
              )}
            </FormField>
            <Button type="submit" fullWidth>
              {l.submit}
            </Button>
            <p className="text-xs text-ink-muted">
              <Placeholder>{t.common.placeholder.illustrative}</Placeholder>{' '}
              {format(l.prototypeNote, { url: targetUrl })}
            </p>
          </form>

          <div className="my-6 flex items-center gap-3 text-[0.8125rem] text-ink-muted before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
            {l.patientDivider}
          </div>
          <Button variant="secondary" fullWidth onClick={goToPatients}>
            {l.patientCta}
          </Button>
        </div>
      </Dialog>
    </MuiScope>
  )
}
