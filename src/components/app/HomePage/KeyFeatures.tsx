import { FeatureCard } from '@/components/app/shared/FeatureCard'
import { Reveal } from '@/components/app/shared/Reveal'
import { SectionHeading } from '@/components/app/shared/SectionHeading'
import { useLanguage } from '@/context/language/useLanguage'

/** Live "Key features and benefits" section: same layout and icons, translated to Icelandic. */
export function KeyFeatures() {
  const { t } = useLanguage()
  const kf = t.home.keyFeatures

  return (
    <section aria-labelledby="key-features-title" className="py-20 sm:py-28">
      <div className="container-page">
        <SectionHeading
          id="key-features-title"
          titleStart={kf.titleStart}
          titleHighlight={kf.titleHighlight}
          highlightColour="peach"
          description={kf.description}
        />
        <ul className="mx-auto grid max-w-[960px] gap-x-16 gap-y-12 md:grid-cols-2">
          {kf.items.map((item, index) => (
            <Reveal as="li" key={item.title} delay={(index % 2) * 0.08}>
              <FeatureCard variant="plain" imageSrc={item.icon} title={item.title} description={item.description} />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
