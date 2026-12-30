import { lazy } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import { Layout } from '@/components/app/shared/Layout'
import { ChatProvider } from '@/context/chat/ChatProvider'
import { LanguageProvider } from '@/context/language/LanguageProvider'
import { LoginDialogProvider } from '@/context/login-dialog/LoginDialogProvider'
import { routeLoaders } from '@/lib/routeLoaders'
import HomePage from '@/pages/HomePage'

// Home ships in the main bundle (most visitors land there). Other routes are split
// into separate chunks so the first load stays small on slow clinic networks, and are
// prefetched when a link to them is pointed at, focused or touched (lib/routeLoaders.ts).
const PatientsPage = lazy(routeLoaders['/patients'])
const DemoRequestPage = lazy(routeLoaders['/book-demo'])
const DesignSystemPage = lazy(routeLoaders['/design-system'])
const OurStoryPage = lazy(routeLoaders['/our-story'])
const TeamPage = lazy(routeLoaders['/team'])
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))

export default function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <LoginDialogProvider>
          <ChatProvider>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<HomePage />} />
                <Route path="patients" element={<PatientsPage />} />
                <Route path="book-demo" element={<DemoRequestPage />} />
                <Route path="our-story" element={<OurStoryPage />} />
                <Route path="team" element={<TeamPage />} />
                <Route path="design-system" element={<DesignSystemPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </ChatProvider>
        </LoginDialogProvider>
      </LanguageProvider>
    </BrowserRouter>
  )
}
