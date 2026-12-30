import { useRef, useState, type KeyboardEvent } from 'react'
import { Link } from 'react-router'
import { m } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { FeatureCard } from '@/components/app/shared/FeatureCard'
import { SectionHeading } from '@/components/app/shared/SectionHeading'
import { useLanguage } from '@/context/language/useLanguage'
import { fadeUp, staggerChildren } from '@/lib/motion'
import { cn } from '@/lib/utils'

/**
 * Sales: "The people who choose the system are clinic managers and secretaries."
 * So the default tab leads with calendar, invoicing and insurer claims.
 * Implements the WAI-ARIA APG Tabs pattern: arrow keys/Home/End move between tabs,
 * Tab moves into the panel.
 */
export function RoleTabs() {
  const { t } = useLanguage()
  const roles = t.home.roles
  const [activeId, setActiveId] = useState(roles.tabs[0].id)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  const select = (index: number) => {
    const tab = roles.tabs[index]
    setActiveId(tab.id)
    tabRefs.current[index]?.focus()
  }

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const last = roles.tabs.length - 1
    const next = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    select(next)
  }

  return (
    <section id="roles" aria-labelledby="roles-title" className="bg-lavender py-20 sm:py-28">
      <div className="container-page">
        <SectionHeading id="roles-title" eyebrow={roles.eyebrow} title={roles.title} description={roles.description} />

        <div className="flex justify-center">
          <div
            role="tablist"
            aria-label={roles.tabsLabel}
            className="mb-10 inline-flex flex-wrap justify-center gap-1 rounded-full bg-white p-1.5 shadow-card"
          >
            {roles.tabs.map((tab, index) => {
              const selected = tab.id === activeId
              return (
                <button
                  key={tab.id}
                  ref={(element) => {
                    tabRefs.current[index] = element
                  }}
                  role="tab"
                  id={`tab-${tab.id}`}
                  aria-selected={selected}
                  aria-controls={`panel-${tab.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActiveId(tab.id)}
                  onKeyDown={(event) => onKeyDown(event, index)}
                  className={cn(
                    'min-h-11 rounded-full px-5 text-[15px] font-medium transition-colors duration-150',
                    selected ? 'bg-primary text-white' : 'text-ink hover:bg-primary-soft hover:text-primary',
                  )}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>
        </div>

        {roles.tabs.map((tab) => (
          <div
            key={tab.id}
            role="tabpanel"
            id={`panel-${tab.id}`}
            aria-labelledby={`tab-${tab.id}`}
            tabIndex={0}
            hidden={tab.id !== activeId}
          >
            {tab.id === activeId && (
              <m.ul
                className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
                variants={staggerChildren(0.05)}
                initial="hidden"
                animate="show"
              >
                {tab.features.map((feature) => (
                  <m.li key={feature.title} variants={fadeUp}>
                    <FeatureCard {...feature} />
                  </m.li>
                ))}
              </m.ul>
            )}
            {tab.cta && (
              <div className="mt-8 flex justify-center">
                <Link to={tab.cta.to} className={buttonVariants({ variant: 'outline' })}>
                  {tab.cta.label}
                  <ArrowRight aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
