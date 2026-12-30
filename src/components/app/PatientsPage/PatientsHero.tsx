import { Suspense, lazy } from 'react'
import { m } from 'framer-motion'
import { ArrowDown, ArrowRight } from 'lucide-react'
import { Stable } from '@/components/app/shared/Stable'
import { buttonVariants } from '@/components/ui/button'
import { useLanguage } from '@/context/language/useLanguage'
import { fadeUp, staggerChildren } from '@/lib/motion'

// The same drawn portal as the home page's roles section (its own chunk, shared with it)
const RoleScreen = lazy(() =>
  import('@/components/app/HomePage/roles/RoleScreens').then((module) => ({ default: module.RoleScreen })),
)

/**
 * Most patients arrive with one question: why does my clinic's reminder or portal say Leviosa,
 * and where do I log in? The heading answers the first ("your clinic uses Leviosa") and the one
 * button answers the second. Booking, the second most common task, is a link to where the page
 * explains it, because it doesn't happen here.
 *
 * The drawing is the portal they'll land in (aria-hidden; the text says what's there), so they
 * recognise it after logging in. The note under the button names the address they're going to,
 * which matters on a page whose readers worry about phishing and health data.
 */
export function PatientsHero() {
  const { t } = useLanguage()
  const hero = t.patients.hero

  return (
    <section aria-labelledby="patients-title" className="relative isolate overflow-x-clip">
      <div className="container-wide grid items-center gap-12 pt-8 pb-16 sm:pt-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16 lg:pt-14 lg:pb-24 xl:gap-24">
        <m.div variants={staggerChildren(0.08)} initial="hidden" animate="show">
          <m.h1
            variants={fadeUp}
            id="patients-title"
            className="text-[clamp(2.5rem,1.4rem+3.2vw,4.5rem)] leading-[1.05] tracking-[-0.01em]"
          >
            {/* Each text keeps its longest language's size (<Stable>), so a language switch moves nothing */}
            <Stable render={(copy) => copy.patients.hero.title} />
          </m.h1>
          <m.p variants={fadeUp} className="mt-6 max-w-[42ch] text-lg leading-[1.5] text-pretty sm:text-xl lg:mt-7">
            <Stable render={(copy) => copy.patients.hero.lede} />
          </m.p>
          {/* Phones: button, its note, then the booking link. Wider: button and link in a row, note under both */}
          <m.div
            variants={fadeUp}
            className="mt-9 grid justify-items-start gap-y-4 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-x-7 lg:mt-10"
          >
            <a
              href={hero.href}
              aria-describedby="portal-note"
              className={buttonVariants({ size: 'lg', className: 'w-full sm:w-auto' })}
            >
              <Stable center render={(copy) => copy.patients.hero.cta} />
              <ArrowRight aria-hidden="true" />
            </a>
            <p
              id="portal-note"
              className="max-w-[46ch] text-[15px] leading-relaxed text-ink-muted sm:order-last sm:col-span-2 sm:mt-1"
            >
              <Stable render={(copy) => copy.patients.hero.ctaNote} />
            </p>
            <a
              href="#book"
              className="inline-flex min-h-11 items-center gap-2 font-medium text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
            >
              <Stable render={(copy) => copy.patients.hero.secondary} />
              <ArrowDown className="size-4" aria-hidden="true" />
            </a>
          </m.div>
        </m.div>

        <div className="relative isolate mx-auto w-full max-w-[600px] px-1 py-8 sm:px-8 sm:py-12">
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 -rotate-3 rounded-[58%_42%_51%_49%/45%_55%_45%_55%] bg-peach/45"
          />
          <Suspense fallback={<div className="aspect-[640/440] w-full" />}>
            <RoleScreen role="patients" spot={null} />
          </Suspense>
        </div>
      </div>
    </section>
  )
}
