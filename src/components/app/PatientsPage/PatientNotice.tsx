import { Alert } from '@/components/ui/alert'
import { Reveal } from '@/components/app/shared/Reveal'
import { useLanguage } from '@/context/language/useLanguage'

/** Sets expectations: Leviosa is the software vendor, not the clinic. This cuts misdirected support email. */
export function PatientNotice() {
  const { t } = useLanguage()
  const notice = t.patients.notice
  return (
    <section aria-label={notice.title} className="pb-16">
      <Reveal className="container-page max-w-[800px]">
        <Alert variant="info" title={notice.title}>
          {notice.body}
        </Alert>
      </Reveal>
    </section>
  )
}
