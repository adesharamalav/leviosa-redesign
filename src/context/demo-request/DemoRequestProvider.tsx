import { useCallback, useEffect, useMemo, useReducer, type ReactNode } from 'react'
import { firstInvalidStep, validateStep } from '@/lib/validation/demoRequest'
import { submitDemoRequest } from '@/services/demoRequestApi'
import { emptyDemoForm, type DemoField, type DemoFormData } from '@/types/demoRequest'
import { DemoRequestContext } from './DemoRequestContext'
import { createInitialState, demoRequestReducer } from './demoRequestReducer'

const DRAFT_KEY = 'leviosa.demoDraft'

/** Restore an unfinished draft so a refresh on a slow connection doesn't lose answers. */
function loadDraft(): DemoFormData {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY)
    return raw ? { ...emptyDemoForm, ...(JSON.parse(raw) as Partial<DemoFormData>) } : emptyDemoForm
  } catch {
    return emptyDemoForm
  }
}

/** Scoped to the demo page: the form state is not global app state. */
export function DemoRequestProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(demoRequestReducer, undefined, () => createInitialState(loadDraft()))
  const { step, data, touched, showStepErrors, simulateError } = state

  useEffect(() => {
    try {
      if (state.status === 'success') sessionStorage.removeItem(DRAFT_KEY)
      else sessionStorage.setItem(DRAFT_KEY, JSON.stringify(data))
    } catch {
      /* storage unavailable */
    }
  }, [data, state.status])

  const errors = useMemo(() => validateStep(step, data), [step, data])

  const visibleError = useCallback(
    (field: DemoField) => (touched[field] || showStepErrors ? errors[field] : undefined),
    [errors, touched, showStepErrors],
  )

  const updateField = useCallback(<K extends DemoField>(field: K, value: DemoFormData[K]) => {
    dispatch({ type: 'update', field, value })
  }, [])

  const touchField = useCallback((field: DemoField) => dispatch({ type: 'touch', field }), [])

  const goNext = useCallback(() => {
    const invalid = Object.keys(errors) as DemoField[]
    if (invalid.length > 0) {
      dispatch({ type: 'showStepErrors' })
      return invalid[0]
    }
    dispatch({ type: 'goTo', step: step + 1 })
    return null
  }, [errors, step])

  const goBack = useCallback(() => dispatch({ type: 'goTo', step: step - 1 }), [step])
  const goTo = useCallback((target: number) => dispatch({ type: 'goTo', step: target }), [])

  const submit = useCallback(async () => {
    // Guard: never submit an invalid form, even if a step was skipped
    const invalidStep = firstInvalidStep(data)
    if (invalidStep !== -1) {
      dispatch({ type: 'goTo', step: invalidStep })
      return
    }
    dispatch({ type: 'submitStart' })
    try {
      const { reference } = await submitDemoRequest(data, { simulateError })
      dispatch({ type: 'submitSuccess', reference })
    } catch {
      dispatch({ type: 'submitError' })
    }
  }, [data, simulateError])

  const setSimulateError = useCallback((value: boolean) => dispatch({ type: 'setSimulateError', value }), [])
  const reset = useCallback(() => dispatch({ type: 'reset' }), [])

  const value = useMemo(
    () => ({
      state,
      errors,
      visibleError,
      updateField,
      touchField,
      goNext,
      goBack,
      goTo,
      submit,
      setSimulateError,
      reset,
    }),
    [state, errors, visibleError, updateField, touchField, goNext, goBack, goTo, submit, setSimulateError, reset],
  )

  return <DemoRequestContext value={value}>{children}</DemoRequestContext>
}
