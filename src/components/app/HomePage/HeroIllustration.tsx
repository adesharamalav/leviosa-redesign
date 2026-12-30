import { useLanguage } from '@/context/language/useLanguage'

/**
 * The live hero illustration: leviosa.is's own "Patient check-in" and "My waiting room" SVGs, laid out
 * as on the live site (check-in top left, waiting room overlapping lower right; positions taken from
 * the live CSS at desktop width). Plain <img>s so they paint before any JavaScript loads, with the
 * live fade-in-from-the-right as a CSS animation (skipped with reduced motion).
 */
export function HeroIllustration() {
  const { t } = useLanguage()
  const h = t.home.heroIllustration

  return (
    <div className="relative mx-auto aspect-[586/811] w-full max-w-[420px] sm:max-w-[520px] lg:max-w-none">
      <img
        src="/brand/hero/patient-check-in.svg"
        alt={h.checkInAlt}
        width={485}
        height={361}
        fetchPriority="high"
        className="absolute top-[2.5%] left-0 h-auto w-[78.4%] motion-safe:animate-[fade-in-right_1s_ease-out_both]"
      />
      <img
        src="/brand/hero/waiting-room.svg"
        alt={h.waitingRoomAlt}
        width={392}
        height={533}
        fetchPriority="high"
        className="absolute top-[37%] left-[35.8%] h-auto w-[64.1%] motion-safe:animate-[fade-in-right_0.8s_ease-out_0.5s_both]"
      />
    </div>
  )
}
