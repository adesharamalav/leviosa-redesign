import { m } from 'framer-motion'
import { Eyebrow } from '@/components/app/shared/SectionHeading'
import { useLanguage } from '@/context/language/useLanguage'
import { fadeUp, staggerChildren } from '@/lib/motion'

export function PatientsHero() {
  const { t } = useLanguage()
  const hero = t.patients.hero
  return (
    <section
      aria-labelledby="patients-title"
      className="bg-gradient-to-b from-surface-alt to-white pt-12 pb-10 sm:pt-16"
    >
      <m.div className="container-page max-w-[800px]" variants={staggerChildren(0.08)} initial="hidden" animate="show">
        <m.div variants={fadeUp}>
          <Eyebrow>{hero.eyebrow}</Eyebrow>
        </m.div>
        <m.h1 variants={fadeUp} id="patients-title" className="text-4xl leading-tight font-bold sm:text-5xl">
          {hero.title}
        </m.h1>
        <m.p variants={fadeUp} className="mt-5 text-lg text-ink-muted sm:text-xl">
          {hero.lede}
        </m.p>
      </m.div>
    </section>
  )
}
