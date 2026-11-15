import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'

/**
 * RootLayout — persistent shell wrapping every route.
 *
 * Structure:
 *   <Navbar />          ← fixed, scroll-aware (hidden on /admin routes)
 *   <main>
 *     <Outlet />        ← page-level content renders here
 *   </main>
 *   <Footer />          ← global footer (hidden on /admin routes)
 *   <ScrollRestoration />
 */
export default function RootLayout() {
  const location = useLocation()
  const isAdminRoute = location.pathname.startsWith('/admin')

  return (
    <div className="min-h-screen flex flex-col bg-greyon-cream text-greyon-ink">
      {/* Global navigation (hidden on admin routes) */}
      {!isAdminRoute && <Navbar />}

      {/* Page content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Global footer (hidden on admin routes) */}
      {!isAdminRoute && <Footer />}

      {/* Restore scroll on navigation */}
      <ScrollRestoration />
    </div>
  )
}
