import { ShieldCheck } from 'lucide-react'
import { Eyebrow } from '@/components/app/shared/SectionHeading'
import { useLanguage } from '@/context/language/useLanguage'

export function DemoIntro() {
  const { t } = useLanguage()
  const intro = t.demo.intro
  return (
    <div className="lg:sticky lg:top-28">
      <Eyebrow>{intro.eyebrow}</Eyebrow>
      <h1 className="text-4xl leading-tight font-bold">{intro.title}</h1>
      <p className="mt-4 text-lg text-ink-muted">{intro.lede}</p>

      <h2 className="mt-8 mb-3 font-semibold">{intro.nextTitle}</h2>
      <ol className="grid gap-3">
        {intro.next.map((item, index) => (
          <li key={item} className="flex items-start gap-3">
            <span
              className="grid size-7 shrink-0 place-items-center rounded-full bg-primary-soft text-sm font-bold text-primary"
              aria-hidden="true"
            >
              {index + 1}
            </span>
            <span className="pt-0.5">{item}</span>
          </li>
        ))}
      </ol>

      <p className="mt-8 flex items-start gap-2 text-sm text-ink-muted">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
        {intro.privacy}
      </p>
    </div>
  )
}
