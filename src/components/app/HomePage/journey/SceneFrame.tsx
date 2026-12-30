import { useRef, type ReactNode } from 'react'
import { useEnterTimeline } from '@/lib/gsapKit'
import { cn } from '@/lib/utils'

const tones = {
  mint: 'bg-mint/45',
  peach: 'bg-peach/50',
  cyan: 'bg-cyan',
  lavender: 'bg-primary-soft',
  pink: 'bg-pink/30',
} as const

export type SceneTone = keyof typeof tones

interface SceneFrameProps {
  tone: SceneTone
  /** Which way the card leans; alternates down the page so the column never reads as a stack of boxes */
  lean: 'left' | 'right'
  /** GSAP steps for this scene, added after the blob and card entrance */
  build?: (timeline: gsap.core.Timeline, select: (selector: string) => Element[]) => void
  children: ReactNode
}

/**
 * A small product "moment": a slightly tilted UI card on an organic colour blob, like the
 * live site's illustrations. The whole scene is decorative (aria-hidden): the step text next to
 * it says the same thing in words. The markup is the final frame; GSAP only animates *from*
 * an earlier state, once, so reduced motion (or a failed GSAP load) shows the finished scene.
 */
export function SceneFrame({ tone, lean, build, children }: SceneFrameProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEnterTimeline(ref, (timeline, select) => {
    timeline
      .from(select('[data-blob]'), {
        scale: 0.6,
        rotate: lean === 'left' ? -24 : 24,
        opacity: 0,
        duration: 1,
        ease: 'expo.out',
      })
      .from(select('[data-card]'), { y: 48, opacity: 0, duration: 0.7 }, 0.1)
    build?.(timeline, select)
  })

  return (
    <div ref={ref} aria-hidden="true" className="relative mx-auto w-full max-w-[400px] px-3 py-8 select-none sm:px-6">
      <div
        data-blob
        className={cn(
          'absolute inset-0 -z-10 rounded-[58%_42%_51%_49%/45%_55%_45%_55%]',
          lean === 'left' ? '-rotate-6' : 'rotate-6',
          tones[tone],
        )}
      />
      <div
        data-card
        className={cn(
          '@container relative rounded-2xl bg-white p-4 text-[13px] leading-snug text-ink shadow-card ring-1 ring-border sm:p-5',
          lean === 'left' ? '-rotate-[1.5deg]' : 'rotate-[1.5deg]',
        )}
      >
        {children}
      </div>
    </div>
  )
}

/** A tick drawn as a stroke, so GSAP can draw it in by animating strokeDashoffset from 100 to 0 (not 1 to 0: GSAP rounds px values). */
export function DrawnCheck({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path
        data-draw
        d="M5 12.5l4.2 4.2L19 7"
        pathLength={100}
        strokeDasharray="100"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
