import { useRef, useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { fetchPublicProjects, type PublicProject } from '@/lib/api'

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

// Curated architectural locations for the monograph index
const DEFAULT_LOCATIONS: Record<string, string> = {
  'cira-residences': 'Bangkok · Thong Lor',
  'corner-ratchathewi': 'Bangkok · Ratchathewi',
  'curva-ekkamai': 'Bangkok · Ekkamai',
  'common-tu': 'Pathum Thani · Rangsit',
  'c-ekkamai': 'Bangkok · Sukhumvit 63',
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
    // Small threshold (4px) to account for fractional subpixel rendering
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
    const gap = window.innerWidth >= 640 ? 32 : 24
    const scrollAmount = cardWidth + gap

    trackRef.current.scrollBy({
      left: direction === 'prev' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    })
  }

  if (!loading && projects.length === 0) {
    return null
  }

  return (
    <section
      className="relative w-full bg-greyon-cream py-2 sm:py-28 md:py-1 overflow-hidden"
      aria-label="Architectural Living"
    >
      {/* ── Minimalist Editorial Header with View More Projects & Nav Controls ── */}
      <div className="container-site mb-12 sm:mb-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-6">
          <div>
            <h2 className="font-display font-sans text-3xl sm:text-4xl lg:text-5xl font-light text-greyon-ink tracking-tight">
              Architectural Living
            </h2>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Previous & Next Navigation Buttons */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleScroll('prev')}
                disabled={!canScrollPrev}
                aria-label="Previous project"
                className={`w-11 h-11 border border-greyon-stone flex items-center justify-center transition-colors rounded-none shadow-none ${
                  canScrollPrev
                    ? 'text-greyon-ink hover:border-greyon-primary hover:text-greyon-primary cursor-pointer bg-white/60 hover:bg-white'
                    : 'opacity-40 cursor-not-allowed text-stone-400 bg-transparent'
                }`}
              >
                <ArrowLeft size={16} />
              </button>

              <button
                type="button"
                onClick={() => handleScroll('next')}
                disabled={!canScrollNext}
                aria-label="Next project"
                className={`w-11 h-11 border border-greyon-stone flex items-center justify-center transition-colors rounded-none shadow-none ${
                  canScrollNext
                    ? 'text-greyon-ink hover:border-greyon-primary hover:text-greyon-primary cursor-pointer bg-white/60 hover:bg-white'
                    : 'opacity-40 cursor-not-allowed text-stone-400 bg-transparent'
                }`}
              >
                <ArrowRight size={16} />
              </button>
            </div>

            {/* View More Projects Link */}
            <Link
              to="/projects"
              className="inline-flex items-center gap-2.5 px-6 py-3 border border-greyon-stone text-greyon-ink hover:border-greyon-primary hover:text-greyon-primary text-xs uppercase tracking-widest font-medium transition-all shrink-0 bg-white/60 hover:bg-white rounded-none shadow-none"
            >
              <span>View More Projects</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>

      {/* ── User-Controlled Horizontal Scroll Track ── */}
      <div className="container-site">
        <div
          ref={trackRef}
          onScroll={updateScrollButtons}
          className="flex gap-6 sm:gap-8 overflow-x-auto scroll-smooth snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-4"
        >
          {loading ? (
            Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="shrink-0 w-[85vw] sm:w-[48vw] md:w-[36vw] lg:w-[360px] animate-pulse"
              >
                <div className="aspect-[3/4] w-full bg-stone-200" />
                <div className="pt-5 space-y-2">
                  <div className="h-3 w-24 bg-stone-200" />
                  <div className="h-6 w-48 bg-stone-200" />
                  <div className="h-3 w-32 bg-stone-200 pt-3" />
                </div>
              </div>
            ))
          ) : propError ? (
            <div className="w-full py-12 px-6 border border-dashed border-stone-300 bg-stone-50/50 text-center rounded-none">
              <p className="text-xs text-stone-500 font-light mb-3">{propError}</p>
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="px-4 py-2 bg-[#18392f] text-white text-[11px] uppercase tracking-wider rounded-none hover:bg-[#c4a35a] transition-colors cursor-pointer"
                >
                  Retry Loading Residences
                </button>
              )}
            </div>
          ) : projects.length === 0 ? (
            <div className="w-full py-12 px-6 border border-stone-200 bg-stone-50/50 text-center rounded-none">
              <p className="text-xs text-stone-500 font-light">
                No residences currently published in the catalog.
              </p>
            </div>
          ) : (
            projects.map((project, idx) => {
              const slideNumber = String(idx + 1).padStart(2, '0')
              const location =
                (project.tagline?.includes('·') ? project.tagline.split('·')[0].trim() : null) ||
                DEFAULT_LOCATIONS[project.slug] ||
                project.category ||
                'Bangkok'
              const specInfo = project.startingPrice
                ? `Starting from ${project.startingPrice}`
                : project.tagline || project.category
              const targetUrl = `/project/${project.slug || project.id}`

              return (
                <Link
                  key={project.id || project.slug}
                  to={targetUrl}
                  className="group block shrink-0 w-[85vw] sm:w-[48vw] md:w-[36vw] lg:w-[360px] snap-start select-none rounded-none shadow-none"
                >
                  {/* Sharp Architectural Portrait Image (aspect-[3/4], crisp sharp edges) */}
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-greyon-sand rounded-none shadow-none">
                    <img
                      src={project.coverImage || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'}
                      alt={project.name}
                      className="w-full h-full object-cover object-center transform scale-100 group-hover:scale-[1.03] transition-transform duration-700 ease-out rounded-none"
                      loading="lazy"
                    />
                  </div>

                  {/* Meta Block with Sharp Geometry & Editorial View Detail Action */}
                  <div className="pt-5 rounded-none">
                    {/* Top line: Project number + Location */}
                    <span className="font-display font-sans text-xs tracking-[0.25em] uppercase text-greyon-gold-deep font-medium block">
                      {slideNumber} — {location}
                    </span>

                    {/* Main line: Residence Title */}
                    <h3 className="font-display font-sans text-2xl font-light text-greyon-ink tracking-tight mt-1.5 group-hover:text-greyon-primary transition-colors">
                      {project.name}
                    </h3>

                    {/* Bottom line: Specs + Explicit View Detail Trigger */}
                    <div className="border-t border-greyon-stone/40 pt-3 mt-4 text-xs text-greyon-muted flex items-center justify-between font-light">
                      <span className="line-clamp-1">{specInfo}</span>
                      <span className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wider font-medium text-greyon-ink group-hover:text-greyon-primary transition-colors shrink-0 ml-3">
                        <span>View Detail</span>
                        <ArrowUpRight
                          size={13}
                          className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                      </span>
                    </div>
                  </div>
                </Link>
              )
            })
          )}
        </div>
      </div>
    </section>
  )
}
