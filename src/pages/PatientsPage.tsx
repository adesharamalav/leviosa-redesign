import { PatientFaq } from '@/components/app/PatientsPage/PatientFaq'
import { PatientsHero } from '@/components/app/PatientsPage/PatientsHero'
import { PatientWhere } from '@/components/app/PatientsPage/PatientWhere'
import { useLanguage } from '@/context/language/useLanguage'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

/**
 * Additional page: "Fyrir sjúklinga" (For patients).
 * Chosen because Support reports weekly emails from patients who can't find login/booking,
 * and the current site has no patient entry point at all (the live portal, portal.leviosa.is,
 * isn't linked anywhere). It is the destination of the header nav, router card and footer links.
 *
 * Its job is to send each patient to the right place and stop the misdirected email:
 * 1. Hero: why Leviosa's name is on the portal, and the portal login (the commonest task).
 * 2. "Who do I ask?": tasks sorted by who does them: the portal, the clinic, or (only when the
 *    portal doesn't work) Leviosa.
 * 3. FAQ, with the staff login as the way out for clinic staff who landed here.
 */
export default function PatientsPage() {
  const { t } = useLanguage()
  useDocumentTitle(t.patients.meta.title)

  return (
    <>
      <PatientsHero />
      <PatientWhere />
      <PatientFaq />
    </>
  )
}
