import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import RootLayout from '@/components/layout/RootLayout'

// Public Pages
import HomePage from '@/pages/HomePage'
import ProjectsPage from '@/pages/ProjectsPage'
import ProjectDetailPage from '@/pages/ProjectDetailPage'
import AboutPage from '@/pages/AboutPage'
import ServicesPage from '@/pages/ServicesPage'
import OffersPage from '@/pages/OffersPage'
import ExperiencePage from '@/pages/ExperiencePage'
import HotelListPage from '@/pages/HotelListPage'
import HotelDetailPage from '@/pages/HotelDetailPage'
import NewsPage from '@/pages/NewsPage'
import NewsDetailPage from '@/pages/NewsDetailPage'
import ContactPage from '@/pages/ContactPage'
import MediaPage from '@/pages/MediaPage'
import TermsPage from '@/pages/TermsPage'
import BookingPage from '@/pages/BookingPage'
import CareersPage from '@/pages/CareersPage'
import FeedbackPage from '@/pages/FeedbackPage'

// Admin Pages
import AdminLoginPage from '@/pages/admin/AdminLoginPage'
import AdminLayout from './components/layout/adminLayout/dashboard/AdminLayout'
import NewsManagerPage from '@/pages/admin/NewsManagerPage'
import ProjectManagerPage from '@/pages/admin/ProjectManagerPage'
import ServiceManagerPage from '@/pages/admin/ServiceManagerPage'
import SiteSettingsPage from '@/pages/admin/SiteSettingsPage'
import { getAdminToken } from '@/lib/api'
import { SiteSettingsProvider, useSiteSettings } from '@/context/SiteSettingsContext'
import CareerManagerPage from './pages/admin/CareerManagerPage'
import FeedbackManagerPage from './pages/admin/FeedbackManagerPage'

const ProtectedRoute = ({ children }: { children?: React.ReactNode }) => {
  const token = getAdminToken()
  if (!token) {
    return <Navigate to="/admin/login" replace />
  }
  return children ? <>{children}</> : null
}

interface FeatureRouteGuardProps {
  feature: 'careers' | 'feedback'
  children: React.ReactNode
}

const FeatureRouteGuard = ({ feature, children }: FeatureRouteGuardProps) => {
  const { loading, isCareersEnabled, isFeedbackEnabled } = useSiteSettings()

  if (loading) {
    return <div className="min-h-screen bg-[#faf8f6]" />
  }

  const isEnabled = feature === 'careers' ? isCareersEnabled : isFeedbackEnabled

  if (!isEnabled) {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}

export const App = () => {
  return (
    <SiteSettingsProvider>
      <BrowserRouter>
        <Routes>
          {/* --- 1. PUBLIC WEBSITE ROUTES --- */}
          <Route path="/" element={<RootLayout />}>
            <Route index element={<HomePage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="projects" element={<ProjectsPage />} />
            <Route path="projects/:slug" element={<ProjectDetailPage />} />
            <Route path="project/:slug" element={<ProjectDetailPage />} />
            <Route path="services" element={<ServicesPage />} />
            <Route path="experience" element={<ExperiencePage />} />
            <Route path="offers" element={<OffersPage />} />
            <Route path="hotels" element={<HotelListPage />} />
            <Route path="hotels/:slug" element={<HotelDetailPage />} />
            <Route path="news" element={<NewsPage />} />
            <Route path="news/:slug" element={<NewsDetailPage />} />
            <Route path="media" element={<MediaPage />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="booking" element={<BookingPage />} />
            <Route
              path="careers"
              element={
                <FeatureRouteGuard feature="careers">
                  <CareersPage />
                </FeatureRouteGuard>
              }
            />
            <Route
              path="feedback"
              element={
                <FeatureRouteGuard feature="feedback">
                  <FeedbackPage />
                </FeatureRouteGuard>
              }
            />
            <Route path="terms" element={<TermsPage />} />
            <Route
              path="privacy-policy"
              element={<Navigate to="/terms?section=privacy" replace />}
            />
          </Route>

          {/* --- 2. ADMIN AUTHENTICATION --- */}
          <Route path="/admin/login" element={<AdminLoginPage />} />

          {/* --- 3. ADMIN CMS ROUTES (PROTECTED) --- */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/admin/projects" replace />} />
            <Route path="projects" element={<ProjectManagerPage />} />
            <Route path="services" element={<ServiceManagerPage />} />
            <Route path="news" element={<NewsManagerPage />} />
            <Route path="settings" element={<SiteSettingsPage />} />
            <Route path="news-cms" element={<Navigate to="/admin/news" replace />} />
            <Route path="career" element={<CareerManagerPage />} />
            <Route path="feedback" element={<FeedbackManagerPage />} />
          </Route>

          {/* --- 4. FALLBACK --- */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </SiteSettingsProvider>
  )
}

export default App