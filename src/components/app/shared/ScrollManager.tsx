import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'
import { renderAllSections } from '@/lib/deferredSections'

/**
 * SPA navigation housekeeping:
 * - /page#section scrolls to the section, once deferred sections are rendered (retries briefly
 *   while a lazy page loads)
 * - a new page scrolls to top and moves focus to <main>, so screen-reader users
 *   aren't left on the link they clicked (focus order after route change).
 */
export function ScrollManager() {
  const { pathname, hash } = useLocation()
  const previousPath = useRef(pathname)

  useEffect(() => {
    const pageChanged = previousPath.current !== pathname
    previousPath.current = pathname

    if (hash) {
      let attempts = 0
      let timer: number | undefined
      let cancelled = false
      const tryScroll = () => {
        if (cancelled) return
        const target = document.getElementById(decodeURIComponent(hash.slice(1)))
        if (target) target.scrollIntoView({ block: 'start' })
        else if (attempts++ < 20) timer = window.setTimeout(tryScroll, 50)
      }
      // Deferred sections (home) render first, so the target and everything above it are real
      void renderAllSections().then(tryScroll)
      return () => {
        cancelled = true
        window.clearTimeout(timer)
      }
    }

    if (pageChanged) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      document.getElementById('main')?.focus({ preventScroll: true })
    }
  }, [pathname, hash])

  return null
}
