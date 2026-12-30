import { useContext } from 'react'
import { LoginDialogContext } from './LoginDialogContext'

export function useLoginDialog() {
  const context = useContext(LoginDialogContext)
  if (!context) throw new Error('useLoginDialog must be used inside <LoginDialogProvider>')
  return context
}
