export interface DemoFormData {
  clinicName: string
  clinicType: string
  practitioners: string
  priorities: string[]
  currentSystem: string
  timeline: string
  message: string
  name: string
  role: string
  email: string
  phone: string
  consent: boolean
}

export type DemoField = keyof DemoFormData

/** Keys into `demo.errors` in the content JSON. Validation stays language-agnostic. */
export type DemoErrorCode = 'required' | 'choose' | 'email' | 'phone' | 'prioritiesMin' | 'consent'

export type DemoErrors = Partial<Record<DemoField, DemoErrorCode>>

export type SubmitStatus = 'idle' | 'submitting' | 'error' | 'success'

export const emptyDemoForm: DemoFormData = {
  clinicName: '',
  clinicType: '',
  practitioners: '',
  priorities: [],
  currentSystem: '',
  timeline: '',
  message: '',
  name: '',
  role: '',
  email: '',
  phone: '',
  consent: false,
}
