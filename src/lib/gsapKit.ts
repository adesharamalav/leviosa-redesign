import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import type { gsap as GsapCore } from 'gsap'
import type { ScrollTrigger as ScrollTriggerPlugin } from 'gsap/ScrollTrigger'

/**
 * GSAP, loaded on demand.
 * GSAP core + ScrollTrigger add roughly 45 KB gzipped, and only two home-page sections
 * use them (the workflow journey and the press list). So they're fetched in their own chunk when one comes
 * close to the viewport, and never for visitors who ask for reduced motion: their content is
 * already rendered in its final state, so nothing is missing without GSAP.
 */
export interface GsapKit {
  gsap: typeof GsapCore
  ScrollTrigger: typeof ScrollTriggerPlugin
}

let kitPromise: Promise<GsapKit> | null = null

export function loadGsapKit() {
  kitPromise ??= Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
    gsap.registerPlugin(ScrollTrigger)
    // ScrollTrigger re-measures on window resize only. Content above can change height without
    // one (e.g. switching the role tabs), so re-measure whenever the page height changes.
    let timer = 0
    new ResizeObserver(() => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 200)
    }).observe(document.body)
    return { gsap, ScrollTrigger }
  })
  return kitPromise
}

/** Starts loading GSAP once `ref` is within `rootMargin` of the viewport. Returns null until ready. */
export function useGsapKitNear(ref: RefObject<Element | null>, enabled: boolean, rootMargin = '800px 0px') {
  const [kit, setKit] = useState<GsapKit | null>(null)

  useEffect(() => {
    const element = ref.current
    if (!enabled || !element) return
    let cancelled = false
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        observer.disconnect()
        loadGsapKit()
          .then((loaded) => {
            if (!cancelled) setKit(loaded)
          })
          // Offline or blocked chunk: the section stays in its static, fully readable state
          .catch(() => undefined)
      },
      { rootMargin },
    )
    observer.observe(element)
    return () => {
      cancelled = true
      observer.disconnect()
    }
  }, [ref, enabled, rootMargin])

  return enabled ? kit : null
}

export const GsapKitContext = createContext<GsapKit | null>(null)

export function useGsapKit() {
  return useContext(GsapKitContext)
}

/**
 * Runs GSAP code scoped to `scope` once `kit` is available, inside a gsap.context so every
 * tween and ScrollTrigger it creates is reverted on unmount (what @gsap/react's
 * useGSAP does, without importing GSAP into the main bundle). `setup` may return its own cleanup,
 * which gsap.context calls on revert. `rerunKey` re-runs everything when it changes.
 */
export function useGsapContext<T extends Element>(
  kit: GsapKit | null,
  scope: RefObject<T | null>,
  setup: (kit: GsapKit, element: T) => void | (() => void),
  rerunKey: string | number = '',
) {
  const setupRef = useRef(setup)

  useLayoutEffect(() => {
    setupRef.current = setup
  })

  // Layout effect: the "from" state is applied before paint, so content never flashes in its final state first
  useLayoutEffect(() => {
    const element = scope.current
    if (!kit || !element) return
    const context = kit.gsap.context(() => setupRef.current(kit, element), element)
    return () => context.revert()
  }, [kit, scope, rerunKey])
}

/** useGsapContext with the kit from the nearest GsapKitContext provider. */
export function useGsapEffect<T extends Element>(
  scope: RefObject<T | null>,
  setup: (kit: GsapKit, element: T) => void | (() => void),
  rerunKey: string | number = '',
) {
  useGsapContext(useGsapKit(), scope, setup, rerunKey)
}

/** A timeline that plays once when `scope` scrolls into view. Build it with "from" tweens: the DOM is the final state. */
export function useEnterTimeline<T extends Element>(
  scope: RefObject<T | null>,
  build: (timeline: gsap.core.Timeline, select: (selector: string) => Element[]) => void,
) {
  useGsapEffect(scope, ({ gsap }, element) => {
    // Already on screen when GSAP arrives (e.g. after an anchor jump): leave it in its final state
    if (element.getBoundingClientRect().top < window.innerHeight * 0.9) return
    const timeline = gsap.timeline({
      defaults: { duration: 0.5, ease: 'power3.out' },
      scrollTrigger: { trigger: element, start: 'top 78%', once: true },
    })
    build(timeline, gsap.utils.selector(element))
  })
}
