import { Suspense, lazy, useEffect, useId, useRef, useState } from 'react'
import { m } from 'framer-motion'
import { ArrowUp, Undo2 } from 'lucide-react'
import { Scribble, type ScribbleColour } from '@/components/app/shared/Scribble'
import { SectionHeading } from '@/components/app/shared/SectionHeading'
import { SplitText, Words } from '@/components/ui/split-text'
import { useLanguage } from '@/context/language/useLanguage'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { GsapKitContext, useGsapKitNear } from '@/lib/gsapKit'
import { cn, format } from '@/lib/utils'
import { JourneyLine } from './JourneyLine'

// The nine scenes are decorative and well below the fold, so their code is a separate chunk
// (fetched straight away, in parallel, but off the critical path of the first paint)
const JourneyScene = lazy(() => import('./JourneyScenes').then((module) => ({ default: module.JourneyScene })))

const roleKeys = ['clinician', 'reception', 'manager', 'patient'] as const
type Role = (typeof roleKeys)[number]
type Filter = Role | 'all'

const highlightColours: ScribbleColour[] = ['mint', 'peach', 'cyan']

const stepNumber = (index: number) => String(index + 1).padStart(2, '0')
const leadingPunctuation = (text: string) => /^[^\s\p{L}\p{N}]*/u.exec(text)?.[0] ?? ''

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
  const [active, setActive] = useState(0)

  const steps = journey.steps.map((step) => ({
    ...step,
    roles: step.roles.filter((role): role is Role => (roleKeys as readonly string[]).includes(role)),
  }))
  // The steps for the chosen role, each keeping its place (number) in the full visit
  const shown = steps
    .map((step, index) => ({ ...step, index }))
    .filter((step) => filter === 'all' || step.roles.includes(filter))

  // Progress rail: the step crossing the middle of the viewport is the current one
  useEffect(() => {
    const items = pathRef.current?.querySelectorAll<HTMLElement>('[data-step-index]')
    if (!items?.length) return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting)
        if (visible) setActive(Number((visible.target as HTMLElement).dataset.stepIndex))
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    items.forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [filter])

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
                {journey.filter.label}
              </span>
              {(['all', ...roleKeys] as const).map((key) => (
                <button
                  key={key}
                  type="button"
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
                  {key === 'all' ? journey.filter.all : journey.roles[key]}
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

          <div className="xl:grid xl:grid-cols-[64px_1fr] xl:gap-10">
            {/* Progress rail (wide screens): where you are, and a shortcut to any step */}
            <nav aria-label={journey.railLabel} className="hidden xl:block">
              <ol className="sticky top-32 grid gap-0.5">
                {shown.map(({ index, ...step }) => (
                  <li key={step.id}>
                    <a
                      href={`#journey-${step.id}`}
                      aria-current={active === index ? 'step' : undefined}
                      className="group relative flex items-center gap-2 rounded py-1.5 text-[13px] tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          'h-0.5 rounded-full transition-all duration-300',
                          active === index ? 'w-7 bg-primary' : 'w-3.5 bg-border-strong',
                        )}
                      />
                      <span className={active === index ? 'font-medium text-primary' : 'text-ink-muted'}>
                        {stepNumber(index)}
                      </span>{' '}
                      <span className="sr-only">{step.workflow}</span>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute left-full z-20 ml-2 rounded-md bg-ink px-2 py-1 text-xs whitespace-nowrap text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                      >
                        {step.workflow}
                      </span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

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
                      data-step-index={index}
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
                        <SplitText
                          key={locale}
                          className="mt-2 font-serif text-[30px] leading-[1.15] text-balance text-ink sm:text-[38px]"
                        >
                          <Words text={step.hookStart} />
                          {/* Punctuation right after the highlight stays on its line */}
                          <span className="inline-block whitespace-nowrap">
                            <Scribble colour={highlightColours[index % highlightColours.length]} delay={0.7}>
                              <Words text={step.hookHighlight} />
                            </Scribble>
                            <Words text={leadingPunctuation(step.hookEnd)} />
                          </span>
                          <Words text={step.hookEnd.slice(leadingPunctuation(step.hookEnd).length)} />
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
                              {journey.roles[role]}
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
        </div>
      </section>
    </GsapKitContext>
  )
}
