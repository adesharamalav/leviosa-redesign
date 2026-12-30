import { useRef, type FocusEvent } from 'react'
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react'
import type { ScrollTrigger } from 'gsap/ScrollTrigger'
import { buttonVariants } from '@/components/ui/button'
import { SectionHeading } from '@/components/app/shared/SectionHeading'
import { useLanguage } from '@/context/language/useLanguage'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useGsapContext, useGsapKitNear } from '@/lib/gsapKit'
import { cn } from '@/lib/utils'

/** Horizontal scrolling takes over from 768px up; phones keep the native swipe list. */
const PIN_QUERIES = {
  wide: '(min-width: 768px)',
  // Tall enough to hold heading and cards together below the header; shorter screens hold only the cards
  tall: '(min-height: 860px)',
}

/**
 * Live "Media and publications" carousel, rebuilt without a carousel library.
 *
 * Wide screens (with GSAP): when the section reaches the middle of the screen it holds still
 * (ScrollTrigger pin) and scrolling down moves the articles sideways, one scrolled pixel per
 * pixel, with a progress bar underneath. After the last article the page scrolls on as normal;
 * scrolling up plays it in reverse. Prev/next buttons and keyboard focus move the page scroll
 * to the right spot, so the articles are reachable without a mouse wheel.
 *
 * Phones, reduced motion, or before GSAP loads: a native scroll-snap list (swipe, trackpad and
 * keyboard scrolling work for free) with the same prev/next buttons.
 *
 * Article photos as on live, but as small lazy-loaded WebPs (about 110 KB for all eight instead of ~1 MB of PNGs).
 * The photo is decorative (alt=""): the title says what the article is. Each title carries its own `lang`
 * so screen readers pronounce Icelandic and English titles correctly. Fixed from live: the
 * "workeres" typo and the "Read Article" label on a video.
 */
export function MediaPublications() {
  const { t } = useLanguage()
  const media = t.home.media
  const sectionRef = useRef<HTMLElement>(null)
  const blockRef = useRef<HTMLDivElement>(null)
  const cardsRef = useRef<HTMLDivElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLUListElement>(null)
  const triggerRef = useRef<ScrollTrigger | null>(null)
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const kit = useGsapKitNear(sectionRef, !reduceMotion)

  useGsapContext(kit, sectionRef, ({ gsap }, section) => {
    const viewport = viewportRef.current
    const track = trackRef.current
    if (!blockRef.current || !cardsRef.current || !viewport || !track) return

    const breakpoints = gsap.matchMedia()
    breakpoints.add(PIN_QUERIES, (context) => {
      const { wide, tall } = context.conditions ?? {}
      const pin = tall ? blockRef.current : cardsRef.current
      if (!wide || !pin) return

      // How far the track has to travel so the last card ends at the container's right edge
      const distance = () => {
        const style = getComputedStyle(viewport)
        const inner = viewport.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
        return Math.max(0, track.scrollWidth - inner)
      }
      if (distance() === 0) return

      section.dataset.pinned = 'true'
      viewport.scrollLeft = 0
      const headerHeight = () => document.querySelector('header')?.getBoundingClientRect().height ?? 0

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: pin,
          pin: true,
          // Centre what's held in the space below the sticky header; if it's still too tall,
          // hold it once its bottom (the cards) reaches the bottom of the screen
          start: () =>
            pin.offsetHeight + headerHeight() <= window.innerHeight
              ? `center ${(window.innerHeight + headerHeight()) / 2}px`
              : 'bottom bottom',
          end: () => `+=${distance()}`,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      })
      timeline
        .to(track, { x: () => -distance(), ease: 'none' }, 0)
        .fromTo(section.querySelector('[data-media-progress]'), { scaleX: 0 }, { scaleX: 1, ease: 'none' }, 0)
      triggerRef.current = timeline.scrollTrigger ?? null

      return () => {
        delete section.dataset.pinned
        triggerRef.current = null
      }
    })
    return () => breakpoints.revert()
  })

  /** Page scroll position that shows the track moved `x` pixels sideways (pinned mode). */
  const scrollTopFor = (trigger: ScrollTrigger, x: number) =>
    Math.min(trigger.end, Math.max(trigger.start, trigger.start + x))

  const scrollByCards = (direction: 1 | -1) => {
    const viewport = viewportRef.current
    if (!viewport) return
    const step = direction * Math.min(viewport.clientWidth, 640)
    const trigger = triggerRef.current
    if (trigger) {
      const current = Math.max(0, window.scrollY - trigger.start)
      window.scrollTo({ top: scrollTopFor(trigger, current + step), behavior: 'smooth' })
    } else {
      viewport.scrollBy({ left: step, behavior: 'smooth' })
    }
  }

  // Keyboard: in pinned mode the track is moved with a transform, so the browser can't bring a
  // focused card into view by itself. Scroll the page to the position that centres the card.
  const revealFocusedCard = (event: FocusEvent<HTMLUListElement>) => {
    const trigger = triggerRef.current
    const viewport = viewportRef.current
    const card = (event.target as HTMLElement).closest('li')
    if (!trigger || !viewport || !card) return
    const rect = card.getBoundingClientRect()
    if (rect.left >= 0 && rect.right <= window.innerWidth) return
    const x = card.offsetLeft - (viewport.clientWidth - card.offsetWidth) / 2
    window.scrollTo({ top: scrollTopFor(trigger, x), behavior: 'instant' })
  }

  return (
    <section
      ref={sectionRef}
      id="media"
      aria-labelledby="media-title"
      className="group/media overflow-x-clip bg-lavender py-20 sm:py-28"
    >
      <div ref={blockRef} className="container-page">
        <SectionHeading
          id="media-title"
          titleStart={media.titleStart}
          titleHighlight={media.titleHighlight}
          highlightColour="peach"
          description={media.description}
        />

        <div ref={cardsRef}>
          <div className="mb-6 flex justify-end gap-2">
            {([-1, 1] as const).map((direction) => (
              <button
                key={direction}
                type="button"
                onClick={() => scrollByCards(direction)}
                className="grid size-12 place-items-center rounded-full bg-primary text-white transition-colors hover:bg-primary-hover"
              >
                {direction === -1 ? (
                  <ArrowLeft className="size-5" aria-hidden="true" />
                ) : (
                  <ArrowRight className="size-5" aria-hidden="true" />
                )}
                <span className="sr-only">{direction === -1 ? media.prev : media.next}</span>
              </button>
            ))}
          </div>

          {/* Native: this box scrolls. Pinned: it lets the cards run to the screen edges and GSAP moves the list */}
          <div
            ref={viewportRef}
            className="-mx-2 snap-x snap-mandatory overflow-x-auto scroll-smooth px-2 [scrollbar-width:thin] group-data-pinned/media:snap-none group-data-pinned/media:overflow-visible"
          >
            <ul
              ref={trackRef}
              aria-label={media.listLabel}
              onFocus={revealFocusedCard}
              className="flex w-max gap-6 pt-2 pb-8"
            >
              {media.items.map((item) => (
                <li key={item.href} className="w-[288px] shrink-0 snap-start">
                  <article className="relative flex h-full flex-col overflow-hidden rounded-lg bg-white shadow-card">
                    <img
                      src={item.image}
                      alt=""
                      width={512}
                      height={320}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[16/10] w-full bg-lavender object-cover"
                    />
                    <div className="flex flex-1 flex-col p-6">
                      <p className="mb-1 font-serif text-[15px] text-primary">
                        {item.publication} · {item.year}
                      </p>
                      <h3 lang={item.lang} className="mb-6 text-[23px]">
                        {item.title}
                      </h3>
                      <a
                        href={item.href}
                        className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'mt-auto self-start')}
                      >
                        {item.type === 'video' ? media.watchLabel : media.readLabel}
                        <ExternalLink aria-hidden="true" />
                        <span className="sr-only">
                          : {item.title} ({media.external})
                        </span>
                      </a>
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          </div>

          {/* How far through the articles you are (pinned mode only; decorative) */}
          <div
            aria-hidden="true"
            className="hidden h-1 overflow-hidden rounded-full bg-primary/15 group-data-pinned/media:block"
          >
            <div data-media-progress className="h-full origin-left rounded-full bg-primary" />
          </div>
        </div>
      </div>
    </section>
  )
}
