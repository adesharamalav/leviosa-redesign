import { Suspense, lazy, useRef, useState, type PointerEvent } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, m, useReducedMotion } from 'framer-motion'
import { ArrowDown, ArrowRight, Plus } from 'lucide-react'
import { Icon } from '@/components/app/shared/Icon'
import { Placeholder } from '@/components/app/shared/Placeholder'
import { useLanguage } from '@/context/language/useLanguage'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useGsapContext, useGsapKitNear } from '@/lib/gsapKit'
import { cn } from '@/lib/utils'
import { showJourneyAs } from './journey/journeyFilter'
import type { RoleScreenId } from './roles/RoleScreens'

// The drawn screens are decorative and below the fold: their own chunk, off the first paint
const RoleScreen = lazy(() => import('./roles/RoleScreens').then((module) => ({ default: module.RoleScreen })))

const tones: Record<RoleScreenId, string> = {
  managers: 'bg-mint/45',
  clinicians: 'bg-cyan',
  patients: 'bg-peach/50',
}

/**
 * "One system, shaped around each role". Buying a clinic system is a group decision: the
 * manager signs, reception lives in the calendar, clinicians reject anything slow. Each of them
 * looks for their own reason here, and Sales says managers and reception choose the system, so
 * their role is open first.
 *
 * Each role shows its own screen instead of a grid of feature cards: the same clinic-system
 * window for both staff roles ("one system"), the portal on a phone for patients. Pointing at a
 * feature lights up where it lives on that screen. The journey section below answers the other
 * question ("when, in a visit?"), and each role links into it, filtered to that role.
 *
 * First pass: the spotlight follows the scroll (GSAP ScrollTrigger), so the screen explains
 * itself before anyone thinks to hover. On wide screens the feature crossing the reading line
 * (55% of the viewport) is the one lit, while the screen stays sticky beside the list; on narrow
 * screens the screen's own passage through the viewport walks the features. Once the visitor
 * has scrolled through (either way), or opened a role, the tour ends for good and hover alone
 * drives it. Hover always wins over the tour. No pinning, nothing for reduced motion.
 *
 * Accessibility: an accordion (APG): each role is an h3 > button with aria-expanded controlling
 * a region; one role is always open. The screens are aria-hidden; the list says it all in words,
 * so pointing (mouse only) is a visual extra and nothing depends on it.
 */
export function RolesSection() {
  const { t } = useLanguage()
  const roles = t.home.roles
  const wide = useMediaQuery('(min-width: 1024px)')
  const reduceMotion = useReducedMotion()
  const [openId, setOpenId] = useState<RoleScreenId>('managers')
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const [hoverSpot, setHoverSpot] = useState<string | null>(null)
  const [tourSpot, setTourSpot] = useState<string | null>(null)
  const [tourDone, setTourDone] = useState(false)
  const spot = hoverSpot ?? (tourDone ? null : tourSpot)
  const kit = useGsapKitNear(sectionRef, !reduceMotion && !tourDone)

  const open = (id: RoleScreenId) => {
    setOpenId(id)
    setHoverSpot(null)
    setTourDone(true)
  }
  const point = (event: PointerEvent, id: string | null) => {
    if (event.pointerType !== 'touch') setHoverSpot(id)
  }

  // The first-pass tour (see above). Ending it drops the kit, which reverts these triggers
  useGsapContext(
    kit,
    sectionRef,
    ({ ScrollTrigger }, section) => {
      const list = section.querySelector<HTMLElement>('[data-feature-list]')
      if (!list || !stageRef.current) return
      const features = () => [...list.querySelectorAll<HTMLElement>('[data-feature]')]
      // Only a real pass ends the tour: features count as seen when lit by the visitor's own
      // scrolling (wheel, touch, keys), not by scroll restoration, a jump past or content loading
      // above, and half must be seen. Otherwise the tour stays armed for when they scroll back.
      const seen = new Set<string>()
      let lastInput = -Infinity
      const markInput = () => {
        lastInput = performance.now()
      }
      const inputs = ['wheel', 'touchmove', 'keydown'] as const
      inputs.forEach((type) => window.addEventListener(type, markInput, { passive: true }))
      const show = (id: string | null) => {
        if (id && performance.now() - lastInput < 1200) seen.add(id)
        setTourSpot(id)
      }
      const leave = () => {
        setTourSpot(null)
        if (seen.size >= Math.ceil(features().length / 2)) setTourDone(true)
      }
      const callbacks = { onLeave: leave, onLeaveBack: leave }

      if (wide) {
        ScrollTrigger.create({
          trigger: list,
          start: 'top 55%',
          end: 'bottom 55%',
          onUpdate: () => {
            const line = window.innerHeight * 0.55
            const current = features()
              .filter((item) => item.getBoundingClientRect().top <= line)
              .at(-1)
            show(current?.dataset.feature ?? null)
          },
          ...callbacks,
        })
      } else {
        ScrollTrigger.create({
          trigger: stageRef.current,
          start: 'top 65%',
          end: 'bottom 25%',
          onUpdate: ({ progress }) => {
            const ids = features().map((item) => item.dataset.feature ?? null)
            show(ids[Math.min(ids.length - 1, Math.floor(progress * ids.length))] ?? null)
          },
          ...callbacks,
        })
      }
      return () => inputs.forEach((type) => window.removeEventListener(type, markInput))
    },
    `${openId}-${wide}`,
  )

  const stage = (
    <div ref={stageRef} className="relative isolate px-2 py-6 sm:px-6 sm:py-10">
      <div
        aria-hidden="true"
        className={cn(
          'absolute inset-0 -z-10 rotate-3 rounded-[58%_42%_51%_49%/45%_55%_45%_55%] transition-colors duration-500',
          tones[openId],
        )}
      />
      <Suspense fallback={<div className="mx-auto aspect-[640/440] w-full max-w-[640px]" />}>
        <RoleScreen role={openId} spot={spot} />
      </Suspense>
    </div>
  )

  return (
    <section
      ref={sectionRef}
      id="roles"
      aria-labelledby="roles-title"
      className="overflow-x-clip bg-lavender py-20 sm:py-28"
    >
      <div className="container-page">
        {/* Heading and line stacked over the whole width: squeezed into the list column, the
            heading broke into three lines of two words */}
        <div className="mb-12 max-w-[760px] lg:mb-16">
          <h2 id="roles-title" className="text-4xl text-balance sm:text-5xl lg:text-[56px]">
            {roles.title}
          </h2>
          <p className="mt-5 max-w-[50ch] text-lg leading-[1.45] text-balance sm:text-[21px]">{roles.description}</p>
        </div>

        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 xl:gap-24">
          <div className="border-b border-ink/15">
            {roles.tabs.map((tab) => {
              const id = tab.id as RoleScreenId
              const isOpen = id === openId
              return (
                <div key={id} className="border-t border-ink/15">
                  <h3>
                    <button
                      type="button"
                      id={`role-${id}`}
                      aria-expanded={isOpen}
                      aria-controls={`role-panel-${id}`}
                      onClick={() => open(id)}
                      className={cn(
                        'group flex min-h-11 w-full items-center gap-4 py-5 text-left font-serif text-[26px] leading-tight transition-colors sm:text-[30px]',
                        isOpen ? 'text-primary' : 'text-ink hover:text-primary',
                      )}
                    >
                      {tab.label}
                      {/* Open: an arrow to where its screen is (beside on wide screens, below on narrow); closed: a plus */}
                      <span
                        aria-hidden="true"
                        className={cn(
                          'ml-auto grid size-10 shrink-0 place-items-center rounded-full transition-colors duration-200',
                          isOpen ? 'bg-primary text-white' : 'bg-white text-primary group-hover:bg-primary-soft',
                        )}
                      >
                        {!isOpen ? (
                          <Plus className="size-5" strokeWidth={2} />
                        ) : wide ? (
                          <ArrowRight className="size-5" strokeWidth={2} />
                        ) : (
                          <ArrowDown className="size-5" strokeWidth={2} />
                        )}
                      </span>
                    </button>
                  </h3>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <m.div
                        key="panel"
                        id={`role-panel-${id}`}
                        role="region"
                        aria-labelledby={`role-${id}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={reduceMotion ? { duration: 0 } : { duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                        // The panel above may have just closed and pulled this role up under the header
                        onAnimationComplete={(definition) => {
                          if ((definition as { height?: unknown }).height !== 'auto') return
                          const heading = document.getElementById(`role-${id}`)
                          if (heading && heading.getBoundingClientRect().top < 80)
                            heading.scrollIntoView({ block: 'start' })
                        }}
                        // Clip only the height: the lit row bleeds a little past the column on both sides
                        className="overflow-y-clip"
                      >
                        <div className="pt-1 pb-10">
                          {!wide && <div className="mb-6">{stage}</div>}

                          <ul data-feature-list className="grid gap-1.5 sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-1">
                            {tab.features.map((feature) => (
                              <li
                                key={feature.id}
                                data-feature={feature.id}
                                data-active={spot === feature.id}
                                onPointerEnter={(event) => point(event, feature.id)}
                                onPointerLeave={(event) => point(event, null)}
                                className="group/feature -mx-3 flex gap-4 rounded-xl px-3 py-4 transition-colors duration-200 hover:bg-white data-[active=true]:bg-white sm:-mx-4 sm:px-4"
                              >
                                <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-full bg-white text-primary ring-1 ring-border transition-colors duration-200 group-hover/feature:bg-primary group-hover/feature:text-white group-hover/feature:ring-primary group-data-[active=true]/feature:bg-primary group-data-[active=true]/feature:text-white group-data-[active=true]/feature:ring-primary">
                                  <Icon name={feature.icon} className="size-[18px]" strokeWidth={1.9} />
                                </span>
                                <div>
                                  <h4 className="font-serif text-[20px] leading-snug text-ink">{feature.title}</h4>
                                  <p className="mt-1 text-[15px] leading-relaxed text-ink-muted">
                                    {feature.description}{' '}
                                    {'placeholder' in feature && feature.placeholder && (
                                      <Placeholder>{feature.placeholder}</Placeholder>
                                    )}
                                  </p>
                                </div>
                              </li>
                            ))}
                          </ul>

                          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                            <a
                              href="#solution"
                              onClick={(event) => {
                                event.preventDefault()
                                showJourneyAs(tab.journeyRole)
                              }}
                              className="inline-flex min-h-11 items-center gap-2 font-medium text-primary underline decoration-primary/30 underline-offset-4 hover:decoration-primary"
                            >
                              {tab.journeyLink}
                              <ArrowDown className="size-4" aria-hidden="true" />
                            </a>
                            {tab.cta && (
                              <Link
                                to={tab.cta.to}
                                className="inline-flex min-h-11 items-center gap-2 font-medium text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
                              >
                                {tab.cta.label}
                                <ArrowRight className="size-4" aria-hidden="true" />
                              </Link>
                            )}
                          </div>
                        </div>
                      </m.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}
          </div>

          {wide && <div className="sticky top-28">{stage}</div>}
        </div>
      </div>
    </section>
  )
}
