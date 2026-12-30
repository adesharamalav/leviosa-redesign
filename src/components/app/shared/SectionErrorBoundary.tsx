import { Component, useEffect, type ReactNode } from 'react'

/**
 * A chunk that fails to load (offline, a deploy replaced it) must not take the page down with it.
 * The section is left out; everything else keeps working.
 */
export class SectionErrorBoundary extends Component<
  { children: ReactNode; fallback?: ReactNode; onError?: () => void },
  { failed: boolean }
> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch() {
    this.props.onError?.()
  }

  render() {
    return this.state.failed ? (this.props.fallback ?? null) : this.props.children
  }
}

/** Inside the Suspense boundary, so its effect runs only once the section itself is on the page. */
export function SectionReady({ onReady }: { onReady: () => void }) {
  useEffect(onReady, [onReady])
  return null
}
