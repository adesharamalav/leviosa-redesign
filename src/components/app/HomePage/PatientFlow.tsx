import { m } from 'framer-motion'
import { SectionHeading } from '@/components/app/shared/SectionHeading'
import { useLanguage } from '@/context/language/useLanguage'
import { cn } from '@/lib/utils'
import { tokens } from '@/theme/tokens'

/**
 * Live "Patient flow through clinic" section: a vertical line with nodes, alternating text and
 * the live site's own line-art illustrations. Rebuilt as a semantic ordered list.
 * Motion: the line draws down once as it enters the viewport; each step fades in.
 * Illustrations are decorative (alt=""), because the step text carries the meaning.
 */
export function PatientFlow() {
  const { t } = useLanguage()
  const flow = t.home.flow

  return (
    <section id="solution" aria-labelledby="flow-title" className="py-20 sm:py-28">
      <div className="container-page">
        <SectionHeading
          id="flow-title"
          titleStart={flow.titleStart}
          titleHighlight={flow.titleHighlight}
          highlightColour="cyan"
          description={flow.description}
        />

        <div className="relative mx-auto max-w-[1000px]">
          {/* The timeline line: left on mobile, centred on desktop */}
          <m.div
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-[19px] w-[1.5px] origin-top bg-ink md:left-1/2"
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true, margin: '0px 0px -120px 0px' }}
            transition={{ duration: 1.6, ease: tokens.motion.ease }}
          />
          <ol className="grid gap-14 md:gap-6">
            {flow.steps.map((step, index) => {
              const textLeft = index % 2 === 1
              return (
                <m.li
                  key={step.title}
                  className="relative grid items-center gap-6 pl-14 md:grid-cols-2 md:gap-16 md:pl-0"
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '0px 0px -80px 0px' }}
                  transition={{ duration: tokens.motion.slow, ease: tokens.motion.ease }}
                >
                  {/* Node */}
                  <span
                    aria-hidden="true"
                    className="absolute top-1 left-[6px] grid size-7 place-items-center rounded-full border-[1.5px] border-ink bg-white md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2"
                  >
                    <span className={cn('size-2.5 rounded-full', index === 0 ? 'bg-mint' : 'bg-primary')} />
                  </span>

                  <div className={cn('md:py-10', textLeft ? 'md:order-1 md:pr-6 md:text-right' : 'md:order-2 md:pl-6')}>
                    <p className="mb-2 font-serif text-sm text-primary" aria-hidden="true">
                      {String(index + 1).padStart(2, '0')}
                    </p>
                    <h3 className="mb-3 text-[23px]">{step.title}</h3>
                    <p className={cn('max-w-[340px] text-base leading-relaxed', textLeft && 'md:ml-auto')}>
                      {step.description}
                    </p>
                  </div>
                  <div className={cn(textLeft ? 'md:order-2 md:pl-6' : 'md:order-1 md:pr-6')}>
                    <img
                      src={step.image}
                      alt=""
                      loading="lazy"
                      width={420}
                      height={220}
                      className={cn('h-auto w-full max-w-[380px]', !textLeft && 'md:ml-auto')}
                    />
                  </div>
                </m.li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
