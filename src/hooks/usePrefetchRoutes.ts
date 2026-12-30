import { useEffect } from 'react'
import { prefetchRoute } from '@/lib/routeLoaders'

/**
 * Fetches a page's code as soon as the visitor shows intent to go there: pointing at, focusing
 * or touching any internal link, wherever it is on the page (one listener, so new links need no
 * wiring). When the browser is idle it also fetches the demo-request page, the site's main
 * goal, unless the visitor has asked to save data.
 */
export function usePrefetchRoutes() {
  useEffect(() => {
    const onIntent = (event: Event) => {
      const link = (event.target as Element | null)?.closest?.('a[href]')
      if (!(link instanceof HTMLAnchorElement) || link.origin !== window.location.origin) return
      prefetchRoute(link.pathname)
    }
    const options = { passive: true, capture: true }
    document.addEventListener('pointerover', onIntent, options)
    document.addEventListener('focusin', onIntent, options)
    document.addEventListener('touchstart', onIntent, options)

    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    let idle: number | undefined
    if (!connection?.saveData) {
      const prefetchDemo = () => prefetchRoute('/book-demo')
      idle =
        typeof window.requestIdleCallback === 'function'
          ? window.requestIdleCallback(prefetchDemo, { timeout: 8000 })
          : window.setTimeout(prefetchDemo, 4000)
    }

    return () => {
      document.removeEventListener('pointerover', onIntent, options)
      document.removeEventListener('focusin', onIntent, options)
      document.removeEventListener('touchstart', onIntent, options)
      if (idle !== undefined) {
        if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idle)
        window.clearTimeout(idle)
      }
    }
  }, [])
}
