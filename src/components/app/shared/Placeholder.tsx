import type { ReactNode } from 'react'
import { Badge } from '@/components/ui/badge'
import { useLanguage } from '@/context/language/useLanguage'

/** Visibly flags unverified or illustrative content, as the brief requires. Defaults to "Needs confirmation". */
export function Placeholder({ children, className }: { children?: ReactNode; className?: string }) {
  const { t } = useLanguage()
  return (
    <Badge variant="placeholder" className={className}>
      {children ?? t.common.placeholder.tbc}
    </Badge>
  )
}
