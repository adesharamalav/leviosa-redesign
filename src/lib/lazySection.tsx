import { Suspense, lazy, useCallback, useLayoutEffect, useRef, useState, type ComponentType } from 'react'
import { SectionErrorBoundary, SectionReady } from '@/components/app/shared/SectionErrorBoundary'
import { isForced, markSectionReady, registerSection, type DeferredEntry } from '@/lib/deferredSections'

/**
 * Wraps a below-the-fold section so its code is a separate chunk and it renders later (when
 * near the viewport, when the browser is idle, or when the page has to jump; see
 * deferredSections.ts). Until then an empty box of about its height holds its place, so the
 * scrollbar and the footer stay roughly where they'll be. `placeholderClass` must be literal
 * Tailwind classes (min-heights, and the section's background if it has one).
 */
export function lazySection(load: () => Promise<{ default: ComponentType }>, placeholderClass: string) {
  const Section = lazy(load)
  const prefetch = () => void load().catch(() => undefined)

  function DeferredSection() {
    const placeholderRef = useRef<HTMLDivElement>(null)
    const entryRef = useRef<DeferredEntry | null>(null)
    const [visible, setVisible] = useState(isForced)

    // A layout effect, so the entry exists before the section's own (passive) ready effect runs
    useLayoutEffect(() => {
      const entry: DeferredEntry = {
        shown: isForced(),
        ready: false,
        show: () => {
          entry.shown = true
          setVisible(true)
        },
        prefetch,
      }
      entryRef.current = entry
      const unregister = registerSection(entry)

      let observer: IntersectionObserver | undefined
      const placeholder = placeholderRef.current
      if (placeholder && !entry.shown) {
        observer = new IntersectionObserver(
          (records) => {
            if (!records.some((record) => record.isIntersecting)) return
            observer?.disconnect()
            entry.show()
          },
          { rootMargin: '1500px 0px' },
        )
        observer.observe(placeholder)
      }

      return () => {
        observer?.disconnect()
        unregister()
        entryRef.current = null
      }
    }, [])

    const onReady = useCallback(() => {
      if (entryRef.current) markSectionReady(entryRef.current)
    }, [])

    const placeholder = <div ref={placeholderRef} aria-hidden="true" className={placeholderClass} />
    if (!visible) return placeholder

    return (
      <SectionErrorBoundary onError={onReady}>
        <Suspense fallback={<div aria-hidden="true" className={placeholderClass} />}>
          <Section />
          <SectionReady onReady={onReady} />
        </Suspense>
      </SectionErrorBoundary>
    )
  }

  return DeferredSection
}
