import type { ReactNode } from 'react'
import { Badge } from '@/components/ui/badge'
import { useLanguage } from '@/context/language/useLanguage'
import { isReviewMode } from '@/lib/reviewMode'

/**
 * Marks unverified or illustrative content in the code (search for <Placeholder> before launch).
 * Hidden on the site; shown only in review mode (`?review`). Defaults to "Needs confirmation".
 */
export function Placeholder({ children, className }: { children?: ReactNode; className?: string }) {
  const { t } = useLanguage()
  if (!isReviewMode) return null
  return (
    <Badge variant="placeholder" className={className}>
      {children ?? t.common.placeholder.tbc}
    </Badge>
  )
}
