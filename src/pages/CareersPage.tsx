import { useState, useMemo, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence, type Variants } from 'framer-motion'
import {
  X,
  Check,
  ArrowRight,
  MapPin,
  Briefcase,
  Clock,
  Mail,
  AlertCircle,
  Upload,
  FileText,
  Calendar,
  Loader2,
  RefreshCw,
  ExternalLink,
} from 'lucide-react'
import {
  ApiError,
  fetchPublicJobs,
  submitJobApplication,
  type JobOpening,
} from '@/lib/api'

const EASE = [0.165, 0.84, 0.44, 1] as const

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: EASE },
  },
}

const MAX_RESUME_BYTES = 5 * 1024 * 1024 // 5 MB

interface ApplicationFormState {
  full_name: string
  email: string
  phone: string
  location: string
  resume_url: string
  cover_letter: string
}

const INITIAL_FORM_STATE: ApplicationFormState = {
  full_name: '',
  email: '',
  phone: '',
  location: 'Phnom Penh, Cambodia',
  resume_url: '',
  cover_letter: '',
}

interface ApplicationReceipt {
  referenceCode: string
  applicantName: string
  roleTitle: string
  message: string
}

function formatDate(dateStr?: string | null): string | null {
  if (!dateStr) return null
  const parsed = new Date(`${dateStr}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return dateStr
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function isDeadlinePassed(deadline?: string | null): boolean {
  if (!deadline) return false
  const parsed = new Date(`${deadline}T23:59:59`)
  if (Number.isNaN(parsed.getTime())) return false
  return parsed.getTime() < Date.now()
}

export default function CareersPage() {
  const [jobs, setJobs] = useState<JobOpening[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [selectedDepartment, setSelectedDepartment] = useState<string>('All Disciplines')
  const [activeJob, setActiveJob] = useState<JobOpening | null>(null)

  // Application Form State
  const [formData, setFormData] = useState<ApplicationFormState>(INITIAL_FORM_STATE)
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false)
  const [receipt, setReceipt] = useState<ApplicationReceipt | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const loadJobs = useCallback(async () => {
    setLoading(true)
    setLoadError(null)
    try {
      const data = await fetchPublicJobs()
      setJobs(data)
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Unable to load current job openings. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadJobs()
  }, [loadJobs])

  const departmentFilters = useMemo(() => {
    const unique = Array.from(
      new Set(jobs.map((job) => job.department.trim()).filter(Boolean))
    )
    return ['All Disciplines', ...unique]
  }, [jobs])

  const filteredJobs = useMemo(() => {
    if (selectedDepartment === 'All Disciplines') return jobs
    return jobs.filter((job) => job.department === selectedDepartment)
  }, [jobs, selectedDepartment])

  const handleOpenJobModal = (job: JobOpening) => {
    setActiveJob(job)
    setReceipt(null)
    setSubmitError(null)
    setFieldErrors({})
    setFormData(INITIAL_FORM_STATE)
    setResumeFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleCloseJobModal = () => {
    if (isSubmitting) return
    setActiveJob(null)
  }

  const handleResumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null
    setFieldErrors((prev) => {
      if (!prev.resume) return prev
      const next = { ...prev }
      delete next.resume
      return next
    })

    if (!file) {
      setResumeFile(null)
      return
    }

    const allowedExtensions = /\.(pdf|doc|docx)$/i
    if (!allowedExtensions.test(file.name)) {
      setFieldErrors((prev) => ({
        ...prev,
        resume: ['Resume must be a PDF, DOC, or DOCX file.'],
      }))
      setResumeFile(null)
      e.target.value = ''
      return
    }

    if (file.size > MAX_RESUME_BYTES) {
      setFieldErrors((prev) => ({
        ...prev,
        resume: ['Resume file size must not exceed 5 MB.'],
      }))
      setResumeFile(null)
      e.target.value = ''
      return
    }

    setResumeFile(file)
  }

  const clearFieldError = (field: string) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
  }

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!activeJob || isSubmitting) return

    setIsSubmitting(true)
    setSubmitError(null)
    setFieldErrors({})

    const applicantName = formData.full_name.trim()
    const roleTitle = activeJob.title

    try {
      const response = await submitJobApplication({
        job_opening_id: activeJob.id,
        full_name: applicantName,
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        location: formData.location.trim() || undefined,
        resume_url: formData.resume_url.trim() || undefined,
        cover_letter: formData.cover_letter.trim() || undefined,
        resume: resumeFile,
      })

      setReceipt({
        referenceCode: response.reference_code || `STP-HR-${activeJob.id}`,
        applicantName,
        roleTitle,
        message: response.message,
      })

      // Reset form only after successful submission
      setFormData(INITIAL_FORM_STATE)
      setResumeFile(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.errors) {
          setFieldErrors(err.errors)
        }
        setSubmitError(err.message)
      } else {
        setSubmitError(
          err instanceof Error
            ? err.message
            : 'Unable to submit your application right now. Please try again.'
        )
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const activeJobClosed = activeJob ? isDeadlinePassed(activeJob.application_deadline) : false

  return (
    <div className="min-h-screen bg-[#faf8f6] text-greyon-ink selection:bg-[#c4a35a]/20">
      {/* ── A. Editorial Header & Visual Split ─────────────────────── */}
      <section className="pt-32 sm:pt-40 md:pt-44 pb-14 md:pb-20 max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="max-w-3xl mx-auto text-center"
        >
          <div className="flex items-center justify-center gap-3 mb-5">
            <span className="w-8 h-[1px] bg-[#c4a35a]" />
            <span className="text-xs uppercase tracking-[0.3em] font-display text-greyon-gold-deep font-medium">
              Atelier &amp; Residence Careers
            </span>
            <span className="w-8 h-[1px] bg-[#c4a35a]" />
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-light text-greyon-ink tracking-tight leading-[1.15] mb-6">
            Build With Schneitec Property
          </h1>

          <p className="font-body text-sm sm:text-base text-greyon-muted font-light leading-relaxed max-w-2xl mx-auto">
            We bring together architects, private advisors, and asset stewards shaping enduring
            residential architecture in Phnom Penh.
          </p>
        </motion.div>

        {/* Asymmetric 2-Image Architectural Banner */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-12 gap-6 mt-14 md:mt-20"
        >
          <div className="md:col-span-7 group relative overflow-hidden bg-stone-200">
            <div className="aspect-[16/10] overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1600&q=85"
                alt="Architectural studio drafting and material detailing"
                className="w-full h-full object-cover rounded-none transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <div className="p-5 sm:p-6 bg-[#faf8f6] border border-t-0 border-stone-300/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-[10px] uppercase tracking-[0.25em] text-[#c4a35a] font-medium block">
                  DESIGN STUDIO · PHNOM PENH
                </span>
                <span className="text-xs font-display text-greyon-ink tracking-wider font-light">
                  Architectural Detailing &amp; Material Craftsmanship
                </span>
              </div>
              <span className="text-[11px] font-mono text-stone-400">DIVISION 01</span>
            </div>
          </div>

          <div className="md:col-span-5 group relative overflow-hidden bg-stone-200">
            <div className="aspect-[16/10] md:aspect-auto md:h-[calc(100%-81px)] overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=85"
                alt="Contemporary residential courtyard and private residence"
                className="w-full h-full object-cover rounded-none transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <div className="p-5 sm:p-6 bg-[#faf8f6] border border-t-0 border-stone-300/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-[10px] uppercase tracking-[0.25em] text-[#c4a35a] font-medium block">
                  RESIDENTIAL ESTATES
                </span>
                <span className="text-xs font-display text-greyon-ink tracking-wider font-light">
                  Private Advisory &amp; Long-Term Asset Care
                </span>
              </div>
              <span className="text-[11px] font-mono text-stone-400">DIVISION 02</span>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── B. Open Positions Filter & Live Ledger ─────────────────── */}
      <section className="py-12 md:py-20 max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div>
            <span className="text-xs uppercase tracking-[0.3em] font-display text-[#c4a35a] font-medium block mb-2">
              CURRENT APPOINTMENTS
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-light text-greyon-ink">
              Open Positions
            </h2>
          </div>

          {departmentFilters.length > 1 && (
            <div className="flex items-center space-x-2 sm:space-x-5 overflow-x-auto scrollbar-none pb-2 border-b border-stone-200 lg:border-none">
              {departmentFilters.map((dept) => {
                const isActive = selectedDepartment === dept
                return (
                  <button
                    key={dept}
                    type="button"
                    onClick={() => setSelectedDepartment(dept)}
                    className="relative pb-2.5 pt-1 text-xs uppercase tracking-wider font-display whitespace-nowrap transition-colors cursor-pointer focus:outline-none"
                  >
                    <span
                      className={
                        isActive
                          ? 'text-greyon-ink font-medium'
                          : 'text-stone-400 hover:text-greyon-ink'
                      }
                    >
                      {dept}
                    </span>
                    {isActive && (
                      <motion.div
                        layoutId="careersFilter"
                        className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#c4a35a]"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="border-y border-stone-300/60 py-16 text-center">
            <div className="inline-flex items-center gap-2.5 text-xs font-mono uppercase tracking-widest text-stone-500">
              <Loader2 className="w-4 h-4 animate-spin text-[#c4a35a]" />
              <span>Loading current openings...</span>
            </div>
          </div>
        ) : loadError ? (
          /* Error State */
          <div className="border border-red-200 bg-red-50/70 p-8 text-center space-y-4">
            <div className="inline-flex items-center gap-2 text-xs text-red-800">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{loadError}</span>
            </div>
            <div>
              <button
                type="button"
                onClick={loadJobs}
                className="inline-flex items-center gap-2 px-6 py-2.5 border border-stone-300 bg-white text-xs uppercase tracking-[0.2em] font-display text-greyon-ink hover:border-[#c4a35a] rounded-none cursor-pointer transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Try Again</span>
              </button>
            </div>
          </div>
        ) : filteredJobs.length === 0 ? (
          /* Empty State */
          <div className="border-y border-stone-300/60 py-16 text-center space-y-3">
            <p className="font-display text-lg font-light text-greyon-ink">
              No open positions are currently published
              {selectedDepartment !== 'All Disciplines' ? ` in ${selectedDepartment}` : ''}.
            </p>
            <p className="font-body text-xs sm:text-sm text-stone-500 font-light max-w-md mx-auto">
              We welcome spontaneous introductions from experienced architects, advisors, and
              property stewards in Cambodia.
            </p>
          </div>
        ) : (
          /* Live Job Openings List */
          <div className="border-y border-stone-300/60 divide-y divide-stone-300/60">
            <AnimatePresence mode="popLayout">
              {filteredJobs.map((job, idx) => {
                const deadlineLabel = formatDate(job.application_deadline)
                const closed = isDeadlinePassed(job.application_deadline)

                return (
                  <motion.div
                    key={job.id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.4, ease: EASE }}
                    className="group py-7 sm:py-9 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-[#f6f2ec]/60 transition-colors px-2 sm:px-4 cursor-pointer"
                    onClick={() => handleOpenJobModal(job)}
                  >
                    <div className="space-y-2 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-[11px] font-mono text-stone-400 uppercase tracking-widest">
                          ROLE {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="w-1 h-1 bg-[#c4a35a]" />
                        <span className="text-[11px] uppercase tracking-[0.2em] font-display text-[#c4a35a] font-medium">
                          {job.department}
                        </span>
                        {closed && (
                          <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 bg-stone-200/80 text-stone-600">
                            Closed
                          </span>
                        )}
                      </div>

                      <h3 className="font-display text-xl sm:text-2xl font-light text-greyon-ink group-hover:text-greyon-gold-deep transition-colors">
                        {job.title}
                      </h3>

                      <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs font-body text-stone-500 font-light">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-stone-400" />
                          {job.location}
                        </span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1.5">
                          <Briefcase className="w-3.5 h-3.5 text-stone-400" />
                          {job.type}
                        </span>
                        {job.experience_level && (
                          <>
                            <span>•</span>
                            <span className="inline-flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-stone-400" />
                              {job.experience_level}
                            </span>
                          </>
                        )}
                        {deadlineLabel && (
                          <>
                            <span>•</span>
                            <span className="inline-flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-stone-400" />
                              Closes {deadlineLabel}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0 pt-2 md:pt-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleOpenJobModal(job)
                        }}
                        className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-display font-medium text-greyon-ink group-hover:text-greyon-gold-deep transition-colors border-b border-stone-300 pb-1 group-hover:border-[#c4a35a] cursor-pointer"
                      >
                        <span>{closed ? 'View Details' : 'View Role & Apply'}</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </button>
                    </div>
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </div>
        )}
      </section>

      {/* ── C. Role Detail & Application Modal ─────────────────────── */}
      <AnimatePresence>
        {activeJob && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 lg:p-8">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleCloseJobModal}
              className="absolute inset-0 bg-greyon-dark/70 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="relative w-full max-w-3xl max-h-[90vh] bg-[#faf8f6] text-greyon-ink border border-stone-300/80 rounded-none overflow-y-auto shadow-none z-10"
            >
              {/* Sticky Top Bar */}
              <div className="sticky top-0 bg-[#faf8f6]/95 backdrop-blur-md border-b border-stone-200/80 px-6 sm:px-8 py-5 flex items-center justify-between z-20">
                <div className="flex items-center gap-3">
                  <span className="text-[11px] font-mono text-stone-400 uppercase tracking-widest">
                    #{activeJob.id}
                  </span>
                  <span className="w-1 h-1 bg-[#c4a35a]" />
                  <span className="text-xs uppercase tracking-[0.2em] font-display text-[#c4a35a] font-medium">
                    {activeJob.department}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleCloseJobModal}
                  disabled={isSubmitting}
                  className="p-1.5 text-stone-400 hover:text-greyon-ink transition-colors cursor-pointer focus:outline-none disabled:opacity-40"
                  aria-label="Close role details"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 sm:p-8 md:p-10 space-y-7">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-light text-greyon-ink mb-2.5">
                    {activeJob.title}
                  </h2>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-body text-stone-500 font-light">
                    <span>{activeJob.location}</span>
                    <span>•</span>
                    <span>{activeJob.type}</span>
                    {activeJob.experience_level && (
                      <>
                        <span>•</span>
                        <span>{activeJob.experience_level}</span>
                      </>
                    )}
                    {activeJob.salary_range && (
                      <>
                        <span>•</span>
                        <span>{activeJob.salary_range}</span>
                      </>
                    )}
                    {activeJob.application_deadline && (
                      <>
                        <span>•</span>
                        <span>Deadline: {formatDate(activeJob.application_deadline)}</span>
                      </>
                    )}
                  </div>
                </div>

                {activeJob.summary && (
                  <div className="border-t border-stone-200/80 pt-5">
                    <h4 className="text-xs uppercase tracking-[0.2em] font-display text-[#c4a35a] font-medium mb-2.5">
                      ROLE OVERVIEW
                    </h4>
                    <p className="font-body text-sm text-greyon-muted font-light leading-relaxed whitespace-pre-line">
                      {activeJob.summary}
                    </p>
                  </div>
                )}

                {activeJob.responsibilities.length > 0 && (
                  <div className="border-t border-stone-200/80 pt-5">
                    <h4 className="text-xs uppercase tracking-[0.2em] font-display text-[#c4a35a] font-medium mb-2.5">
                      KEY RESPONSIBILITIES
                    </h4>
                    <ul className="space-y-2">
                      {activeJob.responsibilities.map((resp, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-xs sm:text-sm text-greyon-ink/90 font-light leading-relaxed"
                        >
                          <span className="text-[#c4a35a] font-bold select-none">—</span>
                          <span>{resp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {activeJob.requirements.length > 0 && (
                  <div className="border-t border-stone-200/80 pt-5">
                    <h4 className="text-xs uppercase tracking-[0.2em] font-display text-[#c4a35a] font-medium mb-2.5">
                      QUALIFICATIONS
                    </h4>
                    <ul className="space-y-2">
                      {activeJob.requirements.map((req, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-xs sm:text-sm text-greyon-ink/90 font-light leading-relaxed"
                        >
                          <Check className="w-3.5 h-3.5 text-[#c4a35a] mt-0.5 shrink-0" />
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {activeJob.benefits.length > 0 && (
                  <div className="border-t border-stone-200/80 pt-5">
                    <h4 className="text-xs uppercase tracking-[0.2em] font-display text-[#c4a35a] font-medium mb-2.5">
                      PRIVILEGES &amp; BENEFITS
                    </h4>
                    <ul className="space-y-2">
                      {activeJob.benefits.map((benefit, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-xs sm:text-sm text-stone-600 font-light leading-relaxed"
                        >
                          <span className="w-1.5 h-1.5 bg-[#c4a35a] mt-2 shrink-0" />
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Application Form Section */}
                <div className="border-t border-stone-300/80 pt-7">
                  {activeJobClosed ? (
                    <div className="p-6 bg-[#f5f2ed] border border-stone-300/80 text-center space-y-2">
                      <span className="text-[11px] font-mono uppercase tracking-widest text-stone-500">
                        APPLICATIONS CLOSED
                      </span>
                      <p className="text-xs sm:text-sm font-body text-stone-600 font-light">
                        The application deadline ({formatDate(activeJob.application_deadline)}) for
                        this appointment has passed.
                      </p>
                    </div>
                  ) : receipt ? (
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-8 bg-[#f5f2ed] border border-stone-300/80 text-center space-y-4"
                    >
                      <div className="w-12 h-12 mx-auto rounded-none border border-[#c4a35a]/40 bg-[#c4a35a]/10 flex items-center justify-center text-[#c4a35a]">
                        <Check className="w-6 h-6" />
                      </div>
                      <span className="text-[11px] font-mono tracking-widest text-stone-500 block uppercase">
                        APPLICATION RECEIVED
                      </span>
                      <h3 className="font-display text-2xl font-light text-greyon-ink">
                        {receipt.referenceCode}
                      </h3>
                      <p className="text-xs sm:text-sm font-body text-stone-600 font-light max-w-md mx-auto leading-relaxed">
                        Thank you,{' '}
                        <span className="font-normal text-greyon-ink">
                          {receipt.applicantName}
                        </span>
                        . Your application for{' '}
                        <span className="font-normal text-greyon-ink">{receipt.roleTitle}</span> has
                        been recorded by our Talent Desk in Phnom Penh.
                      </p>
                      <div className="pt-3">
                        <button
                          type="button"
                          onClick={handleCloseJobModal}
                          className="px-8 py-3 text-xs uppercase tracking-[0.2em] font-display font-medium bg-greyon-primary text-white hover:bg-greyon-primary-hover transition-colors rounded-none cursor-pointer"
                        >
                          Return to Open Positions
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="space-y-5">
                      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                        <div>
                          <span className="text-xs uppercase tracking-[0.2em] font-display text-[#c4a35a] font-medium block">
                            CANDIDACY SUBMISSION
                          </span>
                          <h3 className="font-display text-xl font-light text-greyon-ink">
                            Apply for {activeJob.title}
                          </h3>
                        </div>

                        {activeJob.apply_link && (
                          <a
                            href={activeJob.apply_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-stone-500 hover:text-greyon-ink border-b border-stone-300 pb-0.5 self-start sm:self-auto"
                          >
                            <span>External Portal</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>

                      {submitError && (
                        <div className="p-3.5 border border-red-200 bg-red-50 text-red-800 text-xs flex items-center gap-2">
                          <AlertCircle className="w-4 h-4 shrink-0" />
                          <span>{submitError}</span>
                        </div>
                      )}

                      <form onSubmit={handleFormSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[11px] uppercase tracking-wider font-display text-stone-500 mb-1.5">
                              Full Name *
                            </label>
                            <input
                              type="text"
                              required
                              value={formData.full_name}
                              onChange={(e) => {
                                clearFieldError('full_name')
                                setFormData({ ...formData, full_name: e.target.value })
                              }}
                              placeholder="e.g. Sokha Chan"
                              className="w-full px-4 py-2.5 bg-white border border-stone-300 text-xs text-greyon-ink focus:outline-none focus:border-[#c4a35a] rounded-none transition-colors"
                            />
                            {fieldErrors.full_name?.[0] && (
                              <p className="text-[11px] text-red-600 mt-1">
                                {fieldErrors.full_name[0]}
                              </p>
                            )}
                          </div>

                          <div>
                            <label className="block text-[11px] uppercase tracking-wider font-display text-stone-500 mb-1.5">
                              Email Address *
                            </label>
                            <input
                              type="email"
                              required
                              value={formData.email}
                              onChange={(e) => {
                                clearFieldError('email')
                                setFormData({ ...formData, email: e.target.value })
                              }}
                              placeholder="e.g. sokha@domain.com"
                              className="w-full px-4 py-2.5 bg-white border border-stone-300 text-xs text-greyon-ink focus:outline-none focus:border-[#c4a35a] rounded-none transition-colors"
                            />
                            {fieldErrors.email?.[0] && (
                              <p className="text-[11px] text-red-600 mt-1">
                                {fieldErrors.email[0]}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[11px] uppercase tracking-wider font-display text-stone-500 mb-1.5">
                              Phone / Telegram *
                            </label>
                            <input
                              type="tel"
                              required
                              value={formData.phone}
                              onChange={(e) => {
                                clearFieldError('phone')
                                setFormData({ ...formData, phone: e.target.value })
                              }}
                              placeholder="+855 12 345 678"
                              className="w-full px-4 py-2.5 bg-white border border-stone-300 text-xs text-greyon-ink focus:outline-none focus:border-[#c4a35a] rounded-none transition-colors"
                            />
                            {fieldErrors.phone?.[0] && (
                              <p className="text-[11px] text-red-600 mt-1">
                                {fieldErrors.phone[0]}
                              </p>
                            )}
                          </div>

                          <div>
                            <label className="block text-[11px] uppercase tracking-wider font-display text-stone-500 mb-1.5">
                              Current City
                            </label>
                            <input
                              type="text"
                              value={formData.location}
                              onChange={(e) => {
                                clearFieldError('location')
                                setFormData({ ...formData, location: e.target.value })
                              }}
                              placeholder="Phnom Penh, Cambodia"
                              className="w-full px-4 py-2.5 bg-white border border-stone-300 text-xs text-greyon-ink focus:outline-none focus:border-[#c4a35a] rounded-none transition-colors"
                            />
                            {fieldErrors.location?.[0] && (
                              <p className="text-[11px] text-red-600 mt-1">
                                {fieldErrors.location[0]}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Resume File Upload & Portfolio Link */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[11px] uppercase tracking-wider font-display text-stone-500 mb-1.5">
                              Resume / CV File (PDF, DOC, DOCX · Max 5 MB)
                            </label>
                            <div className="flex items-center gap-2">
                              <label className="flex-1 flex items-center justify-between px-4 py-2.5 bg-white border border-stone-300 hover:border-[#c4a35a] text-xs text-stone-600 cursor-pointer transition-colors">
                                <span className="inline-flex items-center gap-2 truncate">
                                  {resumeFile ? (
                                    <FileText className="w-3.5 h-3.5 text-[#c4a35a] shrink-0" />
                                  ) : (
                                    <Upload className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                                  )}
                                  <span className="truncate">
                                    {resumeFile ? resumeFile.name : 'Choose CV file...'}
                                  </span>
                                </span>
                                <input
                                  ref={fileInputRef}
                                  type="file"
                                  accept=".pdf,.doc,.docx"
                                  onChange={handleResumeChange}
                                  className="hidden"
                                />
                              </label>
                              {resumeFile && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setResumeFile(null)
                                    if (fileInputRef.current) fileInputRef.current.value = ''
                                  }}
                                  className="px-2.5 py-2.5 border border-stone-300 bg-white text-stone-500 hover:text-red-600 cursor-pointer"
                                  aria-label="Remove selected file"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                            {fieldErrors.resume?.[0] && (
                              <p className="text-[11px] text-red-600 mt-1">
                                {fieldErrors.resume[0]}
                              </p>
                            )}
                          </div>

                          <div>
                            <label className="block text-[11px] uppercase tracking-wider font-display text-stone-500 mb-1.5">
                              Portfolio or LinkedIn URL
                            </label>
                            <input
                              type="url"
                              value={formData.resume_url}
                              onChange={(e) => {
                                clearFieldError('resume_url')
                                setFormData({ ...formData, resume_url: e.target.value })
                              }}
                              placeholder="https://..."
                              className="w-full px-4 py-2.5 bg-white border border-stone-300 text-xs text-greyon-ink focus:outline-none focus:border-[#c4a35a] rounded-none transition-colors"
                            />
                            {fieldErrors.resume_url?.[0] && (
                              <p className="text-[11px] text-red-600 mt-1">
                                {fieldErrors.resume_url[0]}
                              </p>
                            )}
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] uppercase tracking-wider font-display text-stone-500 mb-1.5">
                            Cover Letter / Introduction
                          </label>
                          <textarea
                            rows={3}
                            value={formData.cover_letter}
                            onChange={(e) => {
                              clearFieldError('cover_letter')
                              setFormData({ ...formData, cover_letter: e.target.value })
                            }}
                            placeholder="Share a brief overview of your background and interest in Schneitec Property..."
                            className="w-full px-4 py-2.5 bg-white border border-stone-300 text-xs text-greyon-ink focus:outline-none focus:border-[#c4a35a] rounded-none transition-colors resize-none"
                          />
                          {fieldErrors.cover_letter?.[0] && (
                            <p className="text-[11px] text-red-600 mt-1">
                              {fieldErrors.cover_letter[0]}
                            </p>
                          )}
                        </div>

                        <div className="pt-2">
                          <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full py-3.5 bg-greyon-primary text-white hover:bg-greyon-primary-hover disabled:opacity-60 text-xs uppercase tracking-[0.2em] font-display font-medium rounded-none transition-colors cursor-pointer flex items-center justify-center gap-2"
                          >
                            {isSubmitting ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                <span>Submitting Application...</span>
                              </>
                            ) : (
                              <>
                                <span>Submit Application</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </>
                            )}
                          </button>
                        </div>
                      </form>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── D. Spontaneous Inquiry Footer Strip ────────────────────── */}
      <section className="border-t border-stone-300/60 bg-[#f5f2ed]/60 py-14 md:py-16 text-center">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
          <div className="max-w-xl mx-auto space-y-3">
            <span className="text-xs uppercase tracking-[0.3em] font-display text-[#c4a35a] font-medium block">
              GENERAL TALENT INQUIRIES
            </span>
            <h3 className="font-display text-2xl sm:text-3xl font-light text-greyon-ink">
              Spontaneous Applications
            </h3>
            <p className="text-xs sm:text-sm font-body text-stone-500 font-light leading-relaxed">
              For architectural fellowships or specialist roles not listed above, forward your
              portfolio directly to our Phnom Penh talent desk.
            </p>
            <div className="pt-2">
              <a
                href="mailto:careers@schneitecproperty.com?subject=Speculative%20Application%20—%20Schneitec%20Property"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-display font-medium text-greyon-ink hover:text-greyon-gold-deep transition-colors border-b border-stone-400 pb-1 hover:border-[#c4a35a]"
              >
                <Mail className="w-3.5 h-3.5 text-[#c4a35a]" />
                <span>careers@schneitecproperty.com</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}