import { AudienceRouter } from '@/components/app/HomePage/AudienceRouter'
import { HeroSection } from '@/components/app/HomePage/HeroSection'
import { HistoryFounders } from '@/components/app/HomePage/HistoryFounders'
import { IntegrationsSection } from '@/components/app/HomePage/IntegrationsSection'
import { KeyFeatures } from '@/components/app/HomePage/KeyFeatures'
import { MandateSection } from '@/components/app/HomePage/MandateSection'
import { MediaPublications } from '@/components/app/HomePage/MediaPublications'
import { WorkflowJourney } from '@/components/app/HomePage/journey/WorkflowJourney'
import { ReadyToImprove } from '@/components/app/shared/ReadyToImprove'
import { RoleTabs } from '@/components/app/HomePage/RoleTabs'
import { useLanguage } from '@/context/language/useLanguage'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

/**
 * Keeps every section of the live www.leviosa.is home page, in its original order and look
 * (hero → key features → patient flow → history & founders → media → "ready to improve"),
 * and inserts what the brief found missing:
 *  + AudienceRouter    patients and clinic staff can leave in one click (Support)
 *  + MandateSection    the Dec 2026 mandatory-records opportunity (Business)
 *  + RoleTabs          calendar, invoicing and claims first, for managers and secretaries (Sales)
 *  + Integrations      national systems, factual trust instead of unverified badges
 * and replaces one:
 *  ~ WorkflowJourney   the live six-step patient flow becomes all nine workflows, booking to follow-up
 */
export default function HomePage() {
  const { t } = useLanguage()
  useDocumentTitle(t.home.meta.title)

  return (
    <>
      <HeroSection />
      <AudienceRouter />
      <KeyFeatures />
      <MandateSection />
      <RoleTabs />
      <WorkflowJourney />
      <IntegrationsSection />
      <HistoryFounders />
      <MediaPublications />
      <ReadyToImprove />
    </>
  )
}
