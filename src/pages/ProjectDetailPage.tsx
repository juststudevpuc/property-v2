import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Download,
  CheckCircle2,
  X,
  FileText,
} from 'lucide-react'
import { fetchPublicProjectDetail, submitProjectInquiry, type PublicProject } from '@/lib/api'
import { EDITORIAL_CONTAINER, EDITORIAL_SECTION, EDITORIAL_PAGE_OFFSET } from '@/lib/layout'
import OdometerCounter from '@/components/ui/OdometerCounter'

export default function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const [project, setProject] = useState<PublicProject | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [activeHouseIndex, setActiveHouseIndex] = useState(0)
  const [activeAmenityIndex, setActiveAmenityIndex] = useState(0)

  // Registration Form State
  const [registerForm, setRegisterForm] = useState({ name: '', phone: '', email: '' })
  const [isRegistering, setIsRegistering] = useState(false)
  const [isRegistered, setIsRegistered] = useState(false)
  const [registerError, setRegisterError] = useState<string | null>(null)

  // Brochure Modal State
  const [isBrochureOpen, setIsBrochureOpen] = useState(false)
  const [brochureEmail, setBrochureEmail] = useState('')
  const [isBrochureSent, setIsBrochureSent] = useState(false)
  const [isBrochureSending, setIsBrochureSending] = useState(false)
  const [brochureError, setBrochureError] = useState<string | null>(null)

  // Lightbox State
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  useEffect(() => {
    if (!slug) {
      setLoading(false)
      return
    }

    let isMounted = true
    setLoading(true)
    setError(null)

    fetchPublicProjectDetail(slug)
      .then((data) => {
        if (!isMounted) return
        setProject(data)
        setActiveHouseIndex(0)
        setActiveAmenityIndex(0)
        setLoading(false)
      })
      .catch((err) => {
        console.error('Failed to load project detail:', err)
        if (!isMounted) return
        setError('Residence could not be retrieved.')
        setLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [slug])

  // Loading Skeleton State
  if (loading) {
    return (
      <div
        data-nav-surface="light"
        className={`bg-[#faf8f6] text-stone-900 ${EDITORIAL_PAGE_OFFSET} select-none animate-pulse`}
      >
        <div className={EDITORIAL_CONTAINER}>
          <div className="w-full aspect-[16/10] sm:aspect-[21/9] bg-stone-200" />
          <div className="py-10 space-y-6">
            <div className="h-8 w-1/3 bg-stone-200" />
            <div className="h-4 w-2/3 bg-stone-200" />
            <div className="h-4 w-1/2 bg-stone-200" />
          </div>
        </div>
      </div>
    )
  }

  // Not Found State
  if (!project || error) {
    return (
      <div
        data-nav-surface="light"
        className={`bg-[#faf8f6] text-stone-900 ${EDITORIAL_PAGE_OFFSET} select-none`}
      >
        <div className={`${EDITORIAL_CONTAINER} py-16 sm:py-24 text-center border-y border-stone-300/70`}>
          <p className="font-display text-xs tracking-[0.3em] uppercase text-[#8A6518] font-semibold mb-3">
            Portfolio
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-normal text-stone-900 mb-4">
            Residence Not Found
          </h1>
          <p className="font-body text-sm text-stone-700 font-normal max-w-md mx-auto leading-relaxed mb-8">
            The requested property is unavailable or archived from the active collection.
          </p>
          <Link
            to="/projects"
            className="inline-flex items-center justify-center min-h-[44px] gap-3 px-8 py-3 bg-greyon-primary text-white text-xs font-display font-semibold tracking-widest uppercase hover:bg-greyon-primary-hover transition-colors rounded-none"
          >
            <ArrowLeft size={14} />
            <span>Return to Portfolio</span>
          </Link>
        </div>
      </div>
    )
  }

  const propertyType = project.category || 'Super Luxury Residence'
  const startingPrice = project.startingPrice || '125 MB*'
  const conceptParagraphs: string[] = Array.isArray(project.conceptText)
    ? project.conceptText
    : typeof (project as any).conceptText === 'string'
      ? ((project as any).conceptText as string).split('\n\n').filter(Boolean)
      : []
  const keyStats = project.keyStats || []
  const houseTypes = project.houseTypes || []
  const amenitiesList = project.amenities || []
  const galleryImages = (project.gallery || []).map((g) => g.url).filter(Boolean)
  const activeGalleryImages = galleryImages.length > 0 ? galleryImages : [project.coverImage]

  const currentHouse = houseTypes[activeHouseIndex] || houseTypes[0] || null
  const currentAmenity = amenitiesList[activeAmenityIndex] || amenitiesList[0] || null

  const specsList = currentHouse
    ? [
        { label: 'Land Area', value: currentHouse.specs?.landArea || '—' },
        { label: 'Usable Area', value: currentHouse.specs?.usableArea || '—' },
        { label: 'Bedroom', value: currentHouse.specs?.bedroom || '—' },
        { label: 'Bathroom', value: currentHouse.specs?.bathroom || '—' },
        { label: 'Powder Room', value: currentHouse.specs?.powderRoom || '—' },
        { label: 'Parking', value: currentHouse.specs?.parking || '—' },
      ]
    : []

  const progressText = project.progressText || 'Construction of the residence project is completed'
  const progressPercent = project.progressPercent ?? 100
  const auditLabel = project.auditLabel || 'Certified for Occupancy'

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!registerForm.email.trim()) return
    setIsRegistering(true)
    setRegisterError(null)

    try {
      await submitProjectInquiry({
        name: registerForm.name.trim() || undefined,
        phone: registerForm.phone.trim() || undefined,
        email: registerForm.email.trim(),
        project: project?.name,
        slug: project?.slug || slug,
        type: 'viewing',
        message: `Requested private viewing schedule & dossier for ${project?.name || 'residence'}.`,
      })
      setIsRegistered(true)
    } catch (err) {
      console.error('Failed to submit viewing inquiry:', err)
      setRegisterError(
        err instanceof Error ? err.message : 'Transmission failed. Please check your connection and retry.'
      )
    } finally {
      setIsRegistering(false)
    }
  }

  const handleBrochureDownload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!brochureEmail.trim()) return
    setIsBrochureSending(true)
    setBrochureError(null)

    try {
      await submitProjectInquiry({
        email: brochureEmail.trim(),
        project: project?.name,
        slug: project?.slug || slug,
        type: 'brochure',
        message: `Requested official confidential architectural catalog and layout dossier for ${project?.name || 'residence'}.`,
      })
      setIsBrochureSent(true)
      setTimeout(() => {
        setIsBrochureSent(false)
        setIsBrochureOpen(false)
        setBrochureEmail('')
      }, 2400)
    } catch (err) {
      console.error('Failed to submit brochure inquiry:', err)
      setBrochureError(
        err instanceof Error ? err.message : 'Transmission failed. Please check your connection and retry.'
      )
    } finally {
      setIsBrochureSending(false)
    }
  }

  const scrollToRegister = () => {
    const el = document.getElementById('inquiry-section')
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <div className="bg-[#faf8f6] text-stone-900 select-none">
      
      {/* ── 1. Full-Bleed Editorial Hero ────────────────────────── */}
      <section className="relative w-full min-h-[580px] h-[85vh] lg:h-[90vh] max-h-[920px] overflow-hidden flex items-end bg-[#1C1917]">
        <img
          src={project.coverImage || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1800&q=85'}
          alt={project.name}
          className="absolute inset-0 w-full h-full object-cover opacity-85"
          loading="eager"
        />

        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/75 via-black/30 to-transparent pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/20 pointer-events-none" />

        <div className={`relative z-10 ${EDITORIAL_CONTAINER} pb-10 sm:pb-14 lg:pb-20 pt-28`}>
          <nav className="flex flex-wrap items-center gap-2 font-display text-xs tracking-[0.22em] uppercase text-stone-200 mb-6 sm:mb-8">
            <Link to="/projects" className="hover:text-white transition-colors min-h-[32px] inline-flex items-center">
              Portfolio
            </Link>
            <span className="text-white/40">/</span>
            <span className="text-stone-200">{propertyType}</span>
            <span className="text-white/40">/</span>
            <span className="text-[#E5C158] font-semibold">{project.name}</span>
          </nav>

          <div className="border-t border-white/25 pt-8 sm:pt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 xl:gap-12 items-end justify-between">
            <div className="lg:col-span-7">
              <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl xl:text-7xl font-normal text-white tracking-tight uppercase leading-[1.02] mb-3 sm:mb-4">
                {project.name}
              </h1>
              <p className="font-body text-sm sm:text-base md:text-lg text-stone-200 font-normal max-w-xl leading-relaxed">
                {project.tagline || 'Super Luxury Residence'}
              </p>
            </div>

            <div className="lg:col-span-5 flex flex-col lg:items-end justify-end">
              <div className="mb-5 lg:text-right">
                <span className="block font-display text-xs uppercase tracking-[0.25em] text-[#D4AF37] font-semibold mb-1">
                  Valuation From
                </span>
                <span className="font-display text-3xl sm:text-4xl md:text-5xl font-normal text-white tracking-tight">
                  <OdometerCounter value={startingPrice} />
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                <button
                  type="button"
                  onClick={scrollToRegister}
                  className="min-h-[44px] px-7 py-3 bg-white text-stone-900 font-display text-xs font-semibold tracking-[0.2em] uppercase hover:bg-[#FAF8F6] transition-colors cursor-pointer rounded-none"
                >
                  Request Dossier
                </button>
                <button
                  type="button"
                  onClick={() => setIsBrochureOpen(true)}
                  className="min-h-[44px] px-7 py-3 border border-white/60 text-white font-display text-xs font-semibold tracking-[0.2em] uppercase hover:bg-white/10 hover:border-white transition-colors cursor-pointer rounded-none"
                >
                  e-Brochure
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. Spatial Philosophy & Direct Proportions ──────────── */}
      {(conceptParagraphs.length > 0 || keyStats.length > 0) && (
        <section className={`${EDITORIAL_SECTION} ${EDITORIAL_CONTAINER}`}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-start">
            <div className="lg:col-span-7 max-w-xl">
              <div className="flex items-center gap-3 mb-3">
                <span className="w-8 h-[1px] bg-[#8A6518]" />
                <span className="font-display text-xs tracking-[0.3em] uppercase text-[#8A6518] font-semibold">
                  Spatial Philosophy
                </span>
              </div>
              <div className="space-y-5 font-body text-base text-stone-700 leading-relaxed font-normal">
                {conceptParagraphs.length > 0 ? (
                  conceptParagraphs.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))
                ) : (
                  <p>
                    Conceived as a sanctuary of understated grandeur, each residence represents a harmonious fusion of monolithic architecture, natural lighting, and refined privacy.
                  </p>
                )}
              </div>
            </div>

            {keyStats.length > 0 && (
              <div className="lg:col-span-5">
                <div className="grid grid-cols-2 lg:grid-cols-1 gap-6 lg:gap-8 border-t lg:border-t-0 lg:border-l border-stone-300/80 pt-8 lg:pt-0 lg:pl-12">
                  {keyStats.map((stat, index) => (
                    <div key={index} className="flex flex-col">
                      <span className="font-display text-3xl sm:text-4xl lg:text-5xl font-normal text-stone-900 tracking-tight leading-none mb-2">
                        <OdometerCounter value={stat.value} />
                      </span>
                      <span className="font-display text-xs uppercase tracking-[0.22em] text-stone-600 font-medium">
                        {stat.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── 3. Typology Monograph (Sharp, Borderless Canvas) ─────── */}
      {houseTypes.length > 0 && currentHouse && (
        <section className={`w-full bg-[#faf8f6] border-t border-stone-200/80 ${EDITORIAL_SECTION}`}>
          <div className={EDITORIAL_CONTAINER}>
            <div className="border-b border-stone-300/80 pb-6 mb-8 lg:mb-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="w-8 h-[1px] bg-[#8A6518]" />
                  <span className="font-display text-xs tracking-[0.3em] uppercase text-[#8A6518] font-semibold">
                    Configurations
                  </span>
                </div>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight text-stone-900">
                  Residence Typologies
                </h2>
              </div>

              <nav className="flex flex-wrap items-center gap-x-6 gap-y-2" aria-label="Residence typologies">
                {houseTypes.map((type, idx) => {
                  const isActive = activeHouseIndex === idx
                  return (
                    <button
                      key={type.name + idx}
                      type="button"
                      onClick={() => setActiveHouseIndex(idx)}
                      className={`min-h-[44px] font-display text-xs sm:text-sm tracking-widest uppercase transition-all duration-200 pb-1 border-b-2 cursor-pointer ${
                        isActive
                          ? 'text-[#8A6518] border-[#8A6518] font-semibold'
                          : 'text-stone-600 border-transparent font-medium hover:text-stone-900'
                      }`}
                    >
                      {type.name}
                    </button>
                  )
                })}
              </nav>
            </div>

            <div className="relative aspect-[4/3] sm:aspect-[16/10] w-full overflow-hidden bg-stone-200 border border-stone-300/70 rounded-none mb-8">
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeHouseIndex}
                  src={currentHouse.image || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1800&q=85'}
                  alt={currentHouse.name}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full h-full object-cover"
                  loading="eager"
                />
              </AnimatePresence>
              <div className="hidden sm:block absolute top-6 left-6 pointer-events-none">
                <span className="font-display text-xs tracking-widest uppercase text-white font-semibold bg-[#1C1917]/80 px-4 py-2 backdrop-blur-sm">
                  {currentHouse.subtitle || currentHouse.name}
                </span>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeHouseIndex}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35 }}
                className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6 border-t border-stone-300/80 pt-6"
              >
                {specsList.map((spec) => (
                  <div key={spec.label} className="flex flex-col">
                    <span className="font-display text-xs uppercase tracking-wider text-stone-600 font-medium mb-1">
                      {spec.label}
                    </span>
                    <span className="font-display text-sm sm:text-base font-semibold text-stone-900">
                      {spec.value}
                    </span>
                  </div>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>
        </section>
      )}

      {/* ── 4. Architectural Film & Gallery Lightbox ─────────────── */}
      <section className={`w-full bg-[#1C1917] ${EDITORIAL_SECTION}`}>
        <div className={EDITORIAL_CONTAINER}>
          <div className="relative aspect-[16/10] lg:aspect-[21/9] w-full overflow-hidden bg-[#1C1917] border border-white/15">
            {project.videoUrl ? (
              <video
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover opacity-75"
              >
                <source src={project.videoUrl} type="video/mp4" />
              </video>
            ) : (
              <video
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover opacity-75"
              >
                <source src="/Blueprint.mp4" type="video/mp4" />
                <source src="/staying.mp4" type="video/mp4" />
              </video>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/20 pointer-events-none" />
          </div>

          {activeGalleryImages.length > 0 && (
            <div className="mt-5 flex items-center gap-3 overflow-x-auto pb-1">
              {activeGalleryImages.slice(0, 5).map((imgUrl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`Open gallery image ${idx + 1}`}
                  className="shrink-0 w-24 h-16 md:w-32 md:h-20 min-h-[44px] overflow-hidden cursor-pointer rounded-none border border-white/30 hover:border-[#D4AF37] transition-all"
                >
                  <img
                    src={imgUrl}
                    alt={`Gallery perspective ${idx + 1}`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              className="absolute top-6 right-6 min-h-[44px] min-w-[44px] flex items-center justify-center text-stone-200 hover:text-white cursor-pointer transition-colors z-20"
              aria-label="Close lightbox"
            >
              <X size={24} />
            </button>

            <button
              type="button"
              onClick={() =>
                setLightboxIndex((prev) =>
                  prev !== null ? (prev - 1 + activeGalleryImages.length) % activeGalleryImages.length : null
                )
              }
              className="absolute left-4 sm:left-6 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center text-stone-200 hover:text-white cursor-pointer transition-colors z-20"
              aria-label="Previous image"
            >
              <ChevronLeft size={32} />
            </button>

            <button
              type="button"
              onClick={() =>
                setLightboxIndex((prev) =>
                  prev !== null ? (prev + 1) % activeGalleryImages.length : null
                )
              }
              className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center text-stone-200 hover:text-white cursor-pointer transition-colors z-20"
              aria-label="Next image"
            >
              <ChevronRight size={32} />
            </button>

            <motion.img
              key={lightboxIndex}
              src={activeGalleryImages[lightboxIndex]}
              alt="Architectural View"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="max-w-[90vw] max-h-[85vh] object-contain rounded-none"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── 5. Curated Amenities (5/7 Split Hierarchy) ───────────── */}
      {amenitiesList.length > 0 && currentAmenity && (
        <section className={`w-full bg-[#faf8f6] border-t border-stone-200/80 ${EDITORIAL_SECTION}`}>
          <div className={EDITORIAL_CONTAINER}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 xl:gap-12 items-center">
              <div className="lg:col-span-5 flex flex-col justify-between max-w-xl">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <span className="w-8 h-[1px] bg-[#8A6518]" />
                    <span className="font-display text-xs tracking-[0.3em] uppercase text-[#8A6518] font-semibold">
                      Hospitality Features
                    </span>
                  </div>
                  <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-normal text-stone-900 tracking-tight mb-4">
                    Curated Amenities
                  </h2>
                  <p className="font-body text-sm sm:text-base text-stone-700 leading-relaxed font-normal mb-8">
                    Spaces tailored to preserve privacy, promote contemplative calm, and host sovereign gatherings.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1 w-full border-t border-stone-300/80 pt-2">
                  {amenitiesList.map((item, index) => {
                    const isActive = index === activeAmenityIndex
                    return (
                      <button
                        type="button"
                        key={item.name + index}
                        onClick={() => setActiveAmenityIndex(index)}
                        className={`w-full min-h-[44px] text-left py-2.5 border-b-2 transition-colors cursor-pointer font-display text-xs tracking-wider uppercase ${
                          isActive
                            ? 'border-[#8A6518] text-[#8A6518] font-semibold'
                            : 'border-stone-300/60 text-stone-700 font-normal hover:text-stone-900'
                        }`}
                      >
                        {item.name}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="relative aspect-[4/3] sm:aspect-[16/10] w-full overflow-hidden bg-stone-200 border border-stone-300/70">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activeAmenityIndex}
                      src={currentAmenity.image || 'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=1800&q=85'}
                      alt={currentAmenity.name}
                      className="w-full h-full object-cover"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.5 }}
                    />
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── 6. Blueprint & Structural Integrity ─────────────────── */}
      <section className={`w-full bg-[#1C1917] text-[#FAF8F6] ${EDITORIAL_SECTION}`}>
        <div className={EDITORIAL_CONTAINER}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-center">
            
            <div className="lg:col-span-7">
              <svg
                viewBox="0 0 600 420"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-auto text-stone-300/70"
              >
                <g stroke="currentColor" strokeWidth="1" fill="none" strokeDasharray="4 4">
                  <line x1="80" y1="45" x2="80" y2="350" />
                  <line x1="220" y1="45" x2="220" y2="350" />
                  <line x1="380" y1="45" x2="380" y2="350" />
                  <line x1="500" y1="45" x2="500" y2="350" />
                  <line x1="40" y1="330" x2="560" y2="330" strokeDasharray="6 3" />

                  <rect x="150" y="210" width="330" height="120" />
                  <path d="M 60 250 L 150 250" />
                  <line x1="80" y1="250" x2="80" y2="330" />
                  <line x1="100" y1="250" x2="100" y2="330" />

                  <rect x="180" y="230" width="60" height="100" />
                  <rect x="270" y="220" width="190" height="110" />
                  <line x1="315" y1="220" x2="315" y2="330" />
                  <line x1="360" y1="220" x2="360" y2="330" />

                  <rect x="110" y="110" width="310" height="100" />
                  <rect x="130" y="125" width="180" height="70" />
                  <rect x="330" y="130" width="90" height="80" />

                  <path d="M 90 100 L 440 100 L 440 110 L 90 110 Z" />
                  <rect x="200" y="60" width="160" height="40" />

                  <line x1="60" y1="370" x2="500" y2="370" />
                  <line x1="530" y1="52" x2="530" y2="330" />
                </g>
              </svg>
            </div>

            <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-white/15 pt-8 lg:pt-0 lg:pl-12 max-w-xl">
              <span className="font-display text-xs tracking-[0.3em] uppercase text-[#D4AF37] font-semibold block mb-3">
                Milestone Verification
              </span>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-normal text-white tracking-tight mb-4">
                Structural Execution
              </h2>
              <p className="font-body text-sm text-stone-200 leading-relaxed font-normal mb-8">
                {progressText}
              </p>

              <div className="space-y-5">
                <div>
                  <span className="font-display text-xs uppercase tracking-widest text-stone-300 block mb-1">
                    Completion Status
                  </span>
                  <span className="font-display text-2xl font-normal text-white">
                    {progressPercent}%
                  </span>
                </div>
                <div>
                  <span className="font-display text-xs uppercase tracking-widest text-stone-300 block mb-1">
                    Audit Verification
                  </span>
                  <span className="font-display text-sm font-semibold text-[#E5C158]">
                    {auditLabel}
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── 7. Direct Private Inquiry Desk ───────────────────────── */}
      <section id="inquiry-section" className={`${EDITORIAL_SECTION} ${EDITORIAL_CONTAINER}`}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-start">
          <div className="lg:col-span-5 max-w-xl">
            <div className="flex items-center gap-3 mb-3">
              <span className="w-8 h-[1px] bg-[#8A6518]" />
              <span className="font-display text-xs tracking-[0.3em] uppercase text-[#8A6518] font-semibold">
                Private Advisory
              </span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-normal text-stone-900 tracking-tight mb-4">
              Schedule a Viewing
            </h2>
            <p className="font-body text-sm sm:text-base text-stone-700 leading-relaxed font-normal">
              Our residential directors provide discreet consultations, bespoke architectural dossiers, and private on-site viewings.
            </p>
          </div>

          <div className="lg:col-span-7">
            {isRegistered ? (
              <div className="py-10 border-t border-stone-300/80">
                <CheckCircle2 size={32} className="text-greyon-primary mb-3" />
                <h3 className="font-display text-2xl font-normal text-stone-900 mb-1">
                  Inquiry Registered
                </h3>
                <p className="font-body text-sm text-stone-700 font-normal">
                  A dedicated director will reach out within 24 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block font-display text-xs uppercase tracking-widest text-stone-600 font-medium mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={registerForm.name}
                      onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })}
                      placeholder="Mr. / Ms. / Dr."
                      className="w-full min-h-[44px] bg-transparent border-b border-stone-300 py-2 font-display text-sm text-stone-900 focus:outline-none focus:border-[#8A6518] transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block font-display text-xs uppercase tracking-widest text-stone-600 font-medium mb-2">
                      Telephone
                    </label>
                    <input
                      type="tel"
                      required
                      value={registerForm.phone}
                      onChange={(e) => setRegisterForm({ ...registerForm, phone: e.target.value })}
                      placeholder="+855"
                      className="w-full min-h-[44px] bg-transparent border-b border-stone-300 py-2 font-display text-sm text-stone-900 focus:outline-none focus:border-[#8A6518] transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-display text-xs uppercase tracking-widest text-stone-600 font-medium mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={registerForm.email}
                    onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                    placeholder="residence@domain.com"
                    className="w-full min-h-[44px] bg-transparent border-b border-stone-300 py-2 font-display text-sm text-stone-900 focus:outline-none focus:border-[#8A6518] transition-colors"
                  />
                </div>

                {registerError && (
                  <div className="p-3 bg-red-50 border border-red-300 text-xs text-red-700 rounded-none">
                    {registerError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isRegistering}
                  className="min-h-[44px] px-10 py-3.5 bg-greyon-primary text-white font-display text-xs font-semibold tracking-widest uppercase hover:bg-greyon-primary-hover transition-colors rounded-none cursor-pointer disabled:opacity-50"
                >
                  {isRegistering ? 'Transmitting...' : 'Submit Inquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* ── 8. Confidential Dossier Modal ───────────────────────── */}
      <AnimatePresence>
        {isBrochureOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[1001] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              className="relative w-full max-w-md bg-[#faf8f6] p-8 sm:p-10 rounded-none border border-stone-300"
            >
              <button
                type="button"
                onClick={() => setIsBrochureOpen(false)}
                className="absolute top-4 right-4 min-h-[44px] min-w-[44px] flex items-center justify-center text-stone-600 hover:text-stone-900 transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>

              <div className="mb-8">
                <FileText size={20} className="text-[#8A6518] mb-3" />
                <h3 className="font-display text-2xl font-normal text-stone-900 mb-2">
                  Official Dossier
                </h3>
                <p className="font-body text-sm text-stone-700 leading-relaxed font-normal">
                  Receive the confidential architectural catalog and layout dossier for {project.name}.
                </p>
              </div>

              {isBrochureSent ? (
                <div className="py-6 border-t border-stone-300/80">
                  <CheckCircle2 size={28} className="text-greyon-primary mb-2" />
                  <p className="font-display text-sm font-semibold text-stone-900">
                    Dossier Dispatched
                  </p>
                  <p className="font-body text-sm text-stone-700 font-normal mt-1">
                    Check your inbox shortly.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleBrochureDownload} className="space-y-6">
                  {brochureError && (
                    <div className="p-3 bg-red-50 border border-red-300 text-xs text-red-700 rounded-none">
                      {brochureError}
                    </div>
                  )}

                  <div>
                    <label className="block font-display text-xs uppercase tracking-widest text-stone-600 font-medium mb-2">
                      Delivery Email
                    </label>
                    <input
                      type="email"
                      required
                      value={brochureEmail}
                      onChange={(e) => setBrochureEmail(e.target.value)}
                      placeholder="client@sanctuary.com"
                      className="w-full min-h-[44px] bg-transparent border-b border-stone-300 py-2 font-display text-sm text-stone-900 focus:outline-none focus:border-[#8A6518] transition-colors"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isBrochureSending}
                    className="w-full min-h-[44px] py-3.5 bg-greyon-primary text-white font-display text-xs font-semibold tracking-widest uppercase hover:bg-greyon-primary-hover transition-colors rounded-none flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <Download size={13} />
                    <span>{isBrochureSending ? 'Transmitting...' : 'Request Documentation'}</span>
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  )
}
