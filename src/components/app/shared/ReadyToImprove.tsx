import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { Reveal } from '@/components/app/shared/Reveal'
import { Scribble } from '@/components/app/shared/Scribble'
import { useLanguage } from '@/context/language/useLanguage'

/** Live "Ready to improve your workflow?" closing CTA, same two-column layout. Ends the home, story and team pages (as on leviosa.is). */
export function ReadyToImprove() {
  const { t } = useLanguage()
  const cta = t.home.cta

  return (
    <section aria-labelledby="cta-title" className="py-20 sm:py-28">
      <Reveal className="container-page grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
        <h2 id="cta-title" className="text-4xl sm:text-5xl lg:text-[60px]">
          {cta.titleStart}
          <Scribble colour="cyan" line="curl">
            {cta.titleHighlight}
          </Scribble>
        </h2>
        <div>
          <p className="mb-8 max-w-[480px] text-lg leading-[1.45]">{cta.body}</p>
          <Link to="/book-demo" className={buttonVariants({ size: 'lg' })}>
            {cta.primary}
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </Reveal>
    </section>
  )
}
