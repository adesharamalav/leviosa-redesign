import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { LazyMotion, MotionConfig } from 'framer-motion'
import './index.css'
import App from './App'
import { readStoredLocale } from '@/context/language/storedLocale'
import { defaultLocale, loadLocale } from '@/data'

// Animation features load in a separate chunk after first paint (Framer Motion's LazyMotion pattern).
// Components use the lightweight `m` element; `strict` makes accidental `motion.*` imports fail loudly.
const loadMotionFeatures = () => import('@/lib/motionFeatures').then((module) => module.default)

const render = () =>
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

// A returning visitor who chose English: fetch it first, so the page never flashes Icelandic.
// If it fails (offline), render anyway; the provider falls back to Icelandic.
const stored = readStoredLocale()
if (stored === defaultLocale) render()
else loadLocale(stored).then(render, render)
