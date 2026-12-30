import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { LazyMotion, MotionConfig } from 'framer-motion'
import './index.css'
import App from './App'

// Animation features load in a separate chunk after first paint (Framer Motion's LazyMotion pattern).
// Components use the lightweight `m` element; `strict` makes accidental `motion.*` imports fail loudly.
const loadMotionFeatures = () => import('@/lib/motionFeatures').then((module) => module.default)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LazyMotion features={loadMotionFeatures} strict>
      {/* reducedMotion="user" honours prefers-reduced-motion for every animation */}
      <MotionConfig reducedMotion="user">
        <App />
      </MotionConfig>
    </LazyMotion>
  </StrictMode>,
)
