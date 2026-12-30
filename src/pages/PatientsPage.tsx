import { PatientFaq } from '@/components/app/PatientsPage/PatientFaq'
import { PatientHelp } from '@/components/app/PatientsPage/PatientHelp'
import { PatientNotice } from '@/components/app/PatientsPage/PatientNotice'
import { PatientsHero } from '@/components/app/PatientsPage/PatientsHero'
import { PatientTasks } from '@/components/app/PatientsPage/PatientTasks'
import { useLanguage } from '@/context/language/useLanguage'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

/**
 * Additional page: "Fyrir sjúklinga" (For patients).
 * Chosen because Support reports weekly emails from patients who can't find login/booking,
 * and the current site has no patient entry point at all (the live portal, portal.leviosa.is,
 * isn't linked anywhere). It is the destination of the utility bar, router card and footer links.
 */
export default function PatientsPage() {
  const { t } = useLanguage()
  useDocumentTitle(t.patients.meta.title)

  return (
    <>
      <PatientsHero />
      <PatientTasks />
      <PatientNotice />
      <PatientFaq />
      <PatientHelp />
    </>
  )
}
