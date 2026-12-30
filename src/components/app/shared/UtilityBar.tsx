import { Link } from 'react-router'
import { CalendarDays, LogIn, UserRound } from 'lucide-react'
import { useLanguage } from '@/context/language/useLanguage'
import { useLoginDialog } from '@/context/login-dialog/useLoginDialog'
import { LanguageSwitcher } from './LanguageSwitcher'

const itemClass =
  'inline-flex min-h-9 items-center gap-1.5 rounded-sm px-2 text-[13px] sm:px-3 sm:text-sm text-white/90 no-underline transition-colors hover:bg-white/10 hover:text-white'

/**
 * New: persistent shortcuts for existing users (Support: "patients can't find where to log in
 * or book"). On the live site, login is only a footer link to a staging server and patients
 * have no entry point at all.
 */
export function UtilityBar() {
  const { t } = useLanguage()
  const { open } = useLoginDialog()
  const u = t.common.utility

  return (
    <div className="surface-dark relative z-[60] bg-ink">
      <nav
        aria-label={u.label}
        className="container-page flex min-h-10 items-center justify-between gap-1 sm:justify-end"
      >
        <ul className="flex items-center gap-0.5 sm:gap-1">
          <li className="hidden md:block">
            <Link to="/patients#book" className={itemClass}>
              <CalendarDays className="size-4" aria-hidden="true" />
              {u.book}
            </Link>
          </li>
          <li>
            <a href={u.portalUrl} className={itemClass}>
              <UserRound className="size-4" aria-hidden="true" />
              {/* Short label on small screens keeps the bar on one line */}
              <span className="sm:hidden">{u.portalShort}</span>
              <span className="hidden sm:inline">{u.portal}</span>
            </a>
          </li>
          <li>
            <button type="button" onClick={open} className={itemClass}>
              <LogIn className="size-4" aria-hidden="true" />
              <span className="sm:hidden">{u.staffLoginShort}</span>
              <span className="hidden sm:inline">{u.staffLogin}</span>
            </button>
          </li>
        </ul>
        <span className="mx-2 hidden h-[18px] w-px bg-white/25 sm:block" aria-hidden="true" />
        <LanguageSwitcher />
      </nav>
    </div>
  )
}
