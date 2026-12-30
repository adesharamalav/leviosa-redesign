import { Badge } from '@/components/ui/badge'
import { contrastRatio } from '@/lib/utils'
import { colorTokens } from '@/theme/tokens'

const WHITE = '#FFFFFF'
const INK = colorTokens.ink.value

/** Contrast is computed live from the token values, so a token change can't silently break AA. */
function ContrastBadge({ ratio, label }: { ratio: number; label: string }) {
  const level = ratio >= 4.5 ? 'AA text' : ratio >= 3 ? 'AA UI/large' : 'Decorative'
  return (
    <Badge variant={ratio >= 4.5 ? 'success' : ratio >= 3 ? 'soft' : 'neutral'}>
      {label} {ratio.toFixed(1)}:1 · {level}
    </Badge>
  )
}

export function ColorTokens() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Object.entries(colorTokens).map(([name, token]) => {
        const onWhite = contrastRatio(token.value, WHITE)
        const withInk = contrastRatio(token.value, INK)
        return (
          <li key={name} className="overflow-hidden rounded-md border border-border">
            <div className="h-16 border-b border-border" style={{ backgroundColor: token.value }} />
            <div className="grid gap-1.5 p-3 text-sm">
              <p className="flex items-baseline justify-between gap-2">
                <code className="font-semibold">--color-{name}</code>
                <span className="font-mono text-ink-muted">{token.value}</span>
              </p>
              <p className="text-ink-muted">{token.role}</p>
              <p className="text-xs text-ink-muted">Source: {token.source}</p>
              <div className="flex flex-wrap gap-1">
                {onWhite >= withInk ? (
                  <ContrastBadge ratio={onWhite} label="on white" />
                ) : (
                  <ContrastBadge ratio={withInk} label="ink text" />
                )}
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
