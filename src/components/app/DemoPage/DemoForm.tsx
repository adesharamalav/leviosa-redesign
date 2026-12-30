import { useEffect, useRef, type FormEvent } from 'react'
import { AnimatePresence, m, type Variants } from 'framer-motion'
import { ArrowLeft, ArrowRight, RefreshCw } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Stable } from '@/components/app/shared/Stable'
import { useLanguage } from '@/context/language/useLanguage'
import { TOTAL_STEPS } from '@/context/demo-request/demoRequestReducer'
import { useDemoRequest } from '@/context/demo-request/useDemoRequest'
import { easeStandard } from '@/lib/motion'
import { format } from '@/lib/utils'
import { DemoStepper } from './DemoStepper'
import { DemoSuccess } from './DemoSuccess'
import { StepClinic } from './StepClinic'
import { StepContact } from './StepContact'
import { StepNeeds } from './StepNeeds'
import { StepReview } from './StepReview'

const STEP_COMPONENTS = [StepClinic, StepNeeds, StepContact, StepReview]

/** Direction-aware slide: forward slides left, back slides right. */
const slide: Variants = {
  enter: (direction: number) => ({ opacity: 0, x: direction * 24 }),
  center: { opacity: 1, x: 0 },
  exit: (direction: number) => ({ opacity: 0, x: direction * -24 }),
}

/**
 * Orchestrates the multi-step flow. State lives in DemoRequestContext; this component owns
 * focus management:
 * - step change → focus the step heading ("Step 2 of 4 …" is announced)
 * - invalid "Next" → focus the first invalid field (its error is read via aria-describedby)
 * - submit error → focus the error alert, which has a retry button
 */
export function DemoForm() {
  const { t } = useLanguage()
  const { state, goNext, goBack, submit } = useDemoRequest()
  const { step, direction, status } = state
  const d = t.demo
  const isReview = step === TOTAL_STEPS - 1
  const isSubmitting = status === 'submitting'

  const headingRef = useRef<HTMLHeadingElement>(null)
  const errorRef = useRef<HTMLDivElement>(null)
  const previousStep = useRef(step)

  useEffect(() => {
    if (previousStep.current !== step) headingRef.current?.focus()
    previousStep.current = step
  }, [step])

  useEffect(() => {
    if (status === 'error') errorRef.current?.focus()
  }, [status])

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (isSubmitting) return
    if (isReview) {
      void submit()
      return
    }
    const firstInvalid = goNext()
    if (firstInvalid) document.getElementById(`demo-${firstInvalid}`)?.focus()
  }

  if (status === 'success') return <DemoSuccess />

  const StepComponent = STEP_COMPONENTS[step]

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-labelledby="demo-step-title"
      className="rounded-lg border border-border bg-white p-6 shadow-card sm:p-8"
    >
      <DemoStepper />

      <h2 id="demo-step-title" ref={headingRef} tabIndex={-1} className="mb-6 text-2xl font-bold outline-none">
        <span className="mb-1 block text-sm font-semibold text-primary">
          {format(d.stepCounter, { current: step + 1, total: TOTAL_STEPS })}
        </span>
        {d.steps[step].title}
      </h2>

      <AnimatePresence mode="wait" custom={direction} initial={false}>
        <m.div
          key={step}
          custom={direction}
          variants={slide}
          initial="enter"
          animate="center"
          exit="exit"
          transition={easeStandard}
        >
          <StepComponent />
        </m.div>
      </AnimatePresence>

      {status === 'error' && (
        <div ref={errorRef} tabIndex={-1} className="mt-6 outline-none">
          <Alert role="alert" variant="error" title={d.error.title}>
            <p>{d.error.body}</p>
            <Button variant="secondary" size="sm" className="mt-3" onClick={() => void submit()}>
              <RefreshCw aria-hidden="true" />
              {d.error.retry}
            </Button>
          </Alert>
        </div>
      )}

      {/* Announces the loading state; the button also gets aria-busy */}
      <p aria-live="polite" className="sr-only">
        {isSubmitting ? d.nav.submitting : ''}
      </p>

      <div className="mt-8 flex flex-wrap-reverse justify-between gap-3 border-t border-border pt-6">
        {step > 0 ? (
          <Button variant="secondary" onClick={goBack} disabled={isSubmitting}>
            <ArrowLeft aria-hidden="true" />
            <Stable center render={(copy) => copy.demo.nav.back} />
          </Button>
        ) : (
          <span />
        )}
        <Button type="submit" loading={isSubmitting} className="grow sm:grow-0">
          {/* Room for every label in every language: switching language or step keeps it still */}
          <Stable
            center
            render={(copy) =>
              isReview ? (isSubmitting ? copy.demo.nav.submitting : copy.demo.nav.submit) : copy.demo.nav.next
            }
            reserve={(copy) => [copy.demo.nav.next, copy.demo.nav.submit]}
          />
          {!isReview && <ArrowRight aria-hidden="true" />}
        </Button>
      </div>
    </form>
  )
}
