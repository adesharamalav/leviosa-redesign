import { createContext, use } from 'react'

/**
 * True inside the hidden copies <Stable> lays out to reserve room for the other language.
 * Decorated components (Scribble) render only their layout there: no animation, no listeners.
 */
export const GhostContext = createContext(false)

export const useIsGhost = () => use(GhostContext)
