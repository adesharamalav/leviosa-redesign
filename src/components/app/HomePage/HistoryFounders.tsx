import { Link } from 'react-router'
import { m } from 'framer-motion'
import { buttonVariants } from '@/components/ui/button'
import { Reveal } from '@/components/app/shared/Reveal'
import { Scribble } from '@/components/app/shared/Scribble'
import { useLanguage } from '@/context/language/useLanguage'
import { tokens } from '@/theme/tokens'

/**
 * Live "History and founders" section. "Built by and for healthcare providers" is a buying
 * reason, so it stays. Names are left out of the copy (the live homepage and /team page disagree on
 * who the co-founders are). Same photo and decorations as live: the founders on a cyan block that
 * wipes in from the right, heads above its top edge, with the mint ball and line-drawn hand below.
 * The 477 KB PNG is served as an 81 KB WebP and loads lazily.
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
            <Scribble colour="mint" line="loop">
              {h.titleHighlight}
            </Scribble>
          </h2>
          <p className="mb-6 text-xl leading-snug sm:text-[23px]">{h.lead}</p>
          {h.paragraphs.map((paragraph, index) => (
            <p key={index} className="mb-4 max-w-[480px] leading-relaxed">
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

        <div className="relative isolate pt-9">
          {/* The live site wipes this cyan block in from the right */}
          <m.div
            aria-hidden="true"
            className="absolute inset-x-0 top-9 bottom-0 origin-right rounded-lg bg-cyan"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, margin: '0px 0px -80px 0px' }}
            transition={{ duration: tokens.motion.scribble, ease: tokens.motion.ease, delay: 0.2 }}
          />
          <m.img
            src="/brand/history/founders.webp"
            alt={h.imageAlt}
            width={828}
            height={705}
            loading="lazy"
            decoding="async"
            className="relative mx-auto -mt-9 block h-auto w-[80%] max-w-[449px] origin-bottom"
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: '0px 0px -80px 0px' }}
            transition={{ duration: 1, ease: tokens.motion.ease, delay: 0.2 }}
          />
          {/* Mint ball behind the block, line-drawn hand in front (decorative) */}
          <m.div
            aria-hidden="true"
            className="absolute -bottom-[67px] left-2.5 h-[90px] w-[79px] sm:-bottom-24 sm:left-[29px] sm:h-[126px] sm:w-[111px]"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease: tokens.motion.ease, delay: 0.4 }}
          >
            <img
              src="/brand/history/ball.svg"
              alt=""
              width={111}
              height={111}
              loading="lazy"
              decoding="async"
              className="absolute bottom-0 left-0 -z-10 size-[79px] sm:size-[111px]"
            />
            <img
              src="/brand/history/hand.svg"
              alt=""
              width={102}
              height={126}
              loading="lazy"
              decoding="async"
              className="absolute bottom-0 left-0 h-[90px] w-auto sm:h-[126px]"
            />
          </m.div>
        </div>
      </div>
    </section>
  )
}
