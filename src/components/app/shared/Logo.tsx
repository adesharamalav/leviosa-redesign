import { useId } from 'react'
import { Link } from 'react-router'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { cn } from '@/lib/utils'
import { BLOB_CLIP_PATH, BLOB_EASES, BLOB_FRAMES, LOGO_VIEWBOX, WORDMARK_PATHS } from './logoPaths'

const linkClass = 'inline-flex shrink-0 items-center'
const sizeClass = 'h-[34px] w-auto sm:h-[40px] lg:h-[46px]'

// The live loop: 8 s, a keyframe every second, each morph with the live file's cubic-bezier easing
const LOOP = {
  dur: '8s',
  values: BLOB_FRAMES.join(';'),
  keyTimes: BLOB_FRAMES.map((_, i) => i / (BLOB_FRAMES.length - 1)).join(';'),
  keySplines: BLOB_EASES.map((ease) => ease.join(' ')).join(';'),
}

/**
 * The live header logo: a purple wordmark with a mint blob that changes shape forever.
 * Rebuilt as one inline SVG with a native SVG animation (no Lottie player, no JavaScript per frame).
 * Like the live site it loops endlessly; only people who ask their OS for reduced motion get a still logo.
 */
function AnimatedLogo({ label, className }: { label: string; className?: string }) {
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const clipId = useId()

  return (
    <Link to="/" aria-label={label} className={cn(linkClass, className)}>
      <svg viewBox={LOGO_VIEWBOX} width={146} height={42} aria-hidden="true" focusable="false" className={sizeClass}>
        <clipPath id={clipId}>
          <path clipRule="evenodd" d={BLOB_CLIP_PATH} />
        </clipPath>
        <path d={BLOB_FRAMES[0]} clipPath={`url(#${clipId})`} className="fill-mint">
          {!reduceMotion && <animate attributeName="d" repeatCount="indefinite" calcMode="spline" {...LOOP} />}
        </path>
        {WORDMARK_PATHS.map((d) => (
          <path key={d.slice(0, 24)} d={d} className="fill-primary" />
        ))}
      </svg>
    </Link>
  )
}

/**
 * The live site's logo. The header uses the animated version (as on leviosa.is);
 * the footer's white logo is static there too.
 */
export function Logo({
  label,
  inverse = false,
  animated = false,
  className,
}: {
  label: string
  inverse?: boolean
  animated?: boolean
  className?: string
}) {
  if (animated && !inverse) return <AnimatedLogo label={label} className={className} />

  return (
    <Link to="/" aria-label={label} className={cn(linkClass, className)}>
      <img
        src={inverse ? '/brand/logo-footer.svg' : '/brand/logo-header.svg'}
        alt=""
        width={135}
        height={41}
        // The white logo is the footer's, always below the fold
        loading={inverse ? 'lazy' : undefined}
        decoding="async"
        className={sizeClass}
      />
    </Link>
  )
}
