/**
 * Below-the-fold sections, loaded and rendered later (see LazySection.tsx).
 *
 * Each section's code is its own chunk, and its placeholder (an empty box of about its height)
 * becomes the real section at the first of:
 * - it comes within 1500 px of the viewport (so nobody scrolling ever sees a placeholder);
 * - the browser is idle after the page has loaded: all chunks are prefetched, then sections
 *   render one per idle period, top to bottom, so headings, find-in-page and screen-reader
 *   navigation cover the whole page within moments, without one long task;
 * - the page has to jump: an anchor link (/#solution), a reload or back/forward (the browser
 *   restores the scroll position), which needs the real page above the target. Then everything
 *   renders at once, and `renderAllSections()` resolves when it's all on the page.
 */
export interface DeferredEntry {
  shown: boolean
  ready: boolean
  show: () => void
  prefetch: () => void
}

const entries: DeferredEntry[] = []
const waiters = new Set<() => void>()
let forced = startsMidPage()
let idleQueued = false

function startsMidPage() {
  if (typeof window === 'undefined') return false
  if (window.location.hash) return true
  const navigation = performance.getEntriesByType?.('navigation')[0] as PerformanceNavigationTiming | undefined
  return navigation?.type === 'reload' || navigation?.type === 'back_forward'
}

export const isForced = () => forced

export function registerSection(entry: DeferredEntry) {
  entries.push(entry)
  queueIdle()
  return () => {
    const index = entries.indexOf(entry)
    if (index !== -1) entries.splice(index, 1)
    settle()
  }
}

export function markSectionReady(entry: DeferredEntry) {
  entry.ready = true
  settle()
}

function settle() {
  if (!entries.every((entry) => entry.ready)) return
  waiters.forEach((resolve) => resolve())
  waiters.clear()
}

/** Renders every deferred section now. Resolves once all are on the page (or after `timeout`, e.g. offline). */
export function renderAllSections(timeout = 4000): Promise<void> {
  forced = true
  entries.forEach((entry) => entry.show())
  return new Promise((resolve) => {
    const done = () => {
      window.clearTimeout(timer)
      waiters.delete(done)
      resolve()
    }
    const timer = window.setTimeout(done, timeout)
    waiters.add(done)
    settle()
  })
}

// Safari has no requestIdleCallback: a short timeout stands in
const whenIdle = (callback: () => void) =>
  typeof window.requestIdleCallback === 'function'
    ? window.requestIdleCallback(callback, { timeout: 3000 })
    : window.setTimeout(callback, 200)

function queueIdle() {
  if (idleQueued) return
  idleQueued = true
  const start = () =>
    whenIdle(() => {
      entries.forEach((entry) => entry.prefetch())
      whenIdle(showNext)
    })
  if (document.readyState === 'complete') start()
  else window.addEventListener('load', start, { once: true })
}

function showNext() {
  const next = entries.find((entry) => !entry.shown)
  if (!next) {
    idleQueued = false
    return
  }
  next.show()
  whenIdle(showNext)
}
