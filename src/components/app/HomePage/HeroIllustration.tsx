import { useLayoutEffect, useRef } from 'react'
import { useLanguage } from '@/context/language/useLanguage'
import { useMediaQuery } from '@/hooks/useMediaQuery'

/** The live composite at desktop size: check-in 459 × 342 at (0, 0), waiting room 376 × 511 at (210, 230) */
const BOX = { width: 586, height: 741 }
/** The live script stops moving the cards after 590 px of scroll */
const TRAVEL = 590

/**
 * The live hero illustration: leviosa.is's own "Patient check-in" and "My waiting room" SVGs, in
 * the live site's resting layout (positions from its CSS plus the `top` its script sets on load:
 * check-in at 0, waiting room at 230 px), scaled to fit the column and the first screen.
 *
 * Motion, as on the live site:
 * - Entrance: each card fades in from below (check-in over 1 s; waiting room 0.5 s later, 0.8 s).
 * - Scroll: both cards drift down at different speeds over the first 590 px, check-in at a third of
 *   the scroll and the waiting room at an eighth (a fifteenth on phones), so check-in slides
 *   towards the waiting room. Here it's a transform written once per frame from a passive scroll
 *   listener (the live site sets `top`, which re-lays out the page; Framer's useScroll would add
 *   7.5 KB to the first load), scaled to the box, and it starts when the box comes into view (on
 *   phones the illustration sits below the text). Nothing moves with reduced motion.
 * Plain <img>s, so they paint before any JavaScript loads.
 */
export function HeroIllustration() {
  const { t } = useLanguage()
  const h = t.home.heroIllustration
  const ref = useRef<HTMLDivElement>(null)
  const checkInRef = useRef<HTMLDivElement>(null)
  const waitingRef = useRef<HTMLDivElement>(null)
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')

  useLayoutEffect(() => {
    const box = ref.current
    const checkIn = checkInRef.current
    const waiting = waitingRef.current
    if (reduceMotion || !box || !checkIn || !waiting) return
    // Where the drift starts (page px), the box's scale against the live size, and the phone factor
    let start = 0
    let scale = 1
    let waitingDivisor = 8
    let frame = 0
    const measure = () => {
      const rect = box.getBoundingClientRect()
      start = Math.max(0, rect.top + window.scrollY - window.innerHeight * 0.9)
      scale = rect.width / BOX.width
      waitingDivisor = window.innerWidth < 768 ? 15 : 8
    }
    const update = () => {
      frame = 0
      const travelled = Math.min(Math.max(window.scrollY - start, 0), TRAVEL) * scale
      checkIn.style.transform = `translate3d(0, ${travelled / 3}px, 0)`
      waiting.style.transform = `translate3d(0, ${travelled / waitingDivisor}px, 0)`
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    measure()
    update()
    const observer = new ResizeObserver(() => {
      measure()
      update()
    })
    observer.observe(box)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      observer.disconnect()
      cancelAnimationFrame(frame)
      checkIn.style.transform = ''
      waiting.style.transform = ''
    }
  }, [reduceMotion])

  return (
    // Width: the column, the first screen's height (via the aspect ratio) and the live size, whichever is
    // smallest. Not positioned itself, so the lavender block below can measure against the hero section.
    <div className="mx-auto w-[min(100%,420px)] sm:w-[min(100%,480px)] lg:w-[min(100%,calc((100svh-10rem)*0.791),586px)] lg:justify-self-center">
      {/* Lavender block, wide screens: on leviosa.is its edge is 144 px into the 586 px illustration (check-in
          straddles it, the waiting room sits on it). Its left is its static position after this 24.6% spacer, so
          that holds at any size; top and bottom are against the hero section (up behind the transparent
          header), and it runs off to the right, where the section clips it. */}
      <div aria-hidden="true" className="ml-[24.6%] h-0">
        <div className="absolute -top-24 bottom-0 -z-10 hidden w-screen rounded-bl-2xl bg-lavender lg:block" />
      </div>
      <div ref={ref} className="relative aspect-[586/741] w-full">
        <div ref={checkInRef} className="absolute top-0 left-0 w-[78.3%] will-change-transform">
          <img
            src="/brand/hero/patient-check-in.svg"
            alt={h.checkInAlt}
            width={485}
            height={361}
            fetchPriority="high"
            className="h-auto w-full [--rise:40px] motion-safe:animate-[rise-in_1s_ease-out_both]"
          />
        </div>
        <div ref={waitingRef} className="absolute top-[31%] left-[35.8%] w-[64.2%] will-change-transform">
          <img
            src="/brand/hero/waiting-room.svg"
            alt={h.waitingRoomAlt}
            width={392}
            height={533}
            fetchPriority="high"
            className="h-auto w-full [--rise:30px] motion-safe:animate-[rise-in_0.8s_ease-out_0.5s_both]"
          />
        </div>
      </div>
    </div>
  )
}
