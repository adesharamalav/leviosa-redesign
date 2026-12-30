import { Check } from 'lucide-react'
import type { Content } from '@/data'
import { cn } from '@/lib/utils'
import { FieldError } from './FormField'
import { Stable } from './Stable'

interface Option {
  value: string
  label: string
}

type ChoiceGroupProps = {
  /** id is put on the first input so validation can focus it */
  id: string
  name: string
  legend: string
  hint?: string
  error?: string
  options: Option[]
  /** The same options from any language's copy: each label then keeps its longest language's
      size, so switching language doesn't reflow the choices */
  optionsFor?: (copy: Content) => Option[]
  appearance?: 'chip' | 'card'
  onBlur?: () => void
  className?: string
} & (
  | { type: 'radio'; value: string; onChange: (value: string) => void }
  | { type: 'checkbox'; value: string[]; onChange: (value: string[]) => void }
)

/**
 * Native radios/checkboxes inside a fieldset, styled as chips or cards.
 * Native inputs give keyboard support (arrows for radios, space for checkboxes) and
 * screen-reader semantics for free, which custom aria-pressed buttons do not.
 */
export function ChoiceGroup(props: ChoiceGroupProps) {
  const { id, name, legend, hint, error, options, optionsFor, appearance = 'chip', onBlur, className } = props
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined

  const isChecked = (value: string) => (props.type === 'radio' ? props.value === value : props.value.includes(value))

  const toggle = (value: string) => {
    if (props.type === 'radio') props.onChange(value)
    else props.onChange(isChecked(value) ? props.value.filter((v) => v !== value) : [...props.value, value])
  }

  return (
    <fieldset className={cn('grid gap-1.5', className)} aria-describedby={describedBy}>
      <legend className="mb-1.5 text-[0.9375rem] font-semibold text-ink">{legend}</legend>
      {hint && (
        <p id={hintId} className="text-[0.8125rem] text-ink-muted">
          {hint}
        </p>
      )}
      <div className={cn('mt-1 flex flex-wrap gap-2', appearance === 'card' && 'grid grid-cols-2 xl:grid-cols-4')}>
        {options.map((option, index) => {
          const checked = isChecked(option.value)
          return (
            <label
              key={option.value}
              className={cn(
                'relative inline-flex min-h-11 cursor-pointer items-center gap-2 border-[1.5px] bg-white text-[0.9375rem] text-ink transition-colors select-none',
                'hover:border-ink-muted has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus',
                appearance === 'chip' ? 'rounded-full px-4' : 'justify-center rounded-md px-3 py-2 text-center',
                checked ? 'border-primary bg-primary-soft font-semibold text-primary' : 'border-border',
                error && !checked && 'border-danger/60',
              )}
            >
              <input
                id={index === 0 ? id : undefined}
                type={props.type}
                name={name}
                value={option.value}
                checked={checked}
                onChange={() => toggle(option.value)}
                onBlur={onBlur}
                aria-invalid={error ? true : undefined}
                className="sr-only"
              />
              {props.type === 'checkbox' && checked && <Check className="size-4" aria-hidden="true" />}
              {optionsFor ? (
                <Stable center={appearance === 'card'} render={(copy) => optionsFor(copy)[index]?.label} />
              ) : (
                option.label
              )}
            </label>
          )
        })}
      </div>
      {error && errorId && <FieldError id={errorId}>{error}</FieldError>}
    </fieldset>
  )
}
