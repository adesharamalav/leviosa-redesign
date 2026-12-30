import type { DemoErrorCode, DemoErrors, DemoField, DemoFormData } from '@/types/demoRequest'

/** Which fields belong to which step. The review step (index 3) has no inputs. */
export const STEP_FIELDS: DemoField[][] = [
  ['clinicName', 'clinicType', 'practitioners'],
  ['priorities', 'currentSystem', 'timeline', 'message'],
  ['name', 'role', 'email', 'phone', 'consent'],
  [],
]

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
/** Icelandic numbers: 7 digits, optional +354 / 00354 prefix, spaces and hyphens allowed */
const PHONE = /^(?:\+354|00354)?\d{7}$/

const requiredText = (value: string): DemoErrorCode | null => (value.trim() ? null : 'required')
const requiredChoice = (value: string): DemoErrorCode | null => (value ? null : 'choose')

const rules: { [K in DemoField]?: (value: DemoFormData[K]) => DemoErrorCode | null } = {
  clinicName: requiredText,
  clinicType: requiredChoice,
  practitioners: requiredChoice,
  priorities: (value) => (value.length > 0 ? null : 'prioritiesMin'),
  currentSystem: requiredText,
  timeline: requiredChoice,
  name: requiredText,
  role: requiredChoice,
  email: (value) => (!value.trim() ? 'required' : EMAIL.test(value.trim()) ? null : 'email'),
  phone: (value) => (!value.trim() || PHONE.test(value.replace(/[\s-]/g, '')) ? null : 'phone'),
  consent: (value) => (value ? null : 'consent'),
}

export function validateFields(fields: DemoField[], data: DemoFormData): DemoErrors {
  const errors: DemoErrors = {}
  for (const field of fields) {
    const rule = rules[field] as ((value: unknown) => DemoErrorCode | null) | undefined
    const error = rule?.(data[field])
    if (error) errors[field] = error
  }
  return errors
}

export const validateStep = (step: number, data: DemoFormData) => validateFields(STEP_FIELDS[step] ?? [], data)

/** First step index with an error, or -1 if the whole form is valid. */
export const firstInvalidStep = (data: DemoFormData) =>
  STEP_FIELDS.findIndex((_, step) => Object.keys(validateStep(step, data)).length > 0)
