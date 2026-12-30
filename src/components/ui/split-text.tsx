import { useRef, type ReactNode } from 'react'
import { useGsapEffect } from '@/lib/gsapKit'

/**
 * React Bits "Split Text" (reactbits.dev/text-animations/split-text), adapted:
 * - words are split by React (<Words>), not by GSAP's SplitText plugin. SplitText.revert()
 *   restores the element with innerHTML, which would replace DOM nodes React owns (here the
 *   heading Scribble and its Framer Motion pill) and leave React updating detached nodes;
 * - GSAP comes from the lazily loaded kit (src/lib/gsapKit.ts) instead of a static import;
 * - masked words rise once on enter; the loop, hover and click modes are removed;
 * - nothing runs for reduced motion (the kit never loads), and text that is already on screen
 *   when GSAP arrives is left alone: visible words never disappear to be animated in again.
 * The words stay plain inline text, so screen readers read the sentence normally.
 */
interface SplitTextProps {
  children: ReactNode
  as?: 'p' | 'span'
  className?: string
  /** Seconds between words */
  stagger?: number
}

export function SplitText({ children, as: Tag = 'p', className, stagger = 0.06 }: SplitTextProps) {
  const ref = useRef<HTMLParagraphElement>(null)

  useGsapEffect(ref, ({ gsap }, element) => {
    if (element.getBoundingClientRect().top < window.innerHeight) return
    gsap.from(element.querySelectorAll('[data-split-word]'), {
      yPercent: 110,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
      stagger,
      scrollTrigger: { trigger: element, start: 'top 90%', once: true },
    })
  })

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  )
}

/**
 * Renders each word in a clipping mask so it can rise into view; spaces stay ordinary text.
 * `overflow: clip`, not hidden: a hidden inline-block takes its bottom edge as its baseline, so
 * the masks had to align to the line's bottom, and anything taller in the line (the heading
 * Scribble reserves room under its pill) pushed the other words down. A clipped one keeps the
 * text's baseline. Browsers without `clip` (Safari before 16) just don't mask the rise.
 */
export function Words({ text }: { text: string }) {
  return text.split(/(\s+)/).map((token, index) =>
    token === '' || /^\s+$/.test(token) ? (
      token
    ) : (
      <span key={index} className="-mb-[0.15em] inline-block overflow-clip pb-[0.15em] align-baseline">
        <span data-split-word className="inline-block">
          {token}
        </span>
      </span>
    ),
  )
}
