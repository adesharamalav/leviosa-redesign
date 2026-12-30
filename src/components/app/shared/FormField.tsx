import type { ReactNode } from 'react'
import { CircleAlert } from 'lucide-react'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

export function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="flex items-center gap-1.5 text-[0.8125rem] font-semibold text-danger">
      <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
      {children}
    </p>
  )
}

export interface FieldControlProps {
  id: string
  'aria-describedby'?: string
  'aria-invalid'?: true
}

interface FormFieldProps {
  id: string
  label: string
  hint?: string
  error?: string
  optionalLabel?: string
  className?: string
  /** Render prop: receives the ids/ARIA wiring so any control (Input, Select, Textarea) gets labelled consistently. */
  children: (control: FieldControlProps) => ReactNode
}

/** Label + control + hint + error, wired with aria-describedby / aria-invalid (WCAG 1.3.1, 3.3.1, 3.3.2). */
export function FormField({ id, label, hint, error, optionalLabel, className, children }: FormFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined

  return (
    <div className={cn('grid gap-1.5', className)}>
      <Label htmlFor={id}>
        {label}
        {optionalLabel && <span className="font-normal text-ink-muted"> ({optionalLabel})</span>}
      </Label>
      {hint && (
        <p id={hintId} className="text-[0.8125rem] text-ink-muted">
          {hint}
        </p>
      )}
      {children({ id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined })}
      {error && errorId && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  )
}
