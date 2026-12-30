import { Placeholder } from '@/components/app/shared/Placeholder'
import { Reveal } from '@/components/app/shared/Reveal'
import { SectionHeading } from '@/components/app/shared/SectionHeading'
import { useLanguage } from '@/context/language/useLanguage'

/**
 * Live "The Leviosa Journey" section: centred heading with the peach scribble, then four
 * chapters in two columns read top to bottom (as on leviosa.is/story). Numbered and marked up
 * as an ordered list, because the chapters are a sequence.
 */
export function StoryJourney() {
  const { t } = useLanguage()
  const journey = t.story.journey

  return (
    <section aria-labelledby="journey-title" className="pb-20 sm:pb-28">
      <div className="container-page">
        <SectionHeading
          id="journey-title"
          titleStart={journey.titleStart}
          titleHighlight={journey.titleHighlight}
          highlightColour="peach"
          description={journey.description}
          className="[&>p]:max-w-[640px]"
        />
        <ol className="mx-auto grid max-w-[1000px] gap-x-16 gap-y-12 md:grid-flow-col md:grid-rows-2">
          {journey.items.map((item, index) => (
            <Reveal as="li" key={item.title} delay={index * 0.08} className="border-l-2 border-mint pl-6">
              <p aria-hidden="true" className="mb-2 font-serif text-lg text-primary">
                {String(index + 1).padStart(2, '0')}
              </p>
              <h3 className="mb-3 font-sans text-[17px] font-medium text-ink">{item.title}</h3>
              <p className="leading-relaxed">
                {item.body}
                {item.emphasis && (
                  <>
                    {' '}
                    <em>{item.emphasis}</em>
                  </>
                )}
              </p>
              {item.placeholder && <Placeholder className="mt-3">{item.placeholder}</Placeholder>}
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}
