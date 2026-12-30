import { useContext } from 'react'
import { DemoRequestContext } from './DemoRequestContext'

export function useDemoRequest() {
  const context = useContext(DemoRequestContext)
  if (!context) throw new Error('useDemoRequest must be used inside <DemoRequestProvider>')
  return context
}
