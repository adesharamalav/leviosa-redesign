import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { m } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { Icon } from '@/components/app/shared/Icon'
import { useLanguage } from '@/context/language/useLanguage'
import { useLoginDialog } from '@/context/login-dialog/useLoginDialog'
import { fadeUp, staggerChildren } from '@/lib/motion'

const cardClass =
  'group flex h-full w-full items-center gap-4 rounded-lg bg-white p-5 text-left text-ink no-underline shadow-card ring-1 ring-border/60 transition-transform duration-150 hover:-translate-y-0.5 xl:gap-5 xl:p-6'

/**
 * New: three audiences with very different goals. Existing staff and patients get a one-click
 * exit right under the hero, which leaves the rest of the page free to speak to buyers.
 */
export function AudienceRouter() {
  const { t } = useLanguage()
  const { open } = useLoginDialog()
  const router = t.home.router

  const content = (item: (typeof router.items)[number]): ReactNode => (
    <>
      <span className="grid size-12 shrink-0 place-items-center rounded-sm bg-primary-soft text-primary">
        <Icon name={item.icon} className="size-6" strokeWidth={1.75} />
      </span>
      <span className="grid gap-0.5">
        <span className="font-serif text-xl">{item.title}</span>
        <span className="text-sm text-ink-muted">{item.description}</span>
      </span>
      <span className="ml-auto grid size-10 shrink-0 place-items-center rounded-full bg-primary text-white transition-colors group-hover:bg-primary-hover">
        <ArrowRight className="size-5" aria-hidden="true" />
      </span>
    </>
  )

  return (
    // Sits fully below the hero (no overlap with its lavender block), on the hero's wider canvas
    <nav aria-label={router.label} className="relative z-10 pt-4 pb-12 lg:pt-10 lg:pb-16">
      <m.ul
        className="container-wide grid gap-4 md:grid-cols-3 md:gap-5 xl:gap-6"
        variants={staggerChildren(0.08, 0.35)}
        initial="hidden"
        animate="show"
      >
        {router.items.map((item) => (
          <m.li key={item.action} variants={fadeUp}>
            {item.action === 'staff' ? (
              <button type="button" onClick={open} className={cardClass}>
                {content(item)}
              </button>
            ) : (
              <Link to={item.action === 'patient' ? '/patients' : '/#roles'} className={cardClass}>
                {content(item)}
              </Link>
            )}
          </m.li>
        ))}
      </m.ul>
    </nav>
  )
}
