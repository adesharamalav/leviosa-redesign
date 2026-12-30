import { Suspense, lazy, useEffect, useId, useRef, useState } from 'react'
import { m } from 'framer-motion'
import { ArrowUp, Undo2 } from 'lucide-react'
import { Scribble, type ScribbleColour, type ScribbleLine } from '@/components/app/shared/Scribble'
import { SectionHeading } from '@/components/app/shared/SectionHeading'
import { Stable } from '@/components/app/shared/Stable'
import { SplitText, Words } from '@/components/ui/split-text'
import { useLanguage } from '@/context/language/useLanguage'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { GsapKitContext, useGsapKitNear } from '@/lib/gsapKit'
import { cn, format } from '@/lib/utils'
import { JourneyLine } from './JourneyLine'
import { journeyFilterEvent } from './journeyFilter'

// The nine scenes are decorative and well below the fold, so their code is a separate chunk
// (fetched straight away, in parallel, but off the critical path of the first paint)
const JourneyScene = lazy(() => import('./JourneyScenes').then((module) => ({ default: module.JourneyScene })))

const roleKeys = ['clinician', 'reception', 'manager', 'patient'] as const
type Role = (typeof roleKeys)[number]
type Filter = Role | 'all'

const highlightColours: ScribbleColour[] = ['mint', 'peach', 'cyan']
const highlightLines: ScribbleLine[] = ['loop', 'cross', 'curl']

const stepNumber = (index: number) => String(index + 1).padStart(2, '0')
const leadingPunctuation = (text: string) => /^[^\s\p{L}\p{N}]*/u.exec(text)?.[0] ?? ''
/** What follows the highlight, minus the punctuation that moved inside it */
const hookRest = (text: string) => text.slice(leadingPunctuation(text).length).trim()

/**
 * "One visit, from booking to follow-up": the nine workflows in the order a patient meets
 * them, joined by a line that draws itself as you scroll. Replaces the earlier "patient flow"
 * section (six steps, static illustrations) because the product list has nine workflows and
 * the old section skipped the kiosk, prescriptions/requests and colleague communication.
 *
 * "Show me as" filters the list to one role's steps. They keep their numbers in the full visit
 * (reception sees 01, 03, 07, 09), so the gaps show where the other roles take over.
 *
 * Accessibility: a plain <ol> of steps with an h3 per workflow; scenes and the line are
 * decorative (aria-hidden); nothing is pinned, scroll-jacked or looping; "Show me as" is a group
 * of aria-pressed buttons (aria-controls the list) with a polite live summary of what's shown.
 * Motion: GSAP is fetched only when this section is near and never for reduced motion, in
 * which case every scene, word and the line are simply shown finished.
 */
export function WorkflowJourney() {
  const { t, locale } = useLanguage()
  const journey = t.home.journey
  const sectionRef = useRef<HTMLElement>(null)
  const pathRef = useRef<HTMLDivElement>(null)
  const filterLabelId = useId()
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const kit = useGsapKitNear(sectionRef, !reduceMotion)
  const [filter, setFilter] = useState<Filter>('all')

  const steps = journey.steps.map((step) => ({
    ...step,
    roles: step.roles.filter((role): role is Role => (roleKeys as readonly string[]).includes(role)),
  }))
  // The steps for the chosen role, each keeping its place (number) in the full visit
  const shown = steps
    .map((step, index) => ({ ...step, index }))
    .filter((step) => filter === 'all' || step.roles.includes(filter))

  // "Follow reception through one visit" (roles section): filter, scroll here and put focus on
  // the pressed role button, so keyboard and screen-reader users land where the change happened
  useEffect(() => {
    const onRequest = (event: Event) => {
      const role = (event as CustomEvent<string>).detail
      if (!(roleKeys as readonly string[]).includes(role)) return
      setFilter(role as Role)
      sectionRef.current?.scrollIntoView({ block: 'start' })
      requestAnimationFrame(() =>
        sectionRef.current?.querySelector<HTMLElement>(`[data-filter="${role}"]`)?.focus({ preventScroll: true }),
      )
    }
    window.addEventListener(journeyFilterEvent, onRequest)
    return () => window.removeEventListener(journeyFilterEvent, onRequest)
  }, [])

  return (
    <GsapKitContext value={kit}>
      <section
        ref={sectionRef}
        id="solution"
        aria-labelledby="journey-title"
        className="overflow-x-clip py-20 sm:py-28"
      >
        <div className="container-page">
          <SectionHeading
            id="journey-title"
            titleStart={journey.titleStart}
            titleHighlight={journey.titleHighlight}
            highlightColour="cyan"
            description={journey.description}
            className="mb-10 sm:mb-12"
          />

          {/* Show me as … */}
          <div className="mb-16 flex flex-col items-center gap-3 sm:mb-24">
            <div
              role="group"
              aria-labelledby={filterLabelId}
              className="flex flex-wrap items-center justify-center gap-2"
            >
              <span id={filterLabelId} className="mr-1 w-full text-center text-[15px] font-medium sm:w-auto">
                <Stable center render={(copy) => copy.home.journey.filter.label} />
              </span>
              {(['all', ...roleKeys] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  data-filter={key}
                  aria-pressed={filter === key}
                  aria-controls="journey-steps"
                  onClick={() => setFilter(key)}
                  className={cn(
                    'min-h-10 rounded-full border px-4 text-[14px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
                    filter === key
                      ? 'border-primary bg-primary text-white'
                      : 'border-border-strong bg-white text-ink hover:border-primary hover:text-primary',
                  )}
                >
                  {/* Each keeps its longest language's width, so the row doesn't reshuffle */}
                  <Stable
                    center
                    render={(copy) => (key === 'all' ? copy.home.journey.filter.all : copy.home.journey.roles[key])}
                  />
                </button>
              ))}
            </div>
            <p aria-live="polite" className="min-h-6 text-[15px] text-ink-muted">
              {filter !== 'all' &&
                format(journey.filter.summary, {
                  role: journey.roles[filter],
                  count: shown.length,
                  total: steps.length,
                })}
            </p>
          </div>

          <div ref={pathRef} className="relative">
            {/* Re-measured whenever the language or the visible steps change */}
            <JourneyLine key={`${locale}-${filter}`} containerRef={pathRef} />

            {/* Keyed by the filter: switching role fades the new set of steps in */}
            <m.ol
              key={filter}
              id="journey-steps"
              // Opacity only: a transform here would shift the nodes while the line measures them
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="relative grid gap-20 md:gap-28"
            >
              {shown.map(({ index, ...step }, position) => {
                // Text and scene swap sides down the visible list, whatever the filter
                const textFirst = position % 2 === 0
                return (
                  <li
                    key={step.id}
                    id={`journey-${step.id}`}
                    className="relative grid grid-cols-1 items-center gap-8 pl-12 md:grid-cols-2 md:gap-x-24 md:pl-0"
                  >
                    {/* Node on the line */}
                    <span
                      data-journey-node
                      data-reached="true"
                      aria-hidden="true"
                      className="group/node absolute top-8 left-[15px] z-10 grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-primary bg-white md:top-1/2 md:left-1/2"
                    >
                      <span className="size-2 rounded-full bg-primary/30 transition-[background-color,scale] duration-300 group-data-[reached=true]/node:scale-150 group-data-[reached=true]/node:bg-primary" />
                    </span>

                    <div className={cn(!textFirst && 'md:order-2')}>
                      <p
                        aria-hidden="true"
                        className="font-serif text-[56px] leading-none text-transparent [-webkit-text-stroke:1.2px_var(--color-primary)] sm:text-[72px]"
                      >
                        {stepNumber(index)}
                      </p>
                      <h3 className="mt-3 font-sans text-[15px] font-medium text-primary">{step.workflow}</h3>
                      {/* Only the words are keyed by language: new words replace the old ones
                          as they are (a language switch doesn't replay the rise), while the
                          Scribble stays mounted, so its pill and line don't draw in again */}
                      <SplitText className="mt-2 font-serif text-[30px] leading-[1.15] text-balance text-ink sm:text-[38px]">
                        <Words key={locale} text={step.hookStart} />
                        {/* Punctuation right after the highlight goes inside it, so the pill
                            comes after the comma instead of stranding it */}
                        <Scribble
                          colour={highlightColours[index % highlightColours.length]}
                          line={highlightLines[index % highlightLines.length]}
                          delay={0.7}
                        >
                          <Words key={locale} text={step.hookHighlight + leadingPunctuation(step.hookEnd)} />
                        </Scribble>
                        {/* The rest of the hook starts a new line, so the pill always ends a
                            line, as on the live headings, and hangs into the break instead of
                            pushing the next word away ("at the door, / not the desk") */}
                        {hookRest(step.hookEnd) && (
                          <>
                            {' '}
                            <span className="block">
                              <Words key={locale} text={hookRest(step.hookEnd)} />
                            </span>
                          </>
                        )}
                      </SplitText>
                      <p className="mt-4 max-w-[440px] text-[17px] leading-relaxed text-ink">{step.description}</p>
                      <ul aria-label={journey.rolesLabel} className="mt-5 flex flex-wrap gap-2">
                        {step.roles.map((role) => (
                          <li
                            key={role}
                            className={cn(
                              'rounded-full border px-3 py-1 text-[13px] transition-colors duration-300',
                              filter === role
                                ? 'border-primary bg-primary text-white'
                                : 'border-border bg-white text-ink-muted',
                            )}
                          >
                            <Stable center render={(copy) => copy.home.journey.roles[role]} />
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className={cn(!textFirst && 'md:order-1')}>
                      <Suspense fallback={<div aria-hidden="true" className="mx-auto h-72 w-full max-w-[400px]" />}>
                        <JourneyScene id={step.id} index={index} lean={textFirst ? 'right' : 'left'} />
                      </Suspense>
                    </div>
                  </li>
                )
              })}
            </m.ol>

            {/* The loop back: the next visit begins with booking again */}
            <div className="relative mt-20 flex flex-col items-center gap-3 pl-12 text-center md:mt-28 md:pl-0">
              <span
                data-journey-end
                aria-hidden="true"
                className="grid size-11 place-items-center rounded-full bg-mint text-ink"
              >
                <Undo2 className="size-5" />
              </span>
              <p className="max-w-[420px] font-serif text-[23px] leading-snug text-balance text-ink">
                {journey.loop.text}
              </p>
              <a
                href={`#journey-${shown[0]?.id}`}
                className="inline-flex items-center gap-1.5 rounded text-[15px] font-medium text-primary underline underline-offset-4 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
              >
                <ArrowUp aria-hidden="true" className="size-4" />
                {journey.loop.link}
              </a>
            </div>
          </div>
        </div>
      </section>
    </GsapKitContext>
  )
}
