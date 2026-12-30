import { createContext } from 'react'
import type { DemoErrorCode, DemoErrors, DemoField, DemoFormData } from '@/types/demoRequest'
import type { DemoRequestState } from './demoRequestReducer'

export interface DemoRequestContextValue {
  state: DemoRequestState
  /** Errors for the current step (always computed, shown only when visible) */
  errors: DemoErrors
  /** Error to display for a field: only after blur or a failed "Next" (avoids shouting at users while typing) */
  visibleError: (field: DemoField) => DemoErrorCode | undefined
  updateField: <K extends DemoField>(field: K, value: DemoFormData[K]) => void
  touchField: (field: DemoField) => void
  /** Validates the step. Returns the first invalid field (to focus) or null if it advanced. */
  goNext: () => DemoField | null
  goBack: () => void
  goTo: (step: number) => void
  submit: () => Promise<void>
  setSimulateError: (value: boolean) => void
  reset: () => void
}

export const DemoRequestContext = createContext<DemoRequestContextValue | null>(null)
