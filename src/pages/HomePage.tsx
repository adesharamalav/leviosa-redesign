import { AudienceRouter } from '@/components/app/HomePage/AudienceRouter'
import { HeroSection } from '@/components/app/HomePage/HeroSection'
import { KeyFeatures } from '@/components/app/HomePage/KeyFeatures'
import { lazySection } from '@/lib/lazySection'
import { useLanguage } from '@/context/language/useLanguage'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

// Below the fold: each is its own chunk and renders when near the viewport or when the browser
// is idle (lib/deferredSections.ts). Placeholders are about each section's measured height,
// phones first, then 1024 px and up; the lavender ones keep their background.
const MandateSection = lazySection(
  () => import('@/components/app/HomePage/MandateSection').then((module) => ({ default: module.MandateSection })),
  'min-h-[850px] lg:min-h-[540px]',
)
const RolesSection = lazySection(
  () => import('@/components/app/HomePage/RolesSection').then((module) => ({ default: module.RolesSection })),
  'min-h-[1800px] bg-lavender lg:min-h-[1500px]',
)
const WorkflowJourney = lazySection(
  () =>
    import('@/components/app/HomePage/journey/WorkflowJourney').then((module) => ({
      default: module.WorkflowJourney,
    })),
  'min-h-[7500px] lg:min-h-[4700px]',
)
const IntegrationsSection = lazySection(
  () =>
    import('@/components/app/HomePage/IntegrationsSection').then((module) => ({
      default: module.IntegrationsSection,
    })),
  'min-h-[1360px] bg-lavender lg:min-h-[1200px]',
)
const HistoryFounders = lazySection(
  () => import('@/components/app/HomePage/HistoryFounders').then((module) => ({ default: module.HistoryFounders })),
  'min-h-[860px] lg:min-h-[660px]',
)
const MediaPublications = lazySection(
  () => import('@/components/app/HomePage/MediaPublications').then((module) => ({ default: module.MediaPublications })),
  'min-h-[900px] bg-lavender lg:min-h-[980px]',
)
const ReadyToImprove = lazySection(
  () => import('@/components/app/shared/ReadyToImprove').then((module) => ({ default: module.ReadyToImprove })),
  'min-h-[490px] lg:min-h-[420px]',
)

/**
 * Keeps every section of the live www.leviosa.is home page, in its original order and look
 * (hero → key features → patient flow → history & founders → media → "ready to improve"),
 * and inserts what the brief found missing:
 *  + AudienceRouter    patients and clinic staff can leave in one click (Support)
 *  + MandateSection    the Dec 2026 mandatory-records opportunity (Business)
 *  + RolesSection      each role's own screen; managers and reception open first (Sales)
 *  + Integrations      national systems, factual trust instead of unverified badges
 * and replaces one:
 *  ~ WorkflowJourney   the live six-step patient flow becomes all nine workflows, booking to follow-up
 *
 * The hero, the router and key features (which can reach the first screen on tall displays)
 * ship with the page; everything after them is deferred.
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
      <RolesSection />
      <WorkflowJourney />
      <IntegrationsSection />
      <HistoryFounders />
      <MediaPublications />
      <ReadyToImprove />
    </>
  )
}
