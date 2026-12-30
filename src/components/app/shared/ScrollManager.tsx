import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'

/**
 * SPA navigation housekeeping:
 * - /page#section scrolls to the section (retries briefly while lazy pages load)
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
      const tryScroll = () => {
        const target = document.getElementById(decodeURIComponent(hash.slice(1)))
        if (target) target.scrollIntoView({ block: 'start' })
        else if (attempts++ < 20) timer = window.setTimeout(tryScroll, 50)
      }
      tryScroll()
      return () => window.clearTimeout(timer)
    }

    if (pageChanged) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      document.getElementById('main')?.focus({ preventScroll: true })
    }
  }, [pathname, hash])

  return null
}
