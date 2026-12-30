import { useEffect, useId, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { AnimatePresence, m } from 'framer-motion'
import { ArrowRight, Menu, X } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { useLanguage } from '@/context/language/useLanguage'
import { cn } from '@/lib/utils'
import { tokens } from '@/theme/tokens'
import { LanguageSwitcher } from './LanguageSwitcher'
import { Logo } from './Logo'
import { Stable } from './Stable'

const linkClass =
  'block whitespace-nowrap rounded-full px-4 py-2 text-[15px] font-medium text-ink no-underline transition-colors hover:bg-primary-soft hover:text-primary 2xl:text-base'

/** Hash links (/#section) use <Link>; real pages use <NavLink> so aria-current="page" is set. */
function NavItem({ to, label, onClick }: { to: string; label: ReactNode; onClick?: () => void }) {
  if (to.includes('#')) {
    return (
      <Link to={to} className={linkClass} onClick={onClick}>
        {label}
      </Link>
    )
  }
  return (
    <NavLink to={to} onClick={onClick} className={({ isActive }) => cn(linkClass, isActive && 'text-primary')}>
      {label}
    </NavLink>
  )
}

/**
 * Same layout as the live header (logo left, links + purple "Book a demo" pill right),
 * including its behaviour of turning into a floating white bar with the purple shadow on scroll.
 */
export function SiteHeader() {
  const { t } = useLanguage()
  const nav = t.common.nav
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const menuId = useId()
  const location = useLocation()

  // Close the mobile menu on navigation (state adjusted during render, no extra effect pass)
  const [lastLocation, setLastLocation] = useState(location.key)
  if (lastLocation !== location.key) {
    setLastLocation(location.key)
    setMenuOpen(false)
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setMenuOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  const floating = scrolled || menuOpen
  // The card floats 8/16 px in from the screen edge, so its padding is the page padding (20/32/48,
  // container-wide) minus that gap, and its max width is 1440 − 2 × 16. That puts the header's
  // content exactly on the hero's and footer's edges at every width.
  const inset = 'px-3 sm:px-4 lg:px-8'

  return (
    <header className="sticky top-0 z-50 px-2 sm:px-4">
      <div
        className={cn(
          'mx-auto max-w-[1408px] rounded-b-lg transition-[background-color,box-shadow] duration-300',
          floating ? 'bg-white shadow-card' : 'bg-transparent',
        )}
      >
        <div className={cn('flex min-h-20 items-center gap-6 lg:min-h-22', inset)}>
          <Logo label={nav.homeLabel} animated />

          <nav aria-label={nav.label} className="ml-auto hidden xl:block">
            <ul className="flex gap-1">
              {/* Header labels keep the width of their longest language (<Stable>), so switching
                  language never slides the toggle out from under the pointer */}
              {nav.items.map((item, index) => (
                <li key={item.to}>
                  <NavItem
                    to={item.to}
                    label={<Stable center render={(copy) => copy.common.nav.items[index].label} />}
                  />
                </li>
              ))}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-2 xl:ml-2">
            {/* Phones have no room in the bar (logo + CTA + menu fill it), so there the toggle lives in the menu panel */}
            <span className="hidden h-5 w-px bg-border xl:block" aria-hidden="true" />
            <LanguageSwitcher className="hidden sm:flex" />
            <Link to="/book-demo" className={buttonVariants({ size: 'md' })}>
              <Stable center render={(copy) => copy.common.nav.bookDemo} />
              <ArrowRight aria-hidden="true" className="hidden sm:block" />
            </Link>
            <button
              type="button"
              className={cn(buttonVariants({ variant: 'ghost', size: 'md' }), 'px-3 xl:hidden')}
              aria-expanded={menuOpen}
              aria-controls={menuId}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
              {/* Room for both labels too, so opening the menu doesn't move the bar either */}
              <span className="sr-only sm:not-sr-only">
                <Stable
                  center
                  render={(copy) => (menuOpen ? copy.common.nav.closeMenu : copy.common.nav.menu)}
                  reserve={(copy) => [copy.common.nav.menu, copy.common.nav.closeMenu]}
                />
              </span>
            </button>
          </div>
        </div>

        {/* Mobile menu: disclosure pattern (not a modal), so no focus trap is needed */}
        <AnimatePresence initial={false}>
          {menuOpen && (
            <m.nav
              id={menuId}
              aria-label={nav.label}
              className="overflow-hidden xl:hidden"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: tokens.motion.base, ease: tokens.motion.ease }}
            >
              <ul className={cn('grid gap-1 border-t border-border py-4', inset)}>
                {nav.items.map((item) => (
                  <li key={item.to}>
                    <NavItem {...item} onClick={() => setMenuOpen(false)} />
                  </li>
                ))}
                <li className="mt-2 border-t border-border px-4 pt-3 sm:hidden">
                  <LanguageSwitcher showLabel />
                </li>
                <li className="mt-2">
                  <a
                    href={`mailto:${t.common.footer.email}`}
                    className={buttonVariants({ variant: 'outline', fullWidth: true })}
                  >
                    {nav.contact}
                  </a>
                </li>
              </ul>
            </m.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}
