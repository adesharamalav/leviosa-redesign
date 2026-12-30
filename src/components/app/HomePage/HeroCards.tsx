import { m } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { Placeholder } from '@/components/app/shared/Placeholder'
import { useLanguage } from '@/context/language/useLanguage'
import { tokens } from '@/theme/tokens'

/**
 * Recreates the live hero illustration (a "Patient check-in" kiosk card overlapping a
 * "My waiting room" card, with mint and pink shapes) in HTML with fictional data. It shows real
 * product workflows (kiosk check-in, questionnaires, online booking) and is clearly labelled.
 * Motion: cards float in once; no looping animation.
 */
export function HeroCards() {
  const { t } = useLanguage()
  const c = t.home.heroCards

  return (
    <figure className="relative m-0 mx-auto w-full max-w-[520px]">
      <div role="img" aria-label={c.ariaLabel} className="relative h-[420px] sm:h-[460px]">
        {/* Decorative brand shapes (colours from the live illustrations) */}
        <m.span
          aria-hidden="true"
          className="absolute top-4 right-6 size-28 rounded-full bg-mint sm:size-36"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: tokens.motion.slow, delay: 0.3, ease: tokens.motion.ease }}
        />
        <m.span
          aria-hidden="true"
          className="absolute right-2 bottom-2 size-28 rotate-12 rounded-xl bg-pink sm:size-32"
          initial={{ scale: 0, opacity: 0, rotate: 0 }}
          animate={{ scale: 1, opacity: 1, rotate: 12 }}
          transition={{ duration: tokens.motion.slow, delay: 0.45, ease: tokens.motion.ease }}
        />

        {/* Check-in kiosk card */}
        <m.div
          aria-hidden="true"
          className="absolute top-0 left-0 w-[62%] rounded-lg bg-white p-5 shadow-card"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: tokens.motion.slow, delay: 0.2, ease: tokens.motion.ease }}
        >
          <p className="mb-4 font-serif text-xl text-primary">{c.checkIn.title}</p>
          <div className="grid gap-3 text-xs">
            {c.checkIn.fields.map((field) => (
              <div key={field.label}>
                <p className="mb-1 font-medium">{field.label}</p>
                <div className="flex items-center justify-between rounded-sm border border-border px-2.5 py-1.5 text-ink-muted">
                  {field.value}
                  <span className="grid size-5 place-items-center rounded-[5px] bg-pink/70 text-white">
                    <ChevronDown className="size-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 inline-block rounded-full bg-mint px-3 py-1.5 text-xs font-medium">{c.checkIn.button}</p>
        </m.div>

        {/* Waiting-room card */}
        <m.div
          aria-hidden="true"
          className="absolute right-[6%] bottom-10 w-[60%] rounded-lg bg-white p-5 shadow-card"
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: tokens.motion.slow, delay: 0.4, ease: tokens.motion.ease }}
        >
          <p className="font-serif text-xl text-primary">{c.waitingRoom.title}</p>
          <p className="mb-3 text-xs text-ink-muted">{c.waitingRoom.subtitle}</p>
          <ul className="grid gap-2 text-xs">
            {c.waitingRoom.rows.map((row, index) => (
              <m.li
                key={row.name}
                className="flex items-center justify-between gap-2 border-b border-border pb-2 last:border-b-0"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: tokens.motion.base, delay: 0.7 + index * 0.12 }}
              >
                <span>
                  <span className="block font-medium">{row.name}</span>
                  <span className="text-ink-muted">{row.status}</span>
                </span>
                <span className="rounded-full bg-peach px-2 py-0.5 text-[11px] font-medium">{row.wait}</span>
              </m.li>
            ))}
          </ul>
        </m.div>
      </div>
      <figcaption className="mt-3 text-center text-xs text-ink-muted">
        <Placeholder>{t.common.placeholder.illustrative}</Placeholder> {c.caption}
      </figcaption>
    </figure>
  )
}
