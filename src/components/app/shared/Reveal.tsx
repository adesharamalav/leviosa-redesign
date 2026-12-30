import type { ReactNode } from 'react'
import { m } from 'framer-motion'
import { tokens } from '@/theme/tokens'

interface RevealProps {
  children: ReactNode
  delay?: number
  className?: string
  as?: 'div' | 'li'
}

/**
 * Fades content up once when it scrolls into view.
 * Based on Magic UI "Blur Fade", with the blur removed: animating `filter: blur()`
 * repaints every frame and stutters on older clinic PCs. Opacity/transform run on the GPU.
 * Users with prefers-reduced-motion get no movement (MotionConfig reducedMotion="user").
 */
export function Reveal({ children, delay = 0, className, as = 'div' }: RevealProps) {
  const Component = as === 'li' ? m.li : m.div
  return (
    <Component
      className={className}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -60px 0px' }}
      transition={{ duration: tokens.motion.slow, ease: tokens.motion.ease, delay }}
    >
      {children}
    </Component>
  )
}
