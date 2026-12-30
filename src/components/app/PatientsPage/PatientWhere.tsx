import type { ReactNode } from 'react'
import { ArrowRight, Building2, Info, Mail, UserRound } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { Icon } from '@/components/app/shared/Icon'
import { Placeholder } from '@/components/app/shared/Placeholder'
import { useLanguage } from '@/context/language/useLanguage'
import { cn } from '@/lib/utils'

/**
 * "Who do I ask?": the page's main job. Support's weekly patient emails are mostly things only
 * the clinic can do (book, change, cancel, prescriptions), sent to Leviosa because its name is on
 * the portal. So tasks are sorted by who does them, in the patient's own words:
 *
 * - In the patient portal: the only things a patient can do from here, so it's the raised panel
 *   and it ends in the login button.
 * - With your clinic: no button, because these happen on the clinic's website or by phone, and it
 *   ends by saying plainly that Leviosa can't do them.
 * - Leviosa itself comes last and smallest: only for when the portal doesn't work.
 *
 * Ids: #my-pages and #book are deep-link targets from the footer, the chat and the hero.
 */
export function PatientWhere() {
  const { t } = useLanguage()
  const where = t.patients.where
  const { portal, clinic, leviosa } = where

  return (
    <section aria-labelledby="where-title" className="bg-lavender py-20 sm:py-28">
      <div className="container-page">
        <div className="mb-12 max-w-[760px] lg:mb-16">
          <h2 id="where-title" className="text-4xl text-balance sm:text-5xl lg:text-[56px]">
            {where.title}
          </h2>
          <p className="mt-5 max-w-[50ch] text-lg leading-[1.45] text-balance sm:text-[21px]">{where.description}</p>
        </div>

        {/* Natural heights: stretched, the portal panel had a hole between its list and its button */}
        <div className="grid gap-6 lg:grid-cols-2 lg:items-start lg:gap-8">
          <div
            id="my-pages"
            className="flex flex-col rounded-3xl bg-white p-6 shadow-[0_24px_60px_-30px_rgb(30_20_60/0.35)] ring-1 ring-border sm:p-10"
          >
            <Destination
              icon={<UserRound className="size-6" strokeWidth={1.9} aria-hidden="true" />}
              iconClass="bg-primary text-white"
              title={portal.title}
              who={portal.who}
            />
            <ul className="mt-8 border-t border-border">
              {portal.items.map((item, index) => (
                <li key={index} className="flex items-center gap-4 border-b border-border py-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-soft text-primary">
                    <Icon name={item.icon} className="size-[18px]" strokeWidth={1.9} />
                  </span>
                  <span className="text-lg">{item.title}</span>
                </li>
              ))}
            </ul>
            <div className="pt-8">
              <a
                href={t.patients.hero.href}
                aria-describedby="portal-availability"
                className={buttonVariants({ size: 'lg', fullWidth: true })}
              >
                {portal.cta}
                <ArrowRight aria-hidden="true" />
              </a>
              <p id="portal-availability" className="mt-3 text-center text-[15px] text-ink-muted">
                {portal.note}
              </p>
            </div>
          </div>

          <div id="book" className="flex flex-col rounded-3xl p-6 ring-1 ring-ink/15 sm:p-10">
            <Destination
              icon={<Building2 className="size-6" strokeWidth={1.9} aria-hidden="true" />}
              iconClass="bg-white text-ink ring-1 ring-ink/15"
              title={clinic.title}
              who={clinic.who}
            />
            <ul className="mt-8 border-t border-ink/15">
              {clinic.items.map((item, index) => (
                <li key={index} className="flex gap-4 border-b border-ink/15 py-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-ink ring-1 ring-ink/15">
                    <Icon name={item.icon} className="size-[18px]" strokeWidth={1.9} />
                  </span>
                  <div className="pt-1.5">
                    <p className="text-lg leading-snug">{item.title}</p>
                    <p className="mt-1 text-[15px] leading-relaxed text-ink-muted">
                      {item.description}{' '}
                      {'placeholder' in item && item.placeholder && <Placeholder>{item.placeholder}</Placeholder>}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-auto flex items-start gap-3 pt-8 font-medium">
              <Info className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
              {clinic.note}
            </p>
          </div>
        </div>

        <div
          id="contact"
          className="mt-10 flex items-start gap-4 border-t border-ink/15 pt-8 text-ink-muted sm:items-center lg:mt-12"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-ink ring-1 ring-ink/15">
            <Mail className="size-[18px]" strokeWidth={1.9} aria-hidden="true" />
          </span>
          <p className="text-pretty">
            <strong className="font-medium text-ink">{leviosa.title}</strong> {leviosa.text}{' '}
            <a
              href={`mailto:${leviosa.email}`}
              className="font-medium text-primary underline decoration-primary/30 underline-offset-4 hover:decoration-primary"
            >
              {leviosa.email}
            </a>
            . {leviosa.privacy}
          </p>
        </div>
      </div>
    </section>
  )
}

function Destination({
  icon,
  iconClass,
  title,
  who,
}: {
  icon: ReactNode
  iconClass: string
  title: string
  who: string
}) {
  return (
    <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
      <span className={cn('grid size-12 sm:size-14 shrink-0 place-items-center rounded-full', iconClass)}>{icon}</span>
      <div>
        <h3 className="text-[28px] leading-tight sm:text-[32px]">{title}</h3>
        <p className="mt-1 text-[15px] text-ink-muted">{who}</p>
      </div>
    </div>
  )
}
