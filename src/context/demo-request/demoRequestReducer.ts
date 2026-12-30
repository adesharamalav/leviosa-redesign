import { emptyDemoForm, type DemoField, type DemoFormData, type SubmitStatus } from '@/types/demoRequest'

export const TOTAL_STEPS = 4

export interface DemoRequestState {
  step: number
  /** 1 = forward, -1 = back. Drives the slide direction of step transitions. */
  direction: 1 | -1
  data: DemoFormData
  touched: Partial<Record<DemoField, boolean>>
  /** Set when the user presses "Next" on an invalid step: reveals every error on that step. */
  showStepErrors: boolean
  status: SubmitStatus
  simulateError: boolean
  reference: string | null
}

export type DemoRequestAction =
  | { type: 'update'; field: DemoField; value: DemoFormData[DemoField] }
  | { type: 'touch'; field: DemoField }
  | { type: 'showStepErrors' }
  | { type: 'goTo'; step: number }
  | { type: 'submitStart' }
  | { type: 'submitError' }
  | { type: 'submitSuccess'; reference: string }
  | { type: 'setSimulateError'; value: boolean }
  | { type: 'reset' }

export const createInitialState = (data: DemoFormData = emptyDemoForm): DemoRequestState => ({
  step: 0,
  direction: 1,
  data,
  touched: {},
  showStepErrors: false,
  status: 'idle',
  simulateError: false,
  reference: null,
})

export function demoRequestReducer(state: DemoRequestState, action: DemoRequestAction): DemoRequestState {
  switch (action.type) {
    case 'update':
      return {
        ...state,
        data: { ...state.data, [action.field]: action.value },
        // Editing after a failed submit returns the form to a neutral state
        status: state.status === 'error' ? 'idle' : state.status,
      }
    case 'touch':
      return { ...state, touched: { ...state.touched, [action.field]: true } }
    case 'showStepErrors':
      return { ...state, showStepErrors: true }
    case 'goTo': {
      const step = Math.min(Math.max(action.step, 0), TOTAL_STEPS - 1)
      return { ...state, step, direction: step >= state.step ? 1 : -1, showStepErrors: false, status: 'idle' }
    }
    case 'submitStart':
      return { ...state, status: 'submitting' }
    case 'submitError':
      return { ...state, status: 'error' }
    case 'submitSuccess':
      return { ...state, status: 'success', reference: action.reference }
    case 'setSimulateError':
      return { ...state, simulateError: action.value }
    case 'reset':
      return createInitialState()
  }
}
