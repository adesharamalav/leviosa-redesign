import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { LoginDialogContext } from './LoginDialogContext'

/**
 * Lets any component (utility bar, audience router, footer, patients page) open the staff-login dialog.
 * Remembers the trigger and returns focus to it on close (WCAG 2.4.3). MUI's own restore can't be
 * relied on: the input's autoFocus runs before MUI records the element to restore.
 */
export function LoginDialogProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)
  const triggerRef = useRef<HTMLElement | null>(null)

  const open = useCallback(() => {
    triggerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    setIsOpen(true)
  }, [])

  const close = useCallback(() => {
    setIsOpen(false)
    // After the focus trap releases
    setTimeout(() => triggerRef.current?.focus(), 0)
  }, [])

  const value = useMemo(() => ({ isOpen, open, close }), [isOpen, open, close])
  return <LoginDialogContext value={value}>{children}</LoginDialogContext>
}
