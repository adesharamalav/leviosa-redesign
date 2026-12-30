import { Button } from '@/components/ui/button'
import { useLanguage } from '@/context/language/useLanguage'
import { useDemoRequest } from '@/context/demo-request/useDemoRequest'
import { isReviewMode } from '@/lib/reviewMode'

interface Option {
  value: string
  label: string
}

/** Review before sending, with an Edit link per section (avoids re-walking the whole flow). */
export function StepReview() {
  const { t } = useLanguage()
  const { state, goTo, setSimulateError } = useDemoRequest()
  const d = t.demo
  const f = d.fields
  const data = state.data
  const empty = d.review.empty

  const labelFor = (options: Option[], value: string) => options.find((o) => o.value === value)?.label ?? empty

  const sections = [
    {
      step: 0,
      title: d.review.sections.clinic,
      rows: [
        [f.clinicName.label, data.clinicName],
        [f.clinicType.label, labelFor(f.clinicType.options, data.clinicType)],
        [f.practitioners.label, labelFor(f.practitioners.options, data.practitioners)],
      ],
    },
    {
      step: 1,
      title: d.review.sections.needs,
      rows: [
        [f.priorities.label, data.priorities.map((p) => labelFor(f.priorities.options, p)).join(', ')],
        [f.currentSystem.label, data.currentSystem],
        [f.timeline.label, labelFor(f.timeline.options, data.timeline)],
        [f.message.label, data.message],
      ],
    },
    {
      step: 2,
      title: d.review.sections.contact,
      rows: [
        [f.name.label, data.name],
        [f.role.label, labelFor(f.role.options, data.role)],
        [f.email.label, data.email],
        [f.phone.label, data.phone],
      ],
    },
  ]

  return (
    <div className="grid gap-6">
      {sections.map((section) => (
        <section
          key={section.step}
          aria-labelledby={`review-${section.step}`}
          className="rounded-md border border-border p-4"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 id={`review-${section.step}`} className="font-semibold">
              {section.title}
            </h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => goTo(section.step)}
              disabled={state.status === 'submitting'}
              aria-label={`${d.nav.edit}: ${section.title}`}
            >
              {d.nav.edit}
            </Button>
          </div>
          <dl className="grid gap-x-4 gap-y-2 text-[0.9375rem] sm:grid-cols-[minmax(0,220px)_1fr]">
            {section.rows.map(([label, value], index) => (
              <div key={index} className="contents">
                <dt className="text-ink-muted">{label}</dt>
                <dd className="m-0 font-medium break-words">{value || empty}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}

      {/* Review-mode control (`?review`) so assessors can see the error state. Visitors never see it. */}
      {isReviewMode && (
        <div className="rounded-md border border-dashed border-accent bg-placeholder-soft p-4 text-sm">
          <p className="mb-2 font-semibold text-placeholder uppercase">{d.review.prototypeTitle}</p>
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={state.simulateError}
              onChange={(event) => setSimulateError(event.target.checked)}
              className="mt-0.5 size-5 shrink-0 accent-accent"
              aria-describedby="simulate-hint"
            />
            <span>
              {d.review.simulateError}
              <span id="simulate-hint" className="block text-ink-muted">
                {d.review.simulateHint}
              </span>
            </span>
          </label>
        </div>
      )}
    </div>
  )
}
