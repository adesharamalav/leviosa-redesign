import { Link } from 'react-router'
import { m } from 'framer-motion'
import { buttonVariants } from '@/components/ui/button'
import { Placeholder } from '@/components/app/shared/Placeholder'
import { Reveal } from '@/components/app/shared/Reveal'
import { Scribble } from '@/components/app/shared/Scribble'
import { useLanguage } from '@/context/language/useLanguage'
import { tokens } from '@/theme/tokens'

/**
 * Live "History and founders" section. "Built by and for healthcare providers" is a buying
 * reason, so it stays. Names are left out (the live homepage and /team page disagree on who the
 * co-founders are) and the 477 KB photo is replaced by a marked placeholder block.
 */
export function HistoryFounders() {
  const { t } = useLanguage()
  const h = t.home.history

  return (
    <section id="history" aria-labelledby="history-title" className="py-20 sm:py-28">
      <div className="container-page grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          <h2 id="history-title" className="mb-8 text-4xl sm:text-5xl lg:text-[60px]">
            {h.titleStart}
            <Scribble colour="mint" squiggle>
              {h.titleHighlight}
            </Scribble>
          </h2>
          <p className="mb-6 text-xl leading-snug sm:text-[23px]">{h.lead}</p>
          {h.paragraphs.map((paragraph) => (
            <p key={paragraph} className="mb-4 max-w-[480px] leading-relaxed">
              {paragraph}
            </p>
          ))}
          <div className="mt-8 flex flex-wrap gap-3">
            {h.buttons.map((button) => (
              <Link key={button.to} to={button.to} className={buttonVariants({ variant: 'outline' })}>
                {button.label}
              </Link>
            ))}
          </div>
        </Reveal>

        {/* The live site wipes this cyan block in from the right */}
        <m.div
          className="grid aspect-[4/3] origin-right place-items-center rounded-lg bg-cyan"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, margin: '0px 0px -80px 0px' }}
          transition={{ duration: tokens.motion.scribble, ease: tokens.motion.ease, delay: 0.2 }}
        >
          <p className="text-center font-serif text-xl text-ink">
            {h.imageLabel}
            <br />
            <Placeholder className="mt-2">{h.imagePlaceholder}</Placeholder>
          </p>
        </m.div>
      </div>
    </section>
  )
}
