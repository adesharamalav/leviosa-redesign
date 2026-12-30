import { useState } from 'react'
import { AnimatePresence, m } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { ChoiceGroup } from '@/components/app/shared/ChoiceGroup'
import { FeatureCard } from '@/components/app/shared/FeatureCard'
import { FormField } from '@/components/app/shared/FormField'
import { Placeholder } from '@/components/app/shared/Placeholder'
import { Scribble } from '@/components/app/shared/Scribble'
import { tokens } from '@/theme/tokens'
import { CodeSample } from './DsSection'

const variants = ['primary', 'outline', 'secondary', 'ghost'] as const

export function ButtonShowcase() {
  return (
    <>
      <div className="grid gap-4">
        {variants.map((variant) => (
          <div key={variant} className="flex flex-wrap items-center gap-3">
            <span className="w-24 font-mono text-sm text-ink-muted">{variant}</span>
            <Button variant={variant}>Bóka kynningu</Button>
            <Button variant={variant} size="sm">
              Small
            </Button>
            <Button variant={variant} disabled>
              Disabled
            </Button>
            <Button variant={variant} loading>
              Loading
            </Button>
          </div>
        ))}
        <div className="surface-dark flex flex-wrap items-center gap-3 rounded-md bg-primary p-4">
          <span className="w-24 font-mono text-sm text-white">on primary</span>
          <Button variant="inverse">Inverse</Button>
          <Button variant="outline-inverse">Outline inverse</Button>
        </div>
        <div className="surface-dark flex flex-wrap items-center gap-3 rounded-md bg-ink p-4">
          <span className="w-24 font-mono text-sm text-white">on ink</span>
          <Button variant="mint">Mint</Button>
          <span className="text-sm text-slate-300">Tab here: the focus ring turns white on dark surfaces</span>
        </div>
      </div>
      <p className="mt-4 text-sm text-ink-muted">
        States: hover darkens/outlines, focus shows a 3px purple ring (white on dark/purple surfaces), disabled is 50%
        opacity with a not-allowed cursor, loading shows a spinner and sets <code>aria-busy</code>. Height is 48px (40px
        for <code>sm</code>), above the WCAG 2.5.8 target size.
      </p>
      <CodeSample>{`<Button variant="secondary" size="sm" loading={isSaving}>Vista</Button>

// Links that look like buttons keep link semantics:
<Link to="/book-demo" className={buttonVariants({ size: 'lg' })}>Bóka kynningu</Link>`}</CodeSample>
    </>
  )
}

export function FormShowcase() {
  const [chips, setChips] = useState<string[]>(['calendar'])
  const [size, setSize] = useState('')
  return (
    <>
      <div className="grid gap-6 lg:grid-cols-2">
        <FormField id="ds-default" label="Default" hint="Hint text is linked with aria-describedby">
          {(control) => <Input {...control} placeholder="Placeholder" />}
        </FormField>
        <FormField id="ds-error" label="Error" error="Vinsamlegast fylltu út þennan reit">
          {(control) => <Input {...control} defaultValue="" />}
        </FormField>
        <FormField id="ds-disabled" label="Disabled">
          {(control) => <Input {...control} disabled defaultValue="Read only value" />}
        </FormField>
        <FormField id="ds-select" label="Select" optionalLabel="optional">
          {(control) => (
            <Select {...control} defaultValue="">
              <option value="" disabled>
                Veldu hlutverk
              </option>
              <option>Stjórnandi</option>
              <option>Móttaka</option>
            </Select>
          )}
        </FormField>
        <FormField id="ds-textarea" label="Textarea" className="lg:col-span-2">
          {(control) => <Textarea {...control} rows={2} />}
        </FormField>
        <ChoiceGroup
          type="checkbox"
          id="ds-chips"
          name="ds-chips"
          legend="ChoiceGroup: checkbox chips"
          options={[
            { value: 'calendar', label: 'Dagatal' },
            { value: 'invoicing', label: 'Reikningar' },
            { value: 'kiosk', label: 'Komuskráning' },
          ]}
          value={chips}
          onChange={setChips}
        />
        <ChoiceGroup
          type="radio"
          appearance="card"
          id="ds-cards"
          name="ds-cards"
          legend="ChoiceGroup: radio cards"
          options={[
            { value: '1', label: '1' },
            { value: '2-5', label: '2–5' },
            { value: '6-15', label: '6–15' },
            { value: '16+', label: '16+' },
          ]}
          value={size}
          onChange={setSize}
          error={size ? undefined : 'Error state shown until a value is chosen'}
        />
      </div>
      <CodeSample>{`<FormField id="email" label="Netfang" error={errorText('email')}>
  {(control) => <Input {...control} type="email" autoComplete="email" />}
</FormField>`}</CodeSample>
    </>
  )
}

export function FeedbackShowcase() {
  return (
    <div className="grid gap-6">
      <div className="grid gap-3 lg:grid-cols-3">
        <Alert variant="info" title="Info">
          Static note. No live region.
        </Alert>
        <Alert variant="success" title="Success">
          Confirmation messages.
        </Alert>
        <Alert variant="error" title="Error">
          Add role="alert" when it must interrupt.
        </Alert>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge>soft</Badge>
        <Badge variant="neutral">neutral</Badge>
        <Badge variant="success">success</Badge>
        <Badge variant="danger">danger</Badge>
        <Placeholder />
        <Placeholder>Dæmi</Placeholder>
      </div>
      <p className="font-serif text-4xl text-primary">
        Scribble <Scribble colour="mint">highlight</Scribble> · <Scribble colour="peach">peach</Scribble> ·{' '}
        <Scribble colour="cyan">cyan</Scribble>
      </p>
      <p className="text-sm text-ink-muted">
        <code>&lt;Placeholder&gt;</code> marks unverified or illustrative content in the code. Visitors never see it:
        the badges appear only in review mode (add <code>?review</code> to the URL). Search the codebase for it before
        launch.
      </p>
      <div className="grid gap-4 md:grid-cols-3">
        <FeatureCard icon="calendar" title="FeatureCard" description="Icon, title and description from JSON content." />
        <FeatureCard
          variant="plain"
          imageSrc="/brand/key-features/feature-1.svg"
          title="Plain variant"
          description="Live key-features layout with the live site's own icon."
        />
        <FeatureCard
          icon="receipt"
          title="With placeholder"
          description="Unconfirmed scope is flagged inline."
          placeholder="Staðfesta umfang"
        />
      </div>
    </div>
  )
}

export function MotionShowcase() {
  const [run, setRun] = useState(0)
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <ul className="grid gap-2 text-sm">
        <li>
          <code>fast</code> {tokens.motion.fast}s: hover and colour changes
        </li>
        <li>
          <code>base</code> {tokens.motion.base}s: menus, step transitions
        </li>
        <li>
          <code>slow</code> {tokens.motion.slow}s: section reveal, progress
        </li>
        <li>
          Easing <code>cubic-bezier({tokens.motion.ease.join(', ')})</code>
        </li>
        <li>Only opacity and transform are animated. No blur, no looping animation.</li>
        <li>
          <code>prefers-reduced-motion</code> is respected globally via <code>MotionConfig reducedMotion="user"</code>.
        </li>
      </ul>
      <div className="grid content-start gap-3">
        <Button variant="secondary" onClick={() => setRun((n) => n + 1)}>
          Replay reveal <ArrowRight aria-hidden="true" />
        </Button>
        <div className="h-24 overflow-hidden rounded-md border border-dashed border-border p-4">
          <AnimatePresence mode="wait">
            <m.div
              key={run}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: tokens.motion.slow, ease: tokens.motion.ease }}
              className="rounded-md bg-primary-soft p-3 text-sm font-semibold text-primary"
            >
              Reveal (fadeUp preset)
            </m.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
