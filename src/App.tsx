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

export const App = () => {
  return (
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
          <Route path="careers" element={<CareersPage />} />
          <Route path="feedback" element={<FeedbackPage />} />
          <Route path="terms" element={<TermsPage />} />
          <Route
            path="privacy-policy"
            element={<Navigate to="/terms?section=privacy" replace />}
          />
        </Route>
         

        {/* --- 2. ADMIN AUTHENTICATION --- */}
        <Route path="/admin/login" element={<AdminLoginPage />} />

          {/* --- 3. ADMIN CMS ROUTES --- */}
          <Route path="/admin" element={<AdminLayout />}>
            
              <Route path="news" element={<NewsManagerPage />} />
              <Route path="news-cms" element={<Navigate to="/admin/news" replace />} />
            <Route path="properties" element={<div className="p-6 border border-stone-200 rounded-none">Properties Management</div>} />
            <Route path="projects" element={<div className="p-6 border border-stone-200 rounded-none">Projects Management</div>} />
            <Route path="offers" element={<div className="p-6 border border-stone-200 rounded-none">Offers Management</div>} />
            <Route path="experiences" element={<div className="p-6 border border-stone-200 rounded-none">Experiences Management</div>} />
            <Route path="media" element={<div className="p-6 border border-stone-200 rounded-none">Media Asset Bank</div>} />
            <Route path="jobs" element={<div className="p-6 border border-stone-200 rounded-none">Job Openings Management</div>} />
            <Route path="team" element={<div className="p-6 border border-stone-200 rounded-none">Team Members Management</div>} />
            <Route path="awards" element={<div className="p-6 border border-stone-200 rounded-none">Awards Management</div>} />
            <Route path="inbox" element={<div className="p-6 border border-stone-200 rounded-none">Inquiries &amp; Guest Feedback</div>} />
            <Route path="settings" element={<div className="p-6 border border-stone-200 rounded-none">Site Settings</div>} />
        </Route>

        {/* --- 4. FALLBACK --- */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App