import { Card } from '@/components/ui/card'
import { Placeholder } from '@/components/app/shared/Placeholder'
import { Reveal } from '@/components/app/shared/Reveal'
import { SectionHeading } from '@/components/app/shared/SectionHeading'
import { useLanguage } from '@/context/language/useLanguage'

/**
 * Trust from verifiable facts instead of badges: no certification or customer logos
 * until they are confirmed (ISO 27001 / "50+ clinics" are unverified claims).
 */
export function IntegrationsSection() {
  const { t } = useLanguage()
  const integrations = t.home.integrations

  return (
    <section id="integrations" aria-labelledby="integrations-title" className="bg-lavender py-20 sm:py-28">
      <div className="container-page">
        <SectionHeading
          id="integrations-title"
          eyebrow={integrations.eyebrow}
          title={integrations.title}
          description={integrations.description}
        />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {integrations.items.map((item, index) => (
            <Reveal as="li" key={item.title} delay={index * 0.06}>
              <Card className="h-full">
                <span className="mb-4 block h-1.5 w-10 rounded-full bg-mint" aria-hidden="true" />
                <h3 className="mb-2 text-[23px]">{item.title}</h3>
                <p className="text-ink-muted">
                  {item.description} {item.placeholder && <Placeholder>{item.placeholder}</Placeholder>}
                </p>
              </Card>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
