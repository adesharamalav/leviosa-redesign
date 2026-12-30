import type { Transition, Variants } from 'framer-motion'
import { tokens } from '@/theme/tokens'

/** Shared motion presets so every animation uses the same timing tokens. Only opacity/transform are animated (GPU-cheap on old PCs). */
export const easeStandard: Transition = { duration: tokens.motion.base, ease: tokens.motion.ease }

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: tokens.motion.slow, ease: tokens.motion.ease } },
}

export const staggerChildren = (stagger = 0.08, delayChildren = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren } },
})
