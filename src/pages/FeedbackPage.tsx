import { useState, useMemo, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence, type Variants } from 'framer-motion'
import {
  Check,
  ChevronDown,
  ArrowRight,
  Mail,
  ShieldCheck,
  AlertCircle,
  Loader2,
  RefreshCw,
  Star,
} from 'lucide-react'
import {
  ApiError,
  fetchPublicFeedback,
  fetchPublicProjects,
  submitGuestFeedback,
  type PublicFeedbackItem,
} from '@/lib/api'
import { EDITORIAL_CONTAINER } from '@/lib/layout'

const EASE = [0.165, 0.84, 0.44, 1] as const

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: EASE },
  },
}

const EXPERIENCE_CATEGORIES = [
  'Residence Owners',
  'Private Viewings',
  'Asset & Home Care Services',
  'Leasing & Hospitality',
] as const



type ExperienceCategory = (typeof EXPERIENCE_CATEGORIES)[number]

interface RatingOption {
  label: string
  score: number
  emoji: string
}

const RATING_OPTIONS: RatingOption[] = [
  { label: 'Exceptional', score: 5, emoji: '🤩' },
  { label: 'Distinguished', score: 4, emoji: '😊' },
  { label: 'Satisfactory', score: 3, emoji: '🙂' },
  { label: 'Requires Attention', score: 2, emoji: '😕' },
]

const GENERAL_PROPERTY_OPTION = 'General Experience — Schneitec Property'

interface FeedbackReceipt {
  referenceCode: string
  property: string
  category: string
  ratingLabel: string
  guest: string
  isPrivate: boolean
}

function formatMonthYear(iso?: string | null): string {
  if (!iso) return ''
  const parsed = new Date(iso)
  if (Number.isNaN(parsed.getTime())) return iso
  return parsed
    .toLocaleDateString('en-US', { year: 'numeric', month: 'long' })
    .toUpperCase()
}

export default function FeedbackPage() {
  // Public Approved Feedback State
  const [feedbackList, setFeedbackList] = useState<PublicFeedbackItem[]>([])
  const [loadingFeedback, setLoadingFeedback] = useState<boolean>(true)
  const [feedbackError, setFeedbackError] = useState<string | null>(null)
  const [archiveFilter, setArchiveFilter] = useState<string>('All')

  // Dynamic Project Dropdown Options
  const [propertyOptions, setPropertyOptions] = useState<string[]>([
    GENERAL_PROPERTY_OPTION,
  ])

  // Controlled Form State
  const [experienceCategory, setExperienceCategory] =
    useState<ExperienceCategory>('Residence Owners')
  const [selectedProperty, setSelectedProperty] = useState<string>(
    GENERAL_PROPERTY_OPTION
  )
  const [visitPeriod, setVisitPeriod] = useState('')
  const [overallRating, setOverallRating] = useState<{ label: string; score: number; emoji: string }>(
    RATING_OPTIONS[0]
  )
  const [narrative, setNarrative] = useState('')
  const [guestName, setGuestName] = useState('')
  const [guestPosition, setGuestPosition] = useState('')
  const [guestEmail, setGuestEmail] = useState('')
  const [isConfidential, setIsConfidential] = useState(false)

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const [submissionReceipt, setSubmissionReceipt] = useState<FeedbackReceipt | null>(
    null
  )
  

  const loadFeedback = useCallback(async () => {
    setLoadingFeedback(true)
    setFeedbackError(null)
    try {
      const data = await fetchPublicFeedback()
      setFeedbackList(data)
    } catch (err) {
      setFeedbackError(
        err instanceof Error
          ? err.message
          : 'Unable to load published reflections right now.'
      )
    } finally {
      setLoadingFeedback(false)
    }
  }, [])

  useEffect(() => {
    loadFeedback()
  }, [loadFeedback])

  useEffect(() => {
    let mounted = true
    fetchPublicProjects()
      .then((projects) => {
        if (!mounted) return
        const names = projects.map((p) => p.name).filter(Boolean)
        const combined = [...names, GENERAL_PROPERTY_OPTION]
        setPropertyOptions(combined)
        setSelectedProperty(combined[0])
      })
      .catch(() => {
        // Retain general option if projects fail to load
      })
    return () => {
      mounted = false
    }
  }, [])

  const categoryFilters = useMemo(() => {
    const unique = Array.from(
      new Set(
        feedbackList
          .map((item) => item.category?.trim())
          .filter((val): val is string => Boolean(val))
      )
    )
    return ['All', ...unique]
  }, [feedbackList])

  const filteredReflections = useMemo(() => {
    if (archiveFilter === 'All') return feedbackList
    return feedbackList.filter((item) => item.category === archiveFilter)
  }, [feedbackList, archiveFilter])

  const clearFieldError = (field: string) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
  }

  const resetFormFields = () => {
    setExperienceCategory('Residence Owners')
    setSelectedProperty(propertyOptions[0] ?? GENERAL_PROPERTY_OPTION)
    setVisitPeriod('')
    setOverallRating(RATING_OPTIONS[0])
    setNarrative('')
    setGuestName('')
    setGuestPosition('')
    setGuestEmail('')
    setIsConfidential(false)
    setFieldErrors({})
    setSubmitError(null)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (isSubmitting) return

    setIsSubmitting(true)
    setSubmitError(null)
    setFieldErrors({})

    const submittedGuest = guestName.trim()
    const submittedProperty = selectedProperty
    const submittedCategory = experienceCategory
    const submittedRatingLabel = overallRating.label
    const submittedConfidential = isConfidential

    try {
      const response = await submitGuestFeedback({
        hotel_visited: submittedProperty,
        category: submittedCategory,
        name: submittedGuest,
        position: guestPosition.trim() || null,
        email: guestEmail.trim(),
        message: narrative.trim(),
        rating: overallRating.score,
        rating_label: submittedRatingLabel,
        visit_period: visitPeriod.trim() || null,
        is_confidential: submittedConfidential,
      })

      setSubmissionReceipt({
        referenceCode: response.reference_code || 'STP-REF',
        property: submittedProperty,
        category: submittedCategory,
        ratingLabel: submittedRatingLabel,
        guest: submittedGuest,
        isPrivate: submittedConfidential,
      })

      // Reset controlled fields only after successful submission
      resetFormFields()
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
            : 'Unable to submit your reflection right now. Please try again.'
        )
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#faf8f6] text-greyon-ink selection:bg-[#c4a35a]/20">
      {/* ── A. Centered Editorial Header ───────────────────────────── */}
      <section className={`pt-[clamp(88px,8vw,128px)] pb-[clamp(40px,4vw,56px)] ${EDITORIAL_CONTAINER}`}>
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="max-w-3xl mx-auto text-center"
        >
          <div className="flex items-center justify-center gap-3 mb-5">
            <span className="w-8 h-[1px] bg-[#c4a35a]" />
            <span className="text-xs uppercase tracking-[0.3em] font-display text-greyon-gold-deep font-medium">
              Owner &amp; Guest Reflections
            </span>
            <span className="w-8 h-[1px] bg-[#c4a35a]" />
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-light text-greyon-ink tracking-tight leading-[1.15] mb-5">
            Reflections &amp; Feedback
          </h1>

          <p className="font-body text-sm sm:text-base text-greyon-muted font-light leading-relaxed max-w-xl mx-auto">
            Every note is reviewed directly by our Phnom Penh directors to refine the architectural
            care and daily living experience across our residences.
          </p>
        </motion.div>
      </section>

      {/* ── B. 12-Column Split Layout ──────────────────────────────── */}
      <section className={`${EDITORIAL_CONTAINER} pb-[clamp(40px,4.5vw,80px)]`}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* ── Left Column (5 Cols) — Published Reflections ───────── */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#c4a35a] font-medium">
                  PUBLISHED IMPRESSIONS
                </span>
                {!loadingFeedback && !feedbackError && (
                  <span className="text-[11px] font-mono text-stone-400">
                    {filteredReflections.length}{' '}
                    {filteredReflections.length === 1 ? 'NOTE' : 'NOTES'}
                  </span>
                )}
              </div>

              {categoryFilters.length > 1 && (
                <div className="flex flex-wrap items-center gap-2">
                  {categoryFilters.map((filter) => {
                    const isActive = archiveFilter === filter
                    return (
                      <button
                        key={filter}
                        type="button"
                        onClick={() => setArchiveFilter(filter)}
                        className={`text-[11px] uppercase tracking-wider font-display px-3 py-1.5 border transition-colors cursor-pointer rounded-none ${isActive
                            ? 'border-[#c4a35a] bg-[#c4a35a]/10 text-greyon-ink font-medium'
                            : 'border-stone-300/80 bg-white/60 text-stone-500 hover:border-stone-400'
                          }`}
                      >
                        {filter}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            {loadingFeedback ? (
              <div className="border-y border-stone-300/60 py-12 text-center">
                <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-stone-500">
                  <Loader2 className="w-4 h-4 animate-spin text-[#c4a35a]" />
                  <span>Loading reflections...</span>
                </div>
              </div>
            ) : feedbackError ? (
              <div className="border border-red-200 bg-red-50/70 p-6 text-center space-y-3">
                <div className="inline-flex items-center gap-2 text-xs text-red-800">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{feedbackError}</span>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={loadFeedback}
                    className="inline-flex items-center gap-1.5 px-4 py-2 border border-stone-300 bg-white text-[11px] uppercase tracking-widest font-display text-greyon-ink hover:border-[#c4a35a] rounded-none cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Retry</span>
                  </button>
                </div>
              </div>
            ) : filteredReflections.length === 0 ? (
              <div className="border-y border-stone-300/60 py-12 text-center space-y-2">
                <p className="font-display text-base font-light text-greyon-ink">
                  No published reflections yet.
                </p>
                <p className="font-body text-xs text-stone-500 font-light">
                  Share your experience using the form alongside to contribute to our guestbook.
                </p>
              </div>
            ) : (
              <div className="border-y border-stone-300/60 divide-y divide-stone-300/60">
                <AnimatePresence mode="popLayout">
                  {filteredReflections.map((item) => {
                    const periodLabel =
                      item.visit_period?.toUpperCase() || formatMonthYear(item.created_at)

                    return (
                      <motion.article
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -12 }}
                        transition={{ duration: 0.4, ease: EASE }}
                        className="py-6 space-y-3"
                      >
                        {item.rating && item.rating > 0 && (
                          <div className="flex items-center gap-1 text-[#c4a35a]">
                            {Array.from({ length: item.rating }).map((_, idx) => (
                              <Star key={idx} className="w-3 h-3 fill-[#c4a35a]" />
                            ))}
                          </div>
                        )}

                        <p className="font-display font-light italic text-base leading-relaxed text-greyon-ink whitespace-pre-line">
                          &ldquo;{item.message}&rdquo;
                        </p>

                        <div className="flex items-start gap-3 pt-1">
                          {item.avatar_url && (
                            <img
                              src={item.avatar_url}
                              alt={item.name}
                              className="w-9 h-9 object-cover border border-stone-300/80 rounded-none shrink-0"
                            />
                          )}

                          <div className="flex-1 space-y-1">
                            <div className="flex items-center justify-between gap-2 text-xs font-display">
                              <div>
                                <span className="font-medium text-greyon-ink tracking-wider">
                                  {item.name}
                                </span>
                                {item.position && (
                                  <span className="text-stone-500 font-light">
                                    {' '}
                                    · {item.position}
                                  </span>
                                )}
                              </div>
                              {item.rating_label && (
                                <span className="text-[10px] font-mono tracking-widest text-[#c4a35a] uppercase shrink-0">
                                  {item.rating_label}
                                </span>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-x-2 text-[11px] font-mono text-stone-400 uppercase tracking-wider">
                              {item.hotel_visited && <span>{item.hotel_visited}</span>}
                              {item.hotel_visited && periodLabel && <span>•</span>}
                              {periodLabel && <span>{periodLabel}</span>}
                            </div>
                          </div>
                        </div>
                      </motion.article>
                    )
                  })}
                </AnimatePresence>
              </div>
            )}

            {/* Direct Stewardship Contact */}
            <div className="border border-stone-300/60 p-6 bg-[#f5f2ed]/60 space-y-2.5 rounded-none">
              <span className="text-[10px] uppercase tracking-[0.25em] text-[#c4a35a] font-medium block">
                DIRECT DIRECTORATE DESK
              </span>
              <p className="font-body text-xs text-stone-600 font-light leading-relaxed">
                For private ownership matters or direct correspondence with our Phnom Penh
                management team:
              </p>
              <div className="pt-1">
                <a
                  href="mailto:stewardship@schneitecproperty.com?subject=Client%20Stewardship%20Correspondence"
                  className="inline-flex items-center gap-2 text-xs font-mono text-greyon-ink hover:text-[#c4a35a] transition-colors border-b border-stone-400 pb-0.5 hover:border-[#c4a35a]"
                >
                  <Mail className="w-3.5 h-3.5 text-[#c4a35a]" />
                  <span>stewardship@schneitecproperty.com</span>
                </a>
              </div>
            </div>
          </div>

          {/* ── Right Column (7 Cols) — Feedback Submission Form ───── */}
          <div className="lg:col-span-7">
            <div className="border border-stone-300/60 bg-white/60 p-6 sm:p-10 rounded-none">
              <AnimatePresence mode="wait">
                {submissionReceipt ? (
                  <motion.div
                    key="confirmation"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -16 }}
                    transition={{ duration: 0.5, ease: EASE }}
                    className="space-y-7"
                  >
                    <div className="text-center space-y-3 pb-7 border-b border-stone-300/60">
                      <div className="w-12 h-12 mx-auto rounded-none border border-[#c4a35a]/40 bg-[#c4a35a]/10 flex items-center justify-center text-[#c4a35a]">
                        <Check className="w-6 h-6" />
                      </div>
                      <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#c4a35a] font-medium block">
                        REFLECTION SUBMITTED FOR REVIEW
                      </span>
                      <h2 className="font-display text-2xl sm:text-3xl font-light text-greyon-ink">
                        {submissionReceipt.referenceCode}
                      </h2>
                      <p className="font-body text-xs sm:text-sm text-stone-600 font-light max-w-md mx-auto leading-relaxed">
                        Thank you,{' '}
                        <span className="font-normal text-greyon-ink">
                          {submissionReceipt.guest}
                        </span>
                        . Your feedback regarding{' '}
                        <span className="font-normal text-greyon-ink">
                          {submissionReceipt.property}
                        </span>{' '}
                        has been received and queued for review by our stewardship team.
                      </p>
                    </div>

                    <div className="p-5 bg-[#f5f2ed] border border-stone-300/60 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-body">
                      <div>
                        <span className="text-stone-400 block text-[10px] uppercase tracking-wider">
                          Residence / Service
                        </span>
                        <span className="font-medium text-greyon-ink">
                          {submissionReceipt.property}
                        </span>
                      </div>
                      <div>
                        <span className="text-stone-400 block text-[10px] uppercase tracking-wider">
                          Category
                        </span>
                        <span className="font-medium text-greyon-ink">
                          {submissionReceipt.category}
                        </span>
                      </div>
                      <div>
                        <span className="text-stone-400 block text-[10px] uppercase tracking-wider">
                          Impression
                        </span>
                        <span className="font-medium text-[#c4a35a]">
                          {submissionReceipt.ratingLabel}
                        </span>
                      </div>
                      <div>
                        <span className="text-stone-400 block text-[10px] uppercase tracking-wider">
                          Privacy
                        </span>
                        <span className="font-medium text-greyon-ink">
                          {submissionReceipt.isPrivate
                            ? 'Strictly Confidential'
                            : 'Subject to Editorial Review'}
                        </span>
                      </div>
                    </div>

                    <div className="pt-2 flex flex-col sm:flex-row items-center gap-4">
                      <Link
                        to="/projects"
                        className="w-full sm:w-auto px-8 py-3.5 bg-greyon-primary text-white hover:bg-greyon-primary-hover transition-colors uppercase tracking-[0.2em] text-xs font-display font-medium text-center rounded-none"
                      >
                        Explore Residences
                      </Link>
                      <button
                        type="button"
                        onClick={() => setSubmissionReceipt(null)}
                        className="w-full sm:w-auto px-6 py-3.5 border border-stone-300 text-stone-600 hover:text-greyon-ink hover:border-greyon-ink transition-colors uppercase tracking-[0.2em] text-xs font-display font-medium text-center rounded-none cursor-pointer"
                      >
                        Submit Another Note
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-7">
                    <div className="space-y-1">
                      <span className="text-xs font-mono uppercase tracking-[0.2em] text-[#c4a35a] font-medium block">
                        SHARE YOUR EXPERIENCE
                      </span>
                      <h2 className="font-display text-2xl font-light text-greyon-ink">
                        Submit a Reflection
                      </h2>
                    </div>

                    {submitError && (
                      <div className="p-3.5 border border-red-200 bg-red-50 text-red-800 text-xs flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{submitError}</span>
                      </div>
                    )}

                    {/* Experience Category */}
                    <div className="space-y-2">
                      <label className="block text-[11px] uppercase tracking-wider font-display text-stone-500">
                        Experience Category *
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {EXPERIENCE_CATEGORIES.map((cat) => {
                          const isSelected = experienceCategory === cat
                          return (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => setExperienceCategory(cat)}
                              className={`text-left px-4 py-2.5 text-xs font-display tracking-wider border transition-colors cursor-pointer rounded-none ${isSelected
                                  ? 'border-[#c4a35a] bg-[#c4a35a]/10 text-greyon-ink font-medium'
                                  : 'border-stone-300 bg-white text-stone-600 hover:border-stone-400'
                                }`}
                            >
                              {cat}
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    {/* Residence & Period */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-[11px] uppercase tracking-wider font-display text-stone-500">
                          Residence or Service *
                        </label>
                        <div className="relative">
                          <select
                            value={selectedProperty}
                            onChange={(e) => setSelectedProperty(e.target.value)}
                            className="w-full px-4 py-3 bg-white border border-stone-300 text-xs text-greyon-ink focus:outline-none focus:border-[#c4a35a] rounded-none appearance-none cursor-pointer transition-colors"
                          >
                            {propertyOptions.map((name) => (
                              <option key={name} value={name}>
                                {name}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 pointer-events-none" />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-[11px] uppercase tracking-wider font-display text-stone-500">
                          Visit / Stay Period
                        </label>
                        <input
                          type="text"
                          value={visitPeriod}
                          onChange={(e) => {
                            clearFieldError('visit_period')
                            setVisitPeriod(e.target.value)
                          }}
                          placeholder="e.g. November 2026"
                          className="w-full px-4 py-3 bg-white border border-stone-300 text-xs text-greyon-ink focus:outline-none focus:border-[#c4a35a] rounded-none transition-colors"
                        />
                        {fieldErrors.visit_period?.[0] && (
                          <p className="text-[11px] text-red-600 mt-1">
                            {fieldErrors.visit_period[0]}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Overall Impression */}
                    <div className="space-y-2">
                      <label className="block text-[11px] uppercase tracking-wider font-display text-stone-500">
                        Overall Impression *
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {RATING_OPTIONS.map((option) => {
                          const isSelected = overallRating.label === option.label
                          return (
                            <button
                              key={option.label}
                              type="button"
                              onClick={() => setOverallRating(option)}
                              aria-pressed={isSelected}
                              className={`py-3 px-2 flex flex-col items-center justify-center gap-1.5 text-[11px] uppercase tracking-wider font-display text-center border transition-all cursor-pointer rounded-none ${isSelected
                                  ? 'border-[#c4a35a] bg-[#c4a35a]/10 text-greyon-ink font-medium'
                                  : 'border-stone-300 bg-white text-stone-500 hover:border-stone-400'
                                }`}
                            >
                              <span
                                aria-hidden="true"
                                className={`text-xl leading-none transition-all ${isSelected ? 'scale-110' : 'opacity-65 grayscale hover:opacity-100 hover:grayscale-0'
                                  }`}
                              >
                                {option.emoji}
                              </span>
                              <span>{option.label}</span>
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    {/* Reflection Message */}
                    <div className="space-y-1.5">
                      <label className="block text-[11px] uppercase tracking-wider font-display text-stone-500">
                        Your Reflection *
                      </label>
                      <textarea
                        required
                        rows={4}
                        value={narrative}
                        onChange={(e) => {
                          clearFieldError('message')
                          setNarrative(e.target.value)
                        }}
                        placeholder="Share your observations on our residences, private viewing, or stewardship services..."
                        className="w-full px-4 py-3 bg-white border border-stone-300 text-xs text-greyon-ink focus:outline-none focus:border-[#c4a35a] rounded-none transition-colors resize-none font-light leading-relaxed"
                      />
                      {fieldErrors.message?.[0] && (
                        <p className="text-[11px] text-red-600 mt-1">
                          {fieldErrors.message[0]}
                        </p>
                      )}
                    </div>

                    {/* Guest Identification */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-[11px] uppercase tracking-wider font-display text-stone-500">
                          Your Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={guestName}
                          onChange={(e) => {
                            clearFieldError('name')
                            setGuestName(e.target.value)
                          }}
                          placeholder="e.g. Dara Meas"
                          className="w-full px-4 py-3 bg-white border border-stone-300 text-xs text-greyon-ink focus:outline-none focus:border-[#c4a35a] rounded-none transition-colors"
                        />
                        {fieldErrors.name?.[0] && (
                          <p className="text-[11px] text-red-600 mt-1">
                            {fieldErrors.name[0]}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-[11px] uppercase tracking-wider font-display text-stone-500">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          required
                          value={guestEmail}
                          onChange={(e) => {
                            clearFieldError('email')
                            setGuestEmail(e.target.value)
                          }}
                          placeholder="e.g. dara@domain.com"
                          className="w-full px-4 py-3 bg-white border border-stone-300 text-xs text-greyon-ink focus:outline-none focus:border-[#c4a35a] rounded-none transition-colors"
                        />
                        {fieldErrors.email?.[0] && (
                          <p className="text-[11px] text-red-600 mt-1">
                            {fieldErrors.email[0]}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[11px] uppercase tracking-wider font-display text-stone-500">
                        Role or Company (Optional)
                      </label>
                      <input
                        type="text"
                        value={guestPosition}
                        onChange={(e) => {
                          clearFieldError('position')
                          setGuestPosition(e.target.value)
                        }}
                        placeholder="e.g. Residence Owner, BKK1"
                        className="w-full px-4 py-3 bg-white border border-stone-300 text-xs text-greyon-ink focus:outline-none focus:border-[#c4a35a] rounded-none transition-colors"
                      />
                    </div>

                    {/* Confidentiality Checkbox */}
                    <div>
                      <label className="flex items-start gap-3 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={isConfidential}
                          onChange={(e) => setIsConfidential(e.target.checked)}
                          className="mt-0.5 w-4 h-4 rounded-none accent-[#c4a35a] border-stone-300 cursor-pointer"
                        />
                        <span className="text-xs font-body text-stone-600 font-light leading-relaxed">
                          <span className="font-medium text-greyon-ink">
                            Keep this note confidential
                          </span>{' '}
                          for internal directorate review only.
                        </span>
                      </label>
                    </div>

                    {/* Submit Button */}
                    <div className="pt-2 border-t border-stone-300/60">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full py-4 bg-greyon-primary text-white hover:bg-greyon-primary-hover disabled:opacity-60 transition-colors uppercase tracking-[0.2em] text-xs font-display font-medium rounded-none cursor-pointer flex items-center justify-center gap-2"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Submitting Reflection...</span>
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="w-4 h-4" />
                            <span>Submit Reflection</span>
                            <ArrowRight className="w-4 h-4 ml-1" />
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}