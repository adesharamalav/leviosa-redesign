import { Link } from 'react-router'
import { m } from 'framer-motion'
import { ArrowRight, Check, Play } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { Scribble } from '@/components/app/shared/Scribble'
import { useLanguage } from '@/context/language/useLanguage'
import { fadeUp, staggerChildren } from '@/lib/motion'
import { HeroIllustration } from './HeroIllustration'

/**
 * Same composition as the live hero: big purple Le Monde headline with the scribble,
 * lead text, pill buttons, and product cards on a lavender block that runs to the right edge.
 * Changes: Icelandic positioning line, booking as the single primary action, the video as a
 * link (not an autoplaying full-screen video: old PCs and slow networks), and product cards
 * built in HTML so they're crisp, translatable and tiny.
 */
export function HeroSection() {
  const { t } = useLanguage()
  const hero = t.home.hero

  return (
    <section aria-labelledby="hero-title" className="relative pt-8 pb-20 sm:pt-12 lg:pb-28">
      {/* Lavender block behind the right half, extending up behind the transparent header (as on leviosa.is) */}
      <div
        aria-hidden="true"
        className="absolute -top-20 right-0 bottom-0 left-[58%] hidden rounded-bl-lg bg-lavender lg:block"
      />

      <div className="container-page relative grid items-center gap-14 lg:grid-cols-[1.05fr_1fr]">
        <m.div variants={staggerChildren(0.08)} initial="hidden" animate="show">
          <m.h1 variants={fadeUp} id="hero-title" className="text-[42px] sm:text-6xl lg:text-[70px]">
            {hero.titleStart}
            <Scribble colour="mint" squiggle>
              {hero.titleHighlight}
            </Scribble>
          </m.h1>
          <m.p variants={fadeUp} className="mt-8 max-w-[34ch] text-lg leading-[1.45] sm:text-[21px]">
            {hero.lede}
          </m.p>
          <m.div variants={fadeUp} className="mt-10 flex flex-wrap gap-3">
            <Link to="/book-demo" className={buttonVariants({ size: 'lg', className: 'grow sm:grow-0' })}>
              {hero.primaryCta}
              <ArrowRight aria-hidden="true" />
            </Link>
            <a
              href={hero.videoUrl}
              className={buttonVariants({ variant: 'outline', size: 'lg', className: 'grow sm:grow-0' })}
            >
              <Play aria-hidden="true" />
              {hero.videoCta}
              <span className="sr-only">({hero.videoNote})</span>
            </a>
          </m.div>
          <m.ul variants={fadeUp} className="mt-10 grid gap-2.5 text-[15px]">
            {hero.ticks.map((tick) => (
              <li key={tick} className="flex items-start gap-2.5">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-mint">
                  <Check className="size-3.5 text-ink" strokeWidth={3} aria-hidden="true" />
                </span>
                {tick}
              </li>
            ))}
          </m.ul>
        </m.div>

        <HeroIllustration />
      </div>
    </section>
  )
}
