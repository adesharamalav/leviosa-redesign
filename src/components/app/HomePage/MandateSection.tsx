import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { Placeholder } from '@/components/app/shared/Placeholder'
import { Reveal } from '@/components/app/shared/Reveal'
import { Eyebrow } from '@/components/app/shared/SectionHeading'
import { useLanguage } from '@/context/language/useLanguage'

/**
 * New: the strongest reason a clinic visits right now (digital records became mandatory in Dec 2026).
 * Describes the switching process without promising a duration ("go live in 24 hours" is unverified).
 */
export function MandateSection() {
  const { t } = useLanguage()
  const mandate = t.home.mandate

  return (
    <section id="switching" aria-labelledby="mandate-title" className="pb-20 sm:pb-28">
      <Reveal className="container-page">
        <div className="surface-dark grid items-center gap-10 rounded-xl bg-ink p-8 text-white sm:p-14 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <Eyebrow className="text-mint">{mandate.eyebrow}</Eyebrow>
            <h2 id="mandate-title" className="mb-5 text-4xl text-white sm:text-5xl">
              {mandate.title}
            </h2>
            <p className="mb-8 text-lg text-white/85">{mandate.body}</p>
            <Link to="/book-demo" className={buttonVariants({ variant: 'mint' })}>
              {mandate.cta}
              <ArrowRight aria-hidden="true" />
            </Link>
          </div>
          <ol aria-label={mandate.stepsLabel} className="grid gap-4">
            {mandate.steps.map((step, index) => (
              <li key={step.text} className="flex items-start gap-4 text-white/90">
                <span
                  className="grid size-9 shrink-0 place-items-center rounded-full border-[1.5px] border-mint font-serif text-lg text-mint"
                  aria-hidden="true"
                >
                  {index + 1}
                </span>
                <span className="pt-1.5">
                  {step.text} {step.placeholder && <Placeholder>{step.placeholder}</Placeholder>}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </Reveal>
    </section>
  )
}
