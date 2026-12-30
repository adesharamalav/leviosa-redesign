import { Link } from 'react-router'
import { m } from 'framer-motion'
import { ArrowRight, Check, Play } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { Scribble } from '@/components/app/shared/Scribble'
import { Stable } from '@/components/app/shared/Stable'
import { useLanguage } from '@/context/language/useLanguage'
import { fadeUp, staggerChildren } from '@/lib/motion'
import { HeroIllustration } from './HeroIllustration'

/**
 * Same composition as the live hero: big purple Le Monde headline with the scribble,
 * lead text, pill buttons, and product cards on a lavender block that runs to the right edge
 * (drawn by HeroIllustration, so its edge keeps the live position relative to the cards).
 * Proportions are reworked for wide screens: a 1440px canvas (shared with the header), a fluid
 * headline that sets in three lines, the illustration sized to the screen height, and the whole
 * hero, proof points included, fitting the first screen on laptops and desktops.
 * Changes: Icelandic positioning line, booking as the single primary action, the video as a
 * link (not an autoplaying full-screen video: old PCs and slow networks), and product cards
 * built in HTML so they're crisp, translatable and tiny.
 */
export function HeroSection() {
  const { t } = useLanguage()
  const hero = t.home.hero

  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-x-clip">
      <div className="container-wide grid items-center gap-12 pt-6 pb-20 sm:pt-10 lg:min-h-[min(calc(100svh-5.5rem),60rem)] lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-12 lg:py-10 xl:gap-20">
        <m.div variants={staggerChildren(0.08)} initial="hidden" animate="show">
          <m.h1
            variants={fadeUp}
            id="hero-title"
            className="text-[clamp(2.75rem,1.4rem+3.6vw,5rem)] leading-[1.04] tracking-[-0.01em]"
          >
            {/* Every text in the hero keeps the size of its longest language (<Stable>), so
                switching language changes the words but moves nothing */}
            <Stable
              render={(copy) => (
                <>
                  {copy.home.hero.titleStart}
                  <Scribble colour="mint" line="cross">
                    {copy.home.hero.titleHighlight}
                  </Scribble>
                </>
              )}
            />
          </m.h1>
          <m.p
            variants={fadeUp}
            className="mt-7 max-w-[40ch] text-lg leading-[1.5] text-pretty sm:text-xl lg:mt-8 xl:text-[22px]"
          >
            <Stable render={(copy) => copy.home.hero.lede} />
          </m.p>
          <m.div variants={fadeUp} className="mt-10 flex flex-wrap gap-3">
            <Link to="/book-demo" className={buttonVariants({ size: 'lg', className: 'grow sm:grow-0' })}>
              <Stable center render={(copy) => copy.home.hero.primaryCta} />
              <ArrowRight aria-hidden="true" />
            </Link>
            <a
              href={hero.videoUrl}
              // A new tab, so the site stays open behind the video; the hidden note says so
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: 'outline', size: 'lg', className: 'grow sm:grow-0' })}
            >
              <Play aria-hidden="true" />
              <Stable center render={(copy) => copy.home.hero.videoCta} />
              <span className="sr-only">({hero.videoNote})</span>
            </a>
          </m.div>
          {/* Proof points, set apart from the actions by a hairline */}
          <m.ul
            variants={fadeUp}
            className="mt-10 grid max-w-[560px] gap-3 border-t border-border pt-7 text-[15px] lg:mt-12"
          >
            {hero.ticks.map((_, index) => (
              <li key={index} className="flex items-start gap-2.5">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-mint">
                  <Check className="size-3.5 text-ink" strokeWidth={3} aria-hidden="true" />
                </span>
                <Stable render={(copy) => copy.home.hero.ticks[index]} />
              </li>
            ))}
          </m.ul>
        </m.div>

        <HeroIllustration />
      </div>
    </section>
  )
}
