import { Button } from '@/components/ui/button'
import { useLanguage } from '@/context/language/useLanguage'
import { useLoginDialog } from '@/context/login-dialog/useLoginDialog'

export function PatientHelp() {
  const { t } = useLanguage()
  const { open } = useLoginDialog()
  const help = t.patients.help
  return (
    <section aria-labelledby="help-title" className="py-16">
      <div className="container-page max-w-[800px]">
        <h2 id="help-title" className="mb-3 text-2xl font-bold">
          {help.title}
        </h2>
        <p className="mb-4 text-ink-muted">
          {help.body}{' '}
          <a href={`mailto:${help.email}`} className="font-semibold text-primary">
            {help.email}
          </a>
        </p>
        <p className="flex flex-wrap items-center gap-2 text-ink-muted">
          {help.staffPrompt}
          <Button variant="ghost" size="sm" onClick={open}>
            {help.staffCta}
          </Button>
        </p>
      </div>
    </section>
  )
}
