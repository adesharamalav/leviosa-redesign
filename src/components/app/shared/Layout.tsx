import { lazy, Suspense, useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import { useLanguage } from '@/context/language/useLanguage'
import { useLoginDialog } from '@/context/login-dialog/useLoginDialog'
import { usePrefetchRoutes } from '@/hooks/usePrefetchRoutes'
import { lazySection } from '@/lib/lazySection'
import { ChatWidget } from './chat/ChatWidget'
import { ScrollManager } from './ScrollManager'
import { SectionErrorBoundary } from './SectionErrorBoundary'
import { SiteHeader } from './SiteHeader'

// The footer is below the fold on every page: deferred like the home sections (placeholder in its colour)
const SiteFooter = lazySection(
  () => import('./SiteFooter').then((module) => ({ default: module.SiteFooter })),
  'min-h-[1760px] bg-primary lg:min-h-[870px]',
)

// The dialog (and MUI with it) is code-split: it loads on first open, or is prefetched when the browser is idle.
const loadLoginDialog = () => import('./LoginDialog').then((module) => ({ default: module.LoginDialog }))
const LoginDialog = lazy(loadLoginDialog)

function LazyLoginDialog() {
  const { isOpen } = useLoginDialog()
  const [mounted, setMounted] = useState(false)
  // Stay mounted after the first open so the close transition and remembered input survive
  if (isOpen && !mounted) setMounted(true)

  useEffect(() => {
    const prefetch = () => void loadLoginDialog()
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(prefetch, { timeout: 5000 })
      return () => window.cancelIdleCallback(id)
    }
    const timer = setTimeout(prefetch, 3000)
    return () => clearTimeout(timer)
  }, [])

  return mounted ? (
    <Suspense fallback={null}>
      <LoginDialog />
    </Suspense>
  ) : null
}

/** A page chunk that fails to load (offline, or replaced by a new deploy) gets a way out, not a blank page. */
function PageError() {
  const { t } = useLanguage()
  return (
    <div className="container-page py-24" role="alert">
      <p className="text-lg">{t.common.loadError}</p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="mt-4 inline-flex min-h-11 items-center font-medium text-primary underline decoration-primary/30 underline-offset-4 hover:decoration-primary"
      >
        {t.common.reload}
      </button>
    </div>
  )
}

function PageFallback() {
  const { t } = useLanguage()
  return (
    <div className="container-page py-24 text-ink-muted" role="status">
      {t.common.loading}
    </div>
  )
}

/** Shell shared by every route: skip link, header (with the language toggle), footer, staff-login dialog, chat assistant. */
export function Layout() {
  const { t } = useLanguage()
  const { pathname } = useLocation()
  usePrefetchRoutes()
  return (
    <>
      <a
        href="#main"
        onClick={(event) => {
          event.preventDefault()
          document.getElementById('main')?.focus()
        }}
        className="sr-only z-[100] rounded-md bg-ink px-4 py-3 text-white focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        {t.common.skipLink}
      </a>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="outline-none">
        {/* Keyed by page, so leaving a page that failed to load clears the error */}
        <SectionErrorBoundary key={pathname} fallback={<PageError />}>
          <Suspense fallback={<PageFallback />}>
            <Outlet />
          </Suspense>
        </SectionErrorBoundary>
      </main>
      <SiteFooter />
      <ChatWidget />
      <LazyLoginDialog />
      <ScrollManager />
    </>
  )
}
