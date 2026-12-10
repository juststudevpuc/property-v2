import { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { fetchPublicProjects, type PublicProject } from '@/lib/api'
import { EDITORIAL_CONTAINER, EDITORIAL_PAGE_OFFSET } from '@/lib/layout'
import ProjectCard from '@/components/shared/ProjectCard'

const CATEGORIES = ['All Projects', 'Condominium', 'Detached House'] as const
type Category = (typeof CATEGORIES)[number]

function isDetachedHouse(project: PublicProject): boolean {
  return Boolean(
    project.category?.toLowerCase().includes('detached') ||
      project.tagline?.toLowerCase().includes('detached') ||
      project.slug === 'cira-residences'
  )
}

export default function ProjectsPage() {
  const [activeCategory, setActiveCategory] = useState<Category>('All Projects')
  const [projects, setProjects] = useState<PublicProject[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadProjects = () => {
    setLoading(true)
    setError(null)
    fetchPublicProjects()
      .then((items) => {
        setProjects(items)
        setLoading(false)
      })
      .catch((err) => {
        console.error('Failed to load projects archive:', err)
        setError('Failed to load portfolio archive. Please verify connection and retry.')
        setLoading(false)
      })
  }

  useEffect(() => {
    loadProjects()
  }, [])

  const categoryCounts = useMemo(() => {
    return {
      'All Projects': projects.length,
      'Condominium': projects.filter((p) => !isDetachedHouse(p)).length,
      'Detached House': projects.filter(isDetachedHouse).length,
    }
  }, [projects])

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'All Projects') return projects
    if (activeCategory === 'Detached House') {
      return projects.filter(isDetachedHouse)
    }
    if (activeCategory === 'Condominium') {
      return projects.filter((p) => !isDetachedHouse(p))
    }
    return projects
  }, [activeCategory, projects])

  return (
    <div className={`bg-[#faf8f6] text-stone-900 ${EDITORIAL_PAGE_OFFSET} select-none`}>
      <div className={EDITORIAL_CONTAINER}>
        
        {/* ── Page Header & Monograph Eyebrow ──────────────────── */}
        <header className="border-b border-stone-300/80 pb-8 mb-10 lg:mb-14">
          <div className="flex items-center gap-3 mb-2.5">
            <span className="w-8 h-[1px] bg-[#8A6518]" />
            <p className="font-display text-xs tracking-[0.28em] uppercase text-[#8A6518] font-semibold">
              Portfolio Archive
            </p>
          </div>
          <div className="mt-2 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-normal tracking-tight text-stone-900">
              Selected Residences
            </h1>
            <p className="font-body text-stone-700 font-normal text-sm sm:text-base max-w-xl leading-relaxed">
              A curated collection of bespoke habitats defined by spatial purity, noble materials, and quiet distinction.
            </p>
          </div>
        </header>

        {/* ── Split Layout: Sticky Index + Exhibition Stack ────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-start">
          
          {/* ── Left Sidebar (Editorial Category Menu) ─────────── */}
          <aside className="lg:col-span-3 min-w-0">
            <div className="lg:sticky lg:top-28 flex flex-col items-start lg:border-l lg:border-stone-300/80 lg:pl-6 w-full">
              <nav
                className="flex flex-row lg:flex-col flex-nowrap lg:flex-wrap gap-2 lg:gap-3 w-full overflow-x-auto lg:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-1 lg:pb-0"
                aria-label="Project categories"
              >
                {CATEGORIES.map((cat) => {
                  const isActive = activeCategory === cat
                  const count = categoryCounts[cat]

                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      className={`group shrink-0 whitespace-nowrap flex items-center justify-between lg:w-full text-left px-2.5 py-1.5 text-[11px] lg:px-0 lg:py-2 lg:min-h-[44px] border lg:border-0 lg:border-b transition-all duration-200 cursor-pointer focus:outline-none ${
                        isActive
                          ? 'bg-white lg:bg-transparent border-[#8A6518] lg:border-[#8A6518]'
                          : 'bg-white/60 lg:bg-transparent border-stone-300 lg:border-stone-200/80 hover:border-[#8A6518]/60'
                      }`}
                    >
                      <span
                        className={`font-display text-[11px] sm:text-xs lg:text-xl tracking-tight transition-colors duration-200 ${
                          isActive
                            ? 'text-[#8A6518] font-semibold'
                            : 'text-stone-700 font-normal group-hover:text-stone-900'
                        }`}
                      >
                        {cat}
                      </span>

                      <span
                        className={`font-display text-[11px] lg:text-xs tracking-widest transition-colors duration-200 pl-1.5 lg:pl-3 ${
                          isActive
                            ? 'text-[#8A6518] font-semibold'
                            : 'text-stone-600 font-normal group-hover:text-stone-900'
                        }`}
                      >
                        ({loading ? '—' : count})
                      </span>
                    </button>
                  )
                })}
              </nav>
            </div>
          </aside>

          {/* ── Right Column (Sharp Monolith Project Exhibition) ── */}
          <main className="lg:col-span-9 min-w-0">
            {error && (
              <div className="p-8 border border-red-300 bg-red-50/70 text-center mb-10 rounded-none">
                <p className="text-sm text-red-800 font-normal mb-4">{error}</p>
                <button
                  onClick={loadProjects}
                  className="min-h-[44px] px-6 py-2.5 bg-[#1C1917] text-white text-xs uppercase tracking-widest font-semibold hover:bg-[#8A6518] transition-colors cursor-pointer rounded-none"
                >
                  Retry Connection
                </button>
              </div>
            )}

            {loading ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-5 md:gap-6 lg:grid-cols-1 lg:gap-8">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="min-w-0 animate-pulse aspect-[4/5] sm:aspect-[4/4] md:aspect-auto md:min-h-[420px] lg:min-h-[460px] bg-stone-200 border border-stone-300/70"
                  />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:gap-5 md:gap-6 lg:grid-cols-1 lg:gap-8">
                <AnimatePresence mode="popLayout">
                  {filteredProjects.map((project) => (
                    <motion.article
                      key={project.id || project.slug}
                      layout="position"
                      initial={{ opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full min-w-0"
                    >
                      <ProjectCard
                        project={project}
                        headingAs="h2"
                        compactMobile
                        className="h-full"
                      />
                    </motion.article>
                  ))}
                </AnimatePresence>
              </div>
            )}

            {!loading && filteredProjects.length === 0 && (
              <div className="py-16 px-6 text-center border border-stone-300/80 bg-white">
                <p className="font-display text-xs tracking-[0.25em] uppercase text-stone-600 font-medium">
                  No residences cataloged in this classification.
                </p>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}