import { Link } from 'react-router-dom'
import type { PublicProject } from '@/lib/api'
import { cn } from '@/lib/utils'

export interface ProjectCardProps {
  project: PublicProject
  headingAs?: 'h2' | 'h3'
  className?: string
}

const FALLBACK_COVER =
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80'

function resolveCategoryLabel(project: PublicProject): string {
  if (project.category?.trim()) return project.category.trim()
  if (
    project.tagline?.toLowerCase().includes('detached') ||
    project.slug === 'cira-residences'
  ) {
    return 'Detached House'
  }
  return 'Condominium'
}

export default function ProjectCard({
  project,
  headingAs = 'h3',
  className,
}: ProjectCardProps) {
  const HeadingTag = headingAs
  const targetUrl = `/projects/${project.slug || project.id}`
  const categoryLabel = resolveCategoryLabel(project)

  return (
    <Link
      to={targetUrl}
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-none border border-stone-300/70 bg-[#1C1917] min-h-[380px] sm:min-h-[420px] lg:min-h-[460px] select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C158]',
        className
      )}
    >
      {/* ── Background Photographic Canvas ── */}
      <img
        src={project.coverImage || FALLBACK_COVER}
        alt={project.name}
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
      />

      {/* ── Multi-Stop Dark Gradient Scrim ── */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/35 transition-opacity duration-500"
      />

      {/* ── Single Flex-Column Interior (Zero Colliding Absolute Layers) ── */}
      <div className="relative z-10 flex h-full flex-1 flex-col justify-between p-5 sm:p-7 lg:p-9">
        {/* Top Category Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs tracking-[0.18em] uppercase text-stone-200">
          <span className="font-display font-semibold text-[#E5C158]">
            Featured Residence
          </span>
          <span className="font-display font-medium text-stone-200">
            {categoryLabel}
          </span>
        </div>

        {/* Bottom Content Block */}
        <div className="mt-auto pt-10 space-y-2.5">
          <HeadingTag className="font-display text-2xl sm:text-3xl lg:text-4xl font-normal text-white tracking-tight leading-tight">
            {project.name}
          </HeadingTag>

          {project.tagline && (
            <p className="font-body text-sm sm:text-base text-stone-200 font-normal leading-relaxed max-w-xl">
              {project.tagline}
            </p>
          )}

          <div className="pt-2 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
            <p className="font-mono text-xs sm:text-sm text-[#E5C158] font-medium tracking-wider">
              {project.startingPrice
                ? `Starts From ${project.startingPrice}`
                : 'Private Dossier'}
            </p>

            <span className="inline-flex items-center gap-2 border-b-2 border-white/60 group-hover:border-[#E5C158] pb-1 font-display text-xs tracking-[0.2em] uppercase text-white font-semibold group-hover:text-[#E5C158] transition-colors duration-200 shrink-0">
              <span>Explore Residence</span>
              <span
                aria-hidden="true"
                className="text-sm transition-transform duration-300 group-hover:translate-x-1"
              >
                →
              </span>
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}
