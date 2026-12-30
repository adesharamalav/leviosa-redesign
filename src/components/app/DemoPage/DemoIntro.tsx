import { ShieldCheck } from 'lucide-react'
import { Eyebrow } from '@/components/app/shared/SectionHeading'
import { Stable } from '@/components/app/shared/Stable'
import { useLanguage } from '@/context/language/useLanguage'

export function DemoIntro() {
  const { t } = useLanguage()
  const intro = t.demo.intro
  return (
    <div className="lg:sticky lg:top-28">
      {/* On phones the form sits under this, so these keep their longest language's size */}
      <Eyebrow>
        <Stable render={(copy) => copy.demo.intro.eyebrow} />
      </Eyebrow>
      <h1 className="text-4xl leading-tight font-bold">
        <Stable render={(copy) => copy.demo.intro.title} />
      </h1>
      <p className="mt-4 text-lg text-ink-muted">
        <Stable render={(copy) => copy.demo.intro.lede} />
      </p>

      <h2 className="mt-8 mb-3 font-semibold">
        <Stable render={(copy) => copy.demo.intro.nextTitle} />
      </h2>
      <ol className="grid gap-3">
        {intro.next.map((_, index) => (
          <li key={index} className="flex items-start gap-3">
            <span
              className="grid size-7 shrink-0 place-items-center rounded-full bg-primary-soft text-sm font-bold text-primary"
              aria-hidden="true"
            >
              {index + 1}
            </span>
            <span className="pt-0.5">
              <Stable render={(copy) => copy.demo.intro.next[index]} />
            </span>
          </li>
        ))}
      </ol>

      <p className="mt-8 flex items-start gap-2 text-sm text-ink-muted">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
        <Stable render={(copy) => copy.demo.intro.privacy} />
      </p>
    </div>
  )
}
