import { StoryJourney } from '@/components/app/OurStoryPage/StoryJourney'
import { PageHero } from '@/components/app/shared/PageHero'
import { ReadyToImprove } from '@/components/app/shared/ReadyToImprove'
import { useLanguage } from '@/context/language/useLanguage'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

/** Copy of leviosa.is/story (same sections and order), translated to Icelandic as the primary language. */
export default function OurStoryPage() {
  const { t } = useLanguage()
  useDocumentTitle(t.story.meta.title)

  return (
    <>
      <PageHero id="story-title" copy={(content) => content.story.hero} />
      <StoryJourney />
      <ReadyToImprove />
    </>
  )
}
