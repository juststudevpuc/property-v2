import { useState, useEffect, useCallback } from 'react'
import HeroSection from '@/components/sections/HeroSection'
import ProjectsSlider from '@/components/sections/ProjectsSlider'
import AboutSection from '@/components/sections/AboutSection'
import VideoShowcaseSection from '@/components/sections/VideoShowcaseSection'
import PromotionSection from '@/components/sections/PromotionSection'
import LatestNewsSection from '@/components/sections/LatestNewsSection'
import {
  fetchPublicProjects,
  fetchPublicNews,
  type PublicProject,
  type NewsItem,
} from '@/lib/api'

/**
- HomePage — composes all primary homepage sections tailored strictly
- to the GREYON contemporary luxury minimalism design system.
- Powered by live Laravel API with synchronized queries to avoid duplicate fetches.
 */
export default function HomePage() {
  const [projects, setProjects] = useState<PublicProject[]>([])
  const [loadingProjects, setLoadingProjects] = useState(true)
  const [projectsError, setProjectsError] = useState<string | null>(null)

  const [articles, setArticles] = useState<NewsItem[]>([])
  const [loadingNews, setLoadingNews] = useState(true)
  const [newsError, setNewsError] = useState<string | null>(null)

  const loadProjects = useCallback(() => {
    setLoadingProjects(true)
    setProjectsError(null)
    let active = true

    fetchPublicProjects()
      .then((data) => {
        if (active) {
          setProjects(data)
          setLoadingProjects(false)
        }
      })
      .catch((err) => {
        if (active) {
          setProjectsError(err instanceof Error ? err.message : 'Unable to connect to residential archive.')
          setLoadingProjects(false)
        }
      })

    return () => {
      active = false
    }
  }, [])

  const loadNews = useCallback(() => {
    setLoadingNews(true)
    setNewsError(null)
    let active = true

    fetchPublicNews()
      .then((data) => {
        if (active) {
          setArticles(data)
          setLoadingNews(false)
        }
      })
      .catch((err) => {
        if (active) {
          setNewsError(err instanceof Error ? err.message : 'Unable to connect to editorial journal.')
          setLoadingNews(false)
        }
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const cancelProjects = loadProjects()
    const cancelNews = loadNews()
    return () => {
      cancelProjects()
      cancelNews()
    }
  }, [loadProjects, loadNews])

  return (
    // <div className="min-h-screen bg-greyon-cream bg-white text-greyon-ink selection:bg-greyon-gold/20 selection:text-greyon-dark font-sans">
      <div className="min-h-screen bg-[#faf8f6] text-greyon-ink selection:bg-greyon-gold/20 selection:text-greyon-dark font-sans">
      <HeroSection />
      <VideoShowcaseSection />
      <ProjectsSlider
        projects={projects}
        loading={loadingProjects}
        error={projectsError}
        onRetry={loadProjects}
      />
      <AboutSection />
      <PromotionSection />
      <VideoShowcaseSection 
        src="/staying.mp4"
        fallbackSrc="/statying.mp4"
        ariaLabel="Staying Showcase"
      />
      <LatestNewsSection
        articles={articles}
        loading={loadingNews}
        error={newsError}
        onRetry={loadNews}
      />
    </div>
  )
}
