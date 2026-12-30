import { cn } from '@/lib/utils'
import { Icon } from './Icon'
import { Placeholder } from './Placeholder'

interface FeatureCardProps {
  /** lucide icon name (from JSON) shown in the live site's 64px lavender tile */
  icon?: string
  /** or the live site's own SVG icon */
  imageSrc?: string
  title: string
  description: string
  placeholder?: string
  /** `plain` = live key-features layout (no box); `card` = white card with the purple shadow */
  variant?: 'plain' | 'card'
  className?: string
}

export function FeatureCard({
  icon,
  imageSrc,
  title,
  description,
  placeholder,
  variant = 'card',
  className,
}: FeatureCardProps) {
  return (
    <div
      className={cn(
        'h-full',
        variant === 'card' && 'rounded-lg bg-white p-6 shadow-card',
        variant === 'plain' && 'flex gap-5',
        className,
      )}
    >
      {imageSrc ? (
        <img src={imageSrc} alt="" width={64} height={64} loading="lazy" className="size-16 shrink-0" />
      ) : (
        icon && (
          <span
            className={cn(
              'grid size-16 shrink-0 place-items-center rounded-sm bg-primary-soft text-primary',
              variant === 'card' && 'mb-5',
            )}
          >
            <Icon name={icon} className="size-7" strokeWidth={1.75} />
          </span>
        )
      )}
      <div>
        <h3 className="mb-2 text-[23px]">{title}</h3>
        <p className="text-base leading-relaxed text-ink">
          {description} {placeholder && <Placeholder>{placeholder}</Placeholder>}
        </p>
      </div>
    </div>
  )
}
