import { Link } from 'react-router-dom'
import type { PublicProject } from '@/lib/api'
import { cn } from '@/lib/utils'

export interface ProjectCardProps {
  project: PublicProject
  headingAs?: 'h2' | 'h3'
  compactMobile?: boolean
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
  compactMobile = true,
  className,
}: ProjectCardProps) {
  const HeadingTag = headingAs
  const targetUrl = `/projects/${project.slug || project.id}`
  const categoryLabel = resolveCategoryLabel(project)
  const locationStat = project.keyStats
    ?.find((s) => s.label?.toLowerCase().includes('location'))
    ?.value?.trim()
  const primaryMeta = project.startingPrice
    ? `Starts From ${project.startingPrice}`
    : locationStat || 'Private Dossier'

  return (
    <Link
      to={targetUrl}
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-none border border-stone-300/70 bg-[#1C1917] select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C158]',
        compactMobile
          ? 'aspect-[4/5] sm:aspect-[4/4] md:aspect-auto md:min-h-[420px] lg:min-h-[460px]'
          : 'min-h-[380px] sm:min-h-[420px] lg:min-h-[460px]',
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
        className={cn(
          'pointer-events-none absolute inset-0 transition-opacity duration-500',
          compactMobile
            ? 'bg-gradient-to-t from-black/90 via-black/35 to-transparent md:from-black/90 md:via-black/55 md:to-black/35'
            : 'bg-gradient-to-t from-black/90 via-black/55 to-black/35'
        )}
      />

      {/* ── Single Flex-Column Interior (Zero Colliding Absolute Layers) ── */}
      <div
        className={cn(
          'relative z-10 flex h-full flex-1 flex-col justify-between',
          compactMobile ? 'p-3 sm:p-4 md:p-7 lg:p-9' : 'p-5 sm:p-7 lg:p-9'
        )}
      >
        {/* Top Category Row */}
        <div
          className={cn(
            'flex-wrap items-center justify-between gap-2 text-xs tracking-[0.18em] uppercase text-stone-200',
            compactMobile ? 'hidden md:flex' : 'flex'
          )}
        >
          <span className="font-display font-semibold text-[#E5C158]">
            Featured Residence
          </span>
          <span className="font-display font-medium text-stone-200">
            {categoryLabel}
          </span>
        </div>

        {/* Bottom Content Block */}
        <div className={cn('mt-auto', compactMobile ? 'pt-4 md:pt-10 space-y-1 md:space-y-2.5' : 'pt-10 space-y-2.5')}>
          <HeadingTag
            className={cn(
              'font-display font-normal text-white tracking-tight',
              compactMobile
                ? 'text-sm sm:text-base md:text-3xl lg:text-4xl leading-snug md:leading-tight line-clamp-2'
                : 'text-2xl sm:text-3xl lg:text-4xl leading-tight'
            )}
          >
            {project.name}
          </HeadingTag>

          {project.tagline && (
            <p
              className={cn(
                'font-body text-sm sm:text-base text-stone-200 font-normal leading-relaxed max-w-xl',
                compactMobile && 'hidden md:block'
              )}
            >
              {project.tagline}
            </p>
          )}

          <div
            className={cn(
              'flex flex-wrap items-end justify-between gap-x-6 gap-y-3',
              compactMobile ? 'pt-0.5 md:pt-2' : 'pt-2'
            )}
          >
            <p
              className={cn(
                'font-mono text-[#E5C158] font-medium tracking-wider min-w-0',
                compactMobile
                  ? 'text-[11px] sm:text-xs md:text-base truncate'
                  : 'text-xs sm:text-sm'
              )}
            >
              {primaryMeta}
            </p>

            <span
              className={cn(
                'items-center gap-2 border-b-2 border-white/60 group-hover:border-[#E5C158] pb-1 font-display text-xs tracking-[0.2em] uppercase text-white font-semibold group-hover:text-[#E5C158] transition-colors duration-200 shrink-0',
                compactMobile ? 'hidden md:inline-flex' : 'inline-flex'
              )}
            >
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
