import { PageHero } from '@/components/app/shared/PageHero'
import { ReadyToImprove } from '@/components/app/shared/ReadyToImprove'
import { TeamMembers } from '@/components/app/TeamPage/TeamMembers'
import { useLanguage } from '@/context/language/useLanguage'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

/** Copy of leviosa.is/team (same sections and order), translated to Icelandic as the primary language. */
export default function TeamPage() {
  const { t } = useLanguage()
  useDocumentTitle(t.team.meta.title)

  return (
    <>
      <PageHero id="team-title" copy={(content) => content.team.hero} />
      <TeamMembers />
      <ReadyToImprove />
    </>
  )
}
