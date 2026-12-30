/**
 * Draws the scribble lines with the scroll: each line's `--draw` (0 to 1) follows its position
 * in the viewport, so it appears left to right as if someone were writing it, a bit more with
 * every scroll, and un-writes when you scroll back up. The CSS (`.scribble-line` in index.css)
 * turns `--draw` into a mask with a soft ink edge.
 *
 * - Drawn between the line's top crossing 90% of the viewport height and 50% (or, near the
 *   end of the page, wherever the page lets it reach), so it finishes while the heading is
 *   comfortably in view.
 * - A line already on screen when it appears (the hero, a page's own hero, a jump to an
 *   anchor) has nothing to scroll through, so it writes itself once over 0.9 s instead, and
 *   follows the scroll from then on.
 * - One passive scroll listener for all lines, writing at most once per frame, and only for
 *   lines near the viewport (IntersectionObserver). Works in every browser, unlike CSS
 *   scroll-driven animations (not in Firefox yet).
 * - Reduced motion: lines are simply shown, nothing is tracked.
 */
const START = 0.9
const END = 0.5
const WRITE_MS = 900
const WRITE_DELAY_MS = 450

const near = new Set<HTMLElement>()
const writing = new Set<HTMLElement>()
let frame = 0
let observer: IntersectionObserver | undefined

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const set = (element: HTMLElement, value: number) => element.style.setProperty('--draw', value.toFixed(3))

function progress(element: HTMLElement) {
  const viewport = window.innerHeight
  const top = element.getBoundingClientRect().top
  // Near the bottom of the page a heading may never reach the 50% line: finish where it stops
  const maxScroll = document.documentElement.scrollHeight - viewport
  const lowestTop = top + window.scrollY - maxScroll
  const end = Math.max(viewport * END, lowestTop)
  const start = Math.max(viewport * START, end + viewport * 0.25)
  return Math.min(Math.max((start - top) / (start - end), 0), 1)
}

function update() {
  frame = 0
  near.forEach((element) => {
    if (!writing.has(element)) set(element, progress(element))
  })
}

const schedule = () => {
  if (!frame) frame = requestAnimationFrame(update)
}

function listen() {
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule, { passive: true })
}

function unlisten() {
  window.removeEventListener('scroll', schedule)
  window.removeEventListener('resize', schedule)
  cancelAnimationFrame(frame)
  frame = 0
}

function getObserver() {
  observer ??= new IntersectionObserver(
    (records) => {
      const wasEmpty = near.size === 0
      records.forEach(({ target, isIntersecting }) => {
        const element = target as HTMLElement
        if (isIntersecting) {
          near.add(element)
        } else {
          near.delete(element)
          // Leaving: settle where it belongs (written above the viewport, blank below)
          if (!writing.has(element)) set(element, progress(element))
        }
      })
      if (wasEmpty && near.size > 0) listen()
      if (near.size === 0) unlisten()
      schedule()
    },
    { rootMargin: '10% 0px' },
  )
  return observer
}

/** Writes the line once, from blank to where the scroll says it should be. */
function write(element: HTMLElement) {
  writing.add(element)
  set(element, 0)
  let started = 0
  const step = (now: number) => {
    if (!writing.has(element)) return
    started ||= now
    const t = Math.min((now - started) / WRITE_MS, 1)
    const eased = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2
    const target = progress(element)
    set(element, eased * target)
    if (t < 1) requestAnimationFrame(step)
    else writing.delete(element)
  }
  window.setTimeout(() => requestAnimationFrame(step), WRITE_DELAY_MS)
}

/** Call in a layout effect, so the line's first state is set before it's painted. */
export function trackScribbleLine(element: HTMLElement) {
  if (reduceMotion()) {
    set(element, 1)
    return () => undefined
  }

  const top = element.getBoundingClientRect().top
  const onScreen = top < window.innerHeight && top > -element.offsetHeight
  if (onScreen && progress(element) > 0) write(element)
  else set(element, progress(element))

  getObserver().observe(element)
  return () => {
    writing.delete(element)
    near.delete(element)
    observer?.unobserve(element)
    if (near.size === 0) unlisten()
  }
}
