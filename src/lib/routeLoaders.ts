/**
 * Every page except home is its own chunk (App.tsx). These are the same imports, so a page's code
 * can be fetched before the click: when the visitor points at, focuses or touches a link to it
 * (usePrefetchRoutes), which on a slow clinic connection hides most of the wait. The browser
 * caches the module, so loading it again on navigation costs nothing.
 */
export const routeLoaders = {
  '/patients': () => import('@/pages/PatientsPage'),
  '/book-demo': () => import('@/pages/DemoRequestPage'),
  '/our-story': () => import('@/pages/OurStoryPage'),
  '/team': () => import('@/pages/TeamPage'),
  '/design-system': () => import('@/pages/DesignSystemPage'),
} as const

export type RoutePath = keyof typeof routeLoaders

const fetched = new Set<string>()

export function prefetchRoute(pathname: string) {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (fetched.has(path) || !(path in routeLoaders)) return
  fetched.add(path)
  // A failed prefetch is forgotten, so the real navigation tries again (and shows its error)
  routeLoaders[path as RoutePath]().catch(() => fetched.delete(path))
}
