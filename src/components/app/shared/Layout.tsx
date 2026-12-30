import { lazy, Suspense, useEffect, useState } from 'react'
import { Outlet } from 'react-router'
import { useLanguage } from '@/context/language/useLanguage'
import { useLoginDialog } from '@/context/login-dialog/useLoginDialog'
import { ChatWidget } from './chat/ChatWidget'
import { ScrollManager } from './ScrollManager'
import { SiteFooter } from './SiteFooter'
import { SiteHeader } from './SiteHeader'
import { UtilityBar } from './UtilityBar'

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

function PageFallback() {
  const { t } = useLanguage()
  return (
    <div className="container-page py-24 text-ink-muted" role="status">
      {t.common.loading}
    </div>
  )
}

/** Shell shared by every route: skip link, utility bar, header, footer, staff-login dialog, chat assistant. */
export function Layout() {
  const { t } = useLanguage()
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
      <UtilityBar />
      <SiteHeader />
      <main id="main" tabIndex={-1} className="outline-none">
        <Suspense fallback={<PageFallback />}>
          <Outlet />
        </Suspense>
      </main>
      <SiteFooter />
      <ChatWidget />
      <LazyLoginDialog />
      <ScrollManager />
    </>
  )
}
