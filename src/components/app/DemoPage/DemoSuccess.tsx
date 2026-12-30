import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { m } from 'framer-motion'
import { Button, buttonVariants } from '@/components/ui/button'
import { isReviewMode } from '@/lib/reviewMode'
import { Placeholder } from '@/components/app/shared/Placeholder'
import { useLanguage } from '@/context/language/useLanguage'
import { useDemoRequest } from '@/context/demo-request/useDemoRequest'
import { format } from '@/lib/utils'

export function DemoSuccess() {
  const { t } = useLanguage()
  const { state, reset } = useDemoRequest()
  const s = t.demo.success
  const headingRef = useRef<HTMLHeadingElement>(null)

  // Move focus to the confirmation so screen readers announce it
  useEffect(() => headingRef.current?.focus(), [])

  return (
    <m.div
      className="rounded-lg border border-border bg-white p-8 text-center shadow-card sm:p-12"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <svg viewBox="0 0 52 52" className="mx-auto mb-6 size-16 text-success" aria-hidden="true">
        <m.circle
          cx="26"
          cy="26"
          r="24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.5 }}
        />
        <m.path
          d="M15 27l7 7 15-16"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.35, delay: 0.45 }}
        />
      </svg>
      <h2 ref={headingRef} tabIndex={-1} className="mb-3 text-3xl font-bold outline-none">
        {s.title}
      </h2>
      <p className="mx-auto max-w-md text-lg text-ink-muted">{format(s.body, { email: state.data.email })}</p>

      <dl className="mx-auto mt-8 grid max-w-sm gap-2 rounded-md bg-surface-alt p-4 text-left text-[0.9375rem]">
        <div className="flex justify-between gap-4">
          <dt className="text-ink-muted">{s.reference}</dt>
          <dd className="m-0 font-mono font-semibold">{state.reference}</dd>
        </div>
        {/* No confirmed response time yet, so the row only appears in review mode */}
        {isReviewMode && (
          <div className="flex justify-between gap-4">
            <dt className="text-ink-muted">{s.responseTime}</dt>
            <dd className="m-0">
              <Placeholder>{s.responseTimePlaceholder}</Placeholder>
            </dd>
          </div>
        )}
      </dl>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className={buttonVariants()}>
          {s.home}
        </Link>
        <Button variant="secondary" onClick={reset}>
          {s.again}
        </Button>
      </div>
    </m.div>
  )
}
