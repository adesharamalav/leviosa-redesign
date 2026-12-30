import { createContext } from 'react'

export interface LoginDialogContextValue {
  isOpen: boolean
  open: () => void
  close: () => void
}

export const LoginDialogContext = createContext<LoginDialogContextValue | null>(null)
