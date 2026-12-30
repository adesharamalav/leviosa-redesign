import { m } from 'framer-motion'
import { useLanguage } from '@/context/language/useLanguage'
import { useDemoRequest } from '@/context/demo-request/useDemoRequest'
import { cn, format } from '@/lib/utils'
import { tokens } from '@/theme/tokens'

/** Progress indicator. Completed steps are buttons, so users can jump back to edit them. */
export function DemoStepper() {
  const { t } = useLanguage()
  const { state, goTo } = useDemoRequest()
  const d = t.demo
  const locked = state.status === 'submitting'

  return (
    <ol
      aria-label={format(d.stepCounter, { current: state.step + 1, total: d.steps.length })}
      className="mb-8 grid grid-cols-4 gap-2"
    >
      {d.steps.map((step, index) => {
        const done = index < state.step
        const current = index === state.step
        const label = (
          <>
            <span className="relative mb-2 block h-1 overflow-hidden rounded-full bg-border" aria-hidden="true">
              <m.span
                className="absolute inset-0 origin-left rounded-full bg-primary"
                initial={false}
                animate={{ scaleX: done || current ? 1 : 0 }}
                transition={{ duration: tokens.motion.slow, ease: tokens.motion.ease }}
              />
            </span>
            <span className="hidden sm:inline">{index + 1}. </span>
            {step.label}
          </>
        )
        return (
          <li
            key={step.id}
            aria-current={current ? 'step' : undefined}
            className={cn('text-[0.8125rem] font-semibold', current ? 'text-ink' : 'text-ink-muted')}
          >
            {done && !locked ? (
              <button
                type="button"
                onClick={() => goTo(index)}
                className="block w-full rounded-sm text-left hover:text-primary"
              >
                {label}
              </button>
            ) : (
              <span className="block">{label}</span>
            )}
          </li>
        )
      })}
    </ol>
  )
}
