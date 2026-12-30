import { Link } from 'react-router'
import { cn } from '@/lib/utils'

/** The live site's logo files (public/brand). Purple wordmark on light surfaces, white on purple. */
export function Logo({ label, inverse = false, className }: { label: string; inverse?: boolean; className?: string }) {
  return (
    <Link to="/" aria-label={label} className={cn('inline-flex shrink-0 items-center', className)}>
      <img
        src={inverse ? '/brand/logo-footer.svg' : '/brand/logo-header.svg'}
        alt=""
        width={135}
        height={41}
        className="h-[34px] w-auto sm:h-[41px]"
      />
    </Link>
  )
}
