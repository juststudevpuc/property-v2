import { useRef, useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { fetchPublicProjects, type PublicProject } from '@/lib/api'
import { EDITORIAL_CONTAINER, EDITORIAL_SECTION } from '@/lib/layout'
import ProjectCard from '@/components/shared/ProjectCard'

interface ProjectsSliderProps {
  /**
   * Easily customize or preserve height settings if passed dynamically.
   */
  heightClassName?: string
  projects?: PublicProject[]
  loading?: boolean
  error?: string | null
  onRetry?: () => void
}

export default function ProjectsSlider({
  heightClassName: _heightClassName,
  projects: propProjects,
  loading: propLoading,
  error: propError,
  onRetry,
}: ProjectsSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [internalProjects, setInternalProjects] = useState<PublicProject[]>([])
  const [internalLoading, setInternalLoading] = useState(true)
  const [canScrollPrev, setCanScrollPrev] = useState(false)
  const [canScrollNext, setCanScrollNext] = useState(true)

  const isControlled = propProjects !== undefined
  const projects = isControlled ? propProjects : internalProjects
  const loading = propLoading !== undefined ? propLoading : internalLoading

  useEffect(() => {
    if (isControlled) return
    let cancelled = false
    fetchPublicProjects()
      .then((items) => {
        if (!cancelled) {
          setInternalProjects(items)
          setInternalLoading(false)
        }
      })
      .catch((err) => {
        console.error('Failed to load public projects for slider:', err)
        if (!cancelled) {
          setInternalLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [isControlled])

  const updateScrollButtons = () => {
    if (!trackRef.current) return
    const { scrollLeft, scrollWidth, clientWidth } = trackRef.current
    setCanScrollPrev(scrollLeft > 4)
    setCanScrollNext(scrollLeft + clientWidth < scrollWidth - 4)
  }

  useEffect(() => {
    updateScrollButtons()
    const timer = setTimeout(updateScrollButtons, 150)
    window.addEventListener('resize', updateScrollButtons)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('resize', updateScrollButtons)
    }
  }, [projects])

  const handleScroll = (direction: 'prev' | 'next') => {
    if (!trackRef.current) return
    const cardEl = trackRef.current.firstElementChild as HTMLElement | null
    const cardWidth = cardEl ? cardEl.offsetWidth : 360
    const gap = window.innerWidth >= 1024 ? 32 : 24
    const scrollAmount = cardWidth + gap

    trackRef.current.scrollBy({
      left: direction === 'prev' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    })
  }

  if (!loading && !propError && projects.length === 0) {
    return null
  }

  return (
    <section
      className={`relative w-full bg-[#faf8f6] ${EDITORIAL_SECTION} overflow-hidden`}
      aria-label="Architectural Living"
    >
      {/* ── Minimalist Editorial Header with View More Projects & Nav Controls ── */}
      <div className={`${EDITORIAL_CONTAINER} mb-8 lg:mb-10`}>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-4 border-b border-stone-200/80">
          <div>
            <div className="flex items-center gap-3 mb-2.5">
              <span className="w-8 h-[1px] bg-[#8A6518]" />
              <span className="text-xs uppercase tracking-[0.25em] text-[#8A6518] font-semibold">
                RESIDENTIAL PORTFOLIO
              </span>
            </div>
            <h2 className="font-display font-sans text-3xl sm:text-4xl lg:text-5xl font-normal text-stone-900 tracking-tight">
              Architectural Living
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {/* Previous & Next Navigation Buttons (Desktop Slider) */}
            <div className="hidden lg:flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleScroll('prev')}
                disabled={!canScrollPrev}
                aria-label="Previous project"
                className={`min-w-[44px] min-h-[44px] border border-stone-300 flex items-center justify-center transition-colors rounded-none shadow-none ${
                  canScrollPrev
                    ? 'text-stone-900 hover:border-[#8A6518] hover:text-[#8A6518] cursor-pointer bg-white'
                    : 'opacity-45 cursor-not-allowed text-stone-500 bg-transparent'
                }`}
              >
                <ArrowLeft size={16} />
              </button>

              <button
                type="button"
                onClick={() => handleScroll('next')}
                disabled={!canScrollNext}
                aria-label="Next project"
                className={`min-w-[44px] min-h-[44px] border border-stone-300 flex items-center justify-center transition-colors rounded-none shadow-none ${
                  canScrollNext
                    ? 'text-stone-900 hover:border-[#8A6518] hover:text-[#8A6518] cursor-pointer bg-white'
                    : 'opacity-45 cursor-not-allowed text-stone-500 bg-transparent'
                }`}
              >
                <ArrowRight size={16} />
              </button>
            </div>

            {/* View More Projects Link */}
            <Link
              to="/projects"
              className="inline-flex items-center justify-center min-h-[44px] gap-2.5 px-6 py-2.5 border border-stone-300 text-stone-900 hover:border-[#8A6518] hover:text-[#8A6518] text-xs uppercase tracking-widest font-semibold transition-all shrink-0 bg-white rounded-none shadow-none"
            >
              <span>View More Projects</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>

      {/* ── 2-Column Compact Grid (Mobile/Tablet) & Horizontal Track (Desktop) ── */}
      <div className={EDITORIAL_CONTAINER}>
        <div
          ref={trackRef}
          onScroll={updateScrollButtons}
          className="grid grid-cols-2 gap-3 sm:gap-5 md:gap-6 lg:flex lg:flex-nowrap lg:gap-8 lg:overflow-x-auto lg:scroll-smooth lg:snap-x lg:snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:pb-4"
        >
          {loading ? (
            Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="min-w-0 animate-pulse aspect-[4/5] sm:aspect-[4/4] md:aspect-auto md:min-h-[420px] lg:min-h-[460px] lg:shrink-0 lg:w-[calc((100%-2rem)/2)] xl:w-[calc((100%-4rem)/3)] bg-stone-200 border border-stone-300/70"
              />
            ))
          ) : propError ? (
            <div className="col-span-full w-full py-12 px-6 border border-dashed border-stone-300 bg-white text-center rounded-none">
              <p className="text-sm text-stone-700 font-normal mb-4">{propError}</p>
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="min-h-[44px] px-6 py-2.5 bg-[#1C1917] text-white text-xs uppercase tracking-wider font-semibold rounded-none hover:bg-[#8A6518] transition-colors cursor-pointer"
                >
                  Retry Loading Residences
                </button>
              )}
            </div>
          ) : projects.length === 0 ? (
            <div className="col-span-full w-full py-12 px-6 border border-stone-200 bg-white text-center rounded-none">
              <p className="text-sm text-stone-700 font-normal">
                No residences currently published in the catalog.
              </p>
            </div>
          ) : (
            projects.map((project) => (
              <div
                key={project.id || project.slug}
                className="h-full min-w-0 lg:shrink-0 lg:w-[calc((100%-2rem)/2)] xl:w-[calc((100%-4rem)/3)] lg:snap-start"
              >
                <ProjectCard
                  project={project}
                  headingAs="h3"
                  compactMobile
                  className="h-full"
                />
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  )
}