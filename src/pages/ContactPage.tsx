import { useState, type ChangeEvent, type FormEvent } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  MapPin,
  Phone,
  Mail,
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Check,
  Copy,
  UploadCloud,
  RefreshCw,
  Building2,
  MessageSquare,
  Globe,
  HelpCircle,
  ChevronDown,
} from 'lucide-react'
import { EDITORIAL_CONTAINER, EDITORIAL_SECTION } from '@/lib/layout'

const TABS = ['GENERAL', 'LAND PROPOSAL', 'PRODUCT PROPOSAL', 'CAREERS'] as const
type TabType = (typeof TABS)[number]

const TAB_LABELS: Record<TabType, string> = {
  GENERAL: 'General',
  'LAND PROPOSAL': 'Land Proposal',
  'PRODUCT PROPOSAL': 'Product',
  CAREERS: 'Careers',
}

const PREVIEW_CONVERSATIONS: Record<
  TabType,
  { sender: string; time: string; inbound: string; reply: string; replyTime: string }
> = {
  GENERAL: {
    sender: 'Private Client · Phnom Penh',
    time: '10:42',
    inbound:
      'Hi! We are interested in scheduling a private gallery viewing for your upcoming riverfront residences.',
    reply:
      'Thank you for reaching out. I have reserved a private viewing slot and emailed you the full residence brochure.',
    replyTime: '10:45',
  },
  'LAND PROPOSAL': {
    sender: 'Development Partner',
    time: '11:15',
    inbound:
      'We have a prime 4,200 sq.m. Hard Title parcel in Chroy Changvar suitable for residential development.',
    reply:
      'Received with thanks. Our land acquisition team is reviewing the cadastral details and will follow up within 48 hours.',
    replyTime: '11:20',
  },
  'PRODUCT PROPOSAL': {
    sender: 'Architectural Supplier',
    time: '14:08',
    inbound:
      'We supply acoustic glazing and architectural stone masonry and would like to submit our product portfolio.',
    reply:
      'Appreciated! Our procurement specialists have logged your catalog and will contact you for upcoming project tenders.',
    replyTime: '14:14',
  },
  CAREERS: {
    sender: 'Senior Architect Candidate',
    time: '09:30',
    inbound:
      'Hello team, I submitted my portfolio for the Architectural Project Lead position in Phnom Penh.',
    reply:
      'Thanks for applying! Our Talent Desk has received your dossier and will share interview availability shortly.',
    replyTime: '09:38',
  },
}

const QUICK_FAQS = [
  {
    q: 'How do I schedule a private showroom or site viewing?',
    a: 'Select "General" in the form above with your preferred date and residence of interest. Our Phnom Penh advisory team will confirm a private appointment within one business day.',
  },
  {
    q: 'What documents are helpful when submitting a land proposal?',
    a: 'Include the district/location, approximate land area (sq.m. or hectares), asking price, and cadastral or Hard Title reference so our development desk can evaluate feasibility quickly.',
  },
  {
    q: 'How can agents or affiliates partner with Schneitec Property?',
    a: 'Use the Agent & Affiliate quick action card above to pre-fill a partnership inquiry. Our brokerage desk will share commission structures and onboarding requirements.',
  },
]

const CONTACT_EMAIL = 'info@schneitecproperty.com'

/* ─── Modern GREYON Gradient Surfaces ────────────────────── */
const GREYON_HERO_GRADIENT =
  'bg-[radial-gradient(ellipse_at_top_right,#9c6b42_0%,transparent_60%),radial-gradient(ellipse_at_bottom_left,#4a2f1a_0%,transparent_45%),linear-gradient(135deg,#0c0805_0%,#2a1b11_50%,#170f0a_100%)]'

const GREYON_BANNER_GRADIENT =
  'bg-[radial-gradient(ellipse_at_top_right,#9c6b42_0%,transparent_55%),linear-gradient(135deg,#0c0805_0%,#2a1b11_48%,#170f0a_100%)]'
export default function ContactPage() {
  const [activeTab, setActiveTab] = useState<TabType>('GENERAL')
  const [step, setStep] = useState<1 | 2>(1)
  const [copiedEmail, setCopiedEmail] = useState(false)
  const [showFaq, setShowFaq] = useState(false)
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0)

  // Shared Step 1 contact details
  const [contactDetails, setContactDetails] = useState({
    company: '',
    name: '',
    email: '',
    phone: '',
  })

  // Step 2 details per inquiry category
  const [generalDetails, setGeneralDetails] = useState({
    subject: '',
    message: '',
  })

  const [landDetails, setLandDetails] = useState({
    location: '',
    landSize: '',
    price: '',
    cadastral: '',
  })

  const [productDetails, setProductDetails] = useState({
    mainProduct: '',
    telegramOrLine: '',
    message: '',
  })

  const [careerDetails, setCareerDetails] = useState({
    position: '',
    resumeLink: '',
    fileName: '',
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submittedTab, setSubmittedTab] = useState<TabType | null>(null)

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL)
      setCopiedEmail(true)
      setTimeout(() => setCopiedEmail(false), 2000)
    } catch {
      window.location.href = `mailto:${CONTACT_EMAIL}`
    }
  }

  const scrollToForm = (presetTab?: TabType, presetSubject?: string) => {
    if (presetTab) {
      setActiveTab(presetTab)
      setSubmittedTab(null)
    }
    if (presetSubject) {
      setGeneralDetails((prev) => ({ ...prev, subject: presetSubject }))
    }
    const el = document.getElementById('contact-form-section')
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const handleStepOneNext = (e: FormEvent) => {
    e.preventDefault()
    setStep(2)
  }

  const handleFinalSubmit = (e: FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setTimeout(() => {
      setIsSubmitting(false)
      setSubmittedTab(activeTab)
    }, 600)
  }

  const resetSubmission = () => {
    setSubmittedTab(null)
    setStep(1)
  }

  const handleResumeFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setCareerDetails((prev) => ({
        ...prev,
        fileName: e.target.files![0].name,
      }))
    }
  }

  const activePreview = PREVIEW_CONVERSATIONS[activeTab]

  const fieldInputClass =
    'w-full bg-white border border-greyon-stone/80 rounded-lg px-4 py-3 text-sm text-greyon-ink placeholder:text-greyon-muted/70 focus:outline-none focus:border-greyon-primary focus:ring-2 focus:ring-greyon-primary/15 transition-all'

  const labelClass = 'block text-xs font-medium text-greyon-ink mb-1.5'

  return (
    <main className="min-h-screen bg-greyon-cream text-greyon-ink">
      {/* ── 1. MODERN GREYON GRADIENT HERO ───────────────────────────── */}
      <section
        className={`relative overflow-hidden ${GREYON_HERO_GRADIENT} text-greyon-sand pt-[clamp(104px,9vw,144px)] pb-[clamp(56px,6vw,96px)]`}
      >
        {/* Subtle atmospheric radial glows & architectural grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-[480px] h-[480px] rounded-full bg-[#c4a35a]/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-24 w-[420px] h-[420px] rounded-full bg-emerald-400/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'radial-gradient(rgba(250,248,246,0.9) 1px, transparent 1px)',
            backgroundSize: '26px 26px',
          }}
        />

        <div className={`relative ${EDITORIAL_CONTAINER}`}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Hero Left: Intro Copy & CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-6 space-y-6"
            >
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold tracking-[0.2em] uppercase text-[#c4a35a]">
                Contact Us
              </span>

              <div className="space-y-2">
                <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-light tracking-tight text-white leading-[1.1]">
                  Contact us
                </h1>
                <p className="text-lg sm:text-xl font-light text-[#c4a35a]">
                  We are here to help our clients &amp; partners.
                </p>
              </div>

              <p className="text-sm sm:text-base text-greyon-sand/80 font-light leading-relaxed max-w-lg">
                We appreciate your interest in Schneitec Property. Reach our Phnom Penh advisory
                team by filling in the form below, submitting a land or product proposal, or
                connecting through our direct channels.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={() => scrollToForm()}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#c4a35a] text-greyon-dark hover:bg-greyon-sand font-medium text-xs sm:text-sm tracking-wide transition-colors cursor-pointer"
                >
                  <span>Send us a message</span>
                  <ArrowRight size={15} />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowFaq(true)
                    document
                      .getElementById('contact-faq-banner')
                      ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-medium text-xs sm:text-sm tracking-wide transition-colors cursor-pointer"
                >
                  <span>Visit quick answers</span>
                </button>
              </div>
            </motion.div>

            {/* Hero Right: Frosted Advisory Preview Card */}
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="lg:col-span-6"
            >
              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-3.5 sm:p-5 space-y-3.5 shadow-2xl shadow-black/25">
                {/* Inner Conversation Card */}
                <div className="group relative w-full h-56 sm:h-64 md:h-72 overflow-hidden rounded-xl bg-[#1a110d] border border-white/10">
                  <img
                    src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSLd2iPV4MsgxHivWWPDjMWhNPyK7BWPxFv98bvu-hWLqElsPePJwSdzXY&s=10"
                    alt="Schneitec Property — Phnom Penh Advisory & Architectural Residences"
                    className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                {/* Bottom 2 Mini Info Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-xl bg-[#faf8f6] text-greyon-ink p-3.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-greyon-primary/10 text-greyon-primary flex items-center justify-center shrink-0">
                        <Mail size={15} />
                      </div>
                      <div className="min-w-0">
                        <span className="block text-[9px] font-mono uppercase tracking-widest text-greyon-muted">
                          Email
                        </span>
                        <span className="block text-xs font-medium text-greyon-ink truncate">
                          {CONTACT_EMAIL}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="Copy email address"
                      className="p-1.5 rounded-md text-greyon-muted hover:text-greyon-primary hover:bg-greyon-sand/50 transition-colors cursor-pointer shrink-0"
                    >
                      {copiedEmail ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                  </div>

                  <div className="rounded-xl bg-[#faf8f6] text-greyon-ink p-3.5 flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-[#c4a35a]/15 text-[#9a7b34] flex items-center justify-center shrink-0">
                      <MapPin size={15} />
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[9px] font-mono uppercase tracking-widest text-greyon-muted">
                        Our Offices
                      </span>
                      <span className="block text-xs font-medium text-greyon-ink truncate">
                        Phnom Penh, Cambodia
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── 2. CONVERSATION FORM + 2x2 ADDITIONAL OPTIONS ────────────── */}
      <section
        id="contact-form-section"
        className={`${EDITORIAL_CONTAINER} ${EDITORIAL_SECTION} scroll-mt-24`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Left Column: 2-Step Conversation Form Card */}
          <div className="lg:col-span-6 bg-white border border-greyon-stone/70 rounded-2xl p-6 sm:p-8 md:p-10 shadow-sm shadow-stone-900/[0.03]">
            <AnimatePresence mode="wait">
              {submittedTab ? (
                <motion.div
                  key="contact-success"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.3 }}
                  className="py-8 flex flex-col items-start gap-4"
                >
                  <div className="w-12 h-12 rounded-xl bg-greyon-primary/10 text-greyon-primary flex items-center justify-center">
                    <CheckCircle2 size={26} />
                  </div>
                  <span className="text-[11px] font-mono uppercase tracking-widest text-[#c4a35a]">
                    INQUIRY RECEIVED · {TAB_LABELS[submittedTab]}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-light text-greyon-ink">
                    Thank you, {contactDetails.name || 'valued guest'}.
                  </h2>
                  <p className="text-sm text-greyon-muted font-light leading-relaxed">
                    {submittedTab === 'GENERAL' &&
                      'We have received your message regarding our residences and services. Our Phnom Penh advisory team will respond to your email shortly.'}
                    {submittedTab === 'LAND PROPOSAL' &&
                      'Thank you for sharing your land opportunity. Our development advisory team will review the site parameters and contact you directly.'}
                    {submittedTab === 'PRODUCT PROPOSAL' &&
                      'We appreciate your supplier submission. Our procurement specialists will reach out if there is alignment with our upcoming projects.'}
                    {submittedTab === 'CAREERS' &&
                      'Your profile has been received by our Talent Desk in Phnom Penh. Our recruitment team will review your background and follow up.'}
                  </p>
                  <button
                    type="button"
                    onClick={resetSubmission}
                    className="mt-2 inline-flex items-center gap-2 bg-greyon-primary text-white hover:bg-greyon-primary-hover px-6 py-2.5 rounded-full text-xs font-medium tracking-wider uppercase transition-colors cursor-pointer"
                  >
                    <RefreshCw size={14} />
                    <span>Submit Another Inquiry</span>
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key={`form-step-${step}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.22 }}
                  className="space-y-6"
                >
                  {/* Form Header */}
                  <div className="space-y-2">
                    <h2 className="text-2xl sm:text-3xl font-semibold text-greyon-ink tracking-tight">
                      Let&apos;s start a conversation
                    </h2>
                    <p className="text-xs sm:text-sm text-greyon-muted font-light leading-relaxed">
                      Fill out the form and someone from our team will get back to you as soon as
                      possible.
                    </p>
                  </div>

                  {/* Step Badge */}
                  <div className="flex items-center justify-between gap-4">
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-greyon-primary/10 text-greyon-primary text-[11px] font-semibold uppercase tracking-wider">
                      {step === 1
                        ? 'Step 1 of 2 · Your Details'
                        : `Step 2 of 2 · ${TAB_LABELS[activeTab]} Details`}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`h-1.5 w-6 rounded-full transition-colors ${step === 1 ? 'bg-greyon-primary' : 'bg-greyon-primary/40'
                          }`}
                      />
                      <span
                        className={`h-1.5 w-6 rounded-full transition-colors ${step === 2 ? 'bg-greyon-primary' : 'bg-greyon-stone/70'
                          }`}
                      />
                    </div>
                  </div>

                  {/* Inquiry Category Pills */}
                  {/* <div className="space-y-1.5">
                    <span className={labelClass}>Inquiry Topic</span>
                    <div className="flex flex-wrap gap-2">
                      {TABS.map((tab) => {
                        const isActive = activeTab === tab
                        return (
                          <button
                            key={tab}
                            type="button"
                            onClick={() => setActiveTab(tab)}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${isActive
                              ? 'bg-greyon-primary text-white border-greyon-primary'
                              : 'bg-greyon-cream text-greyon-muted border-greyon-stone/80 hover:border-greyon-primary/50 hover:text-greyon-ink'
                              }`}
                          >
                            {TAB_LABELS[tab]}
                          </button>
                        )
                      })}
                    </div>
                  </div> */}

                  {/* STEP 1: Contact Details */}
                  {step === 1 && (
                    <form onSubmit={handleStepOneNext} className="space-y-4">
                      <div>
                        <label className={labelClass}>
                          {activeTab === 'PRODUCT PROPOSAL' ? 'Company name *' : 'Company (optional)'}
                        </label>
                        <input
                          type="text"
                          required={activeTab === 'PRODUCT PROPOSAL'}
                          placeholder="Enter your company"
                          value={contactDetails.company}
                          onChange={(e) =>
                            setContactDetails({ ...contactDetails, company: e.target.value })
                          }
                          className={fieldInputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Full name *</label>
                        <input
                          type="text"
                          required
                          placeholder="Enter your name"
                          value={contactDetails.name}
                          onChange={(e) =>
                            setContactDetails({ ...contactDetails, name: e.target.value })
                          }
                          className={fieldInputClass}
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className={labelClass}>Email address *</label>
                          <input
                            type="email"
                            required
                            placeholder="Enter your email address"
                            value={contactDetails.email}
                            onChange={(e) =>
                              setContactDetails({ ...contactDetails, email: e.target.value })
                            }
                            className={fieldInputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>Mobile phone *</label>
                          <input
                            type="tel"
                            required
                            placeholder="+855 12 345 678"
                            value={contactDetails.phone}
                            onChange={(e) =>
                              setContactDetails({ ...contactDetails, phone: e.target.value })
                            }
                            className={fieldInputClass}
                          />
                        </div>
                      </div>

                      <div className="pt-2 flex justify-end">
                        <button
                          type="submit"
                          className="inline-flex items-center gap-2 px-7 py-2.5 rounded-full bg-greyon-primary text-white hover:bg-greyon-primary-hover text-xs sm:text-sm font-medium transition-colors cursor-pointer"
                        >
                          <span>Next</span>
                          <ArrowRight size={15} />
                        </button>
                      </div>
                    </form>
                  )}

                  {/* STEP 2: Topic-Specific Details */}
                  {step === 2 && (
                    <form onSubmit={handleFinalSubmit} className="space-y-4">
                      {activeTab === 'GENERAL' && (
                        <>
                          <div>
                            <label className={labelClass}>Subject *</label>
                            <input
                              type="text"
                              required
                              placeholder="How can we assist you?"
                              value={generalDetails.subject}
                              onChange={(e) =>
                                setGeneralDetails({ ...generalDetails, subject: e.target.value })
                              }
                              className={fieldInputClass}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Message *</label>
                            <textarea
                              required
                              rows={4}
                              placeholder="Tell us about your residence inquiry, preferred viewing dates, or questions..."
                              value={generalDetails.message}
                              onChange={(e) =>
                                setGeneralDetails({ ...generalDetails, message: e.target.value })
                              }
                              className={`${fieldInputClass} resize-none`}
                            />
                          </div>
                        </>
                      )}

                      {activeTab === 'LAND PROPOSAL' && (
                        <>
                          <div>
                            <label className={labelClass}>Address / Location *</label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. Chroy Changvar, Phnom Penh"
                              value={landDetails.location}
                              onChange={(e) =>
                                setLandDetails({ ...landDetails, location: e.target.value })
                              }
                              className={fieldInputClass}
                            />
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className={labelClass}>Land size (sq.m. / Ha) *</label>
                              <input
                                type="text"
                                required
                                placeholder="e.g. 3,500 sq.m."
                                value={landDetails.landSize}
                                onChange={(e) =>
                                  setLandDetails({ ...landDetails, landSize: e.target.value })
                                }
                                className={fieldInputClass}
                              />
                            </div>
                            <div>
                              <label className={labelClass}>Asking price (USD) *</label>
                              <input
                                type="text"
                                required
                                placeholder="e.g. $2,500 / sq.m."
                                value={landDetails.price}
                                onChange={(e) =>
                                  setLandDetails({ ...landDetails, price: e.target.value })
                                }
                                className={fieldInputClass}
                              />
                            </div>
                          </div>
                          <div>
                            <label className={labelClass}>Title / Cadastral reference *</label>
                            <input
                              type="text"
                              required
                              placeholder="Hard Title / Cadastral number"
                              value={landDetails.cadastral}
                              onChange={(e) =>
                                setLandDetails({ ...landDetails, cadastral: e.target.value })
                              }
                              className={fieldInputClass}
                            />
                          </div>
                        </>
                      )}

                      {activeTab === 'PRODUCT PROPOSAL' && (
                        <>
                          <div>
                            <label className={labelClass}>Supply scope *</label>
                            <select
                              required
                              value={productDetails.mainProduct}
                              onChange={(e) =>
                                setProductDetails({
                                  ...productDetails,
                                  mainProduct: e.target.value,
                                })
                              }
                              className={`${fieldInputClass} cursor-pointer`}
                            >
                              <option value="" disabled>
                                Select supply scope
                              </option>
                              <option value="Supply Only">Supply Only</option>
                              <option value="Supply & Installation">Supply &amp; Installation</option>
                              <option value="Installation Only">Installation Only</option>
                            </select>
                          </div>
                          <div>
                            <label className={labelClass}>Telegram / Line ID *</label>
                            <input
                              type="text"
                              required
                              placeholder="@username or contact ID"
                              value={productDetails.telegramOrLine}
                              onChange={(e) =>
                                setProductDetails({
                                  ...productDetails,
                                  telegramOrLine: e.target.value,
                                })
                              }
                              className={fieldInputClass}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Proposed materials or solutions</label>
                            <textarea
                              rows={3}
                              placeholder="Brief description of products, certifications, or catalog link..."
                              value={productDetails.message}
                              onChange={(e) =>
                                setProductDetails({ ...productDetails, message: e.target.value })
                              }
                              className={`${fieldInputClass} resize-none`}
                            />
                          </div>
                        </>
                      )}

                      {activeTab === 'CAREERS' && (
                        <>
                          <div>
                            <label className={labelClass}>Interested position &amp; department *</label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. Architectural Project Lead — Design Studio"
                              value={careerDetails.position}
                              onChange={(e) =>
                                setCareerDetails({ ...careerDetails, position: e.target.value })
                              }
                              className={fieldInputClass}
                            />
                          </div>

                          <div>
                            <label className={labelClass}>Resume / CV upload (PDF or DOCX)</label>
                            <div className="relative border border-dashed border-greyon-stone rounded-lg p-4 text-center hover:border-greyon-primary transition-colors bg-greyon-cream/60">
                              <input
                                type="file"
                                accept=".pdf,.doc,.docx"
                                onChange={handleResumeFileChange}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                              />
                              <div className="flex flex-col items-center justify-center gap-1">
                                <UploadCloud size={20} className="text-greyon-primary" />
                                <p className="text-xs text-greyon-ink font-medium">
                                  {careerDetails.fileName
                                    ? `Selected: ${careerDetails.fileName}`
                                    : 'Click or drag your Resume/CV here'}
                                </p>
                                <p className="text-[11px] text-greyon-muted">Max file size 5MB</p>
                              </div>
                            </div>
                          </div>

                          <div>
                            <label className={labelClass}>Portfolio or CV URL</label>
                            <input
                              type="url"
                              placeholder="https://linkedin.com/in/... or Google Drive link"
                              value={careerDetails.resumeLink}
                              onChange={(e) =>
                                setCareerDetails({ ...careerDetails, resumeLink: e.target.value })
                              }
                              className={fieldInputClass}
                            />
                          </div>
                        </>
                      )}

                      <div className="pt-2 flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setStep(1)}
                          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-greyon-stone text-greyon-ink hover:border-greyon-primary text-xs sm:text-sm font-medium transition-colors cursor-pointer"
                        >
                          <ArrowLeft size={14} />
                          <span>Back</span>
                        </button>

                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="inline-flex items-center gap-2 px-7 py-2.5 rounded-full bg-greyon-primary text-white hover:bg-greyon-primary-hover disabled:opacity-50 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
                        >
                          <span>{isSubmitting ? 'Submitting...' : 'Send Message'}</span>
                          <ArrowRight size={15} />
                        </button>
                      </div>
                    </form>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Column: Additional Contact Options (2x2 Card Grid) */}
          <div className="lg:col-span-6 space-y-5">
            <h2 className="text-lg sm:text-xl font-semibold text-greyon-ink tracking-tight">
              Additional contact options
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Card 1: Email */}
              <div className="bg-white border border-greyon-stone/70 rounded-2xl p-6 flex flex-col justify-between gap-4 hover:border-greyon-gold/60 transition-colors">
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-greyon-primary/10 text-greyon-primary flex items-center justify-center">
                    <Mail size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-greyon-ink">Email</h3>
                    <p className="text-xs text-greyon-muted mt-1 break-all">{CONTACT_EMAIL}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-lg border border-greyon-stone/80 bg-greyon-cream/60 hover:border-greyon-primary text-xs font-medium text-greyon-ink transition-colors cursor-pointer"
                >
                  {copiedEmail ? (
                    <>
                      <Check size={13} className="text-greyon-primary" />
                      <span>Email copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={13} className="text-greyon-muted" />
                      <span>Copy email</span>
                    </>
                  )}
                </button>
              </div>

              {/* Card 2: Direct Phone & Social */}
              <div className="bg-white border border-greyon-stone/70 rounded-2xl p-6 flex flex-col justify-between gap-4 hover:border-greyon-gold/60 transition-colors">
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-[#c4a35a]/15 text-[#9a7b34] flex items-center justify-center">
                    <Globe size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-greyon-ink">Direct Desk &amp; Social</h3>
                    <p className="text-xs text-greyon-muted mt-1 leading-relaxed">
                      Speak with our Phnom Penh sales desk or follow project milestones.
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <a
                    href="tel:+85523900888"
                    className="inline-flex items-center gap-2 text-xs font-medium text-greyon-primary hover:underline underline-offset-4"
                  >
                    <Phone size={13} />
                    <span>(+855) 23 900 888</span>
                  </a>
                  <p className="text-[11px] text-greyon-muted">Mon – Sat · 08:30 – 17:30</p>
                </div>
              </div>

              {/* Card 3: Phnom Penh Headquarters */}
              <div className="bg-white border border-greyon-stone/70 rounded-2xl p-6 flex flex-col justify-between gap-4 hover:border-greyon-gold/60 transition-colors">
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-greyon-primary/10 text-greyon-primary flex items-center justify-center">
                    <Building2 size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-greyon-ink">Phnom Penh Office</h3>
                    <p className="text-xs text-greyon-muted mt-1 leading-relaxed">
                      Schneitec Property Headquarters, Phnom Penh, Kingdom of Cambodia
                    </p>
                  </div>
                </div>

                <a
                  href="https://maps.google.com/?q=Phnom+Penh+Cambodia"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-greyon-primary hover:text-greyon-primary-hover transition-colors group"
                >
                  <span>Get directions</span>
                  <ArrowRight
                    size={13}
                    className="group-hover:translate-x-0.5 transition-transform"
                  />
                </a>
              </div>

              {/* Card 4: Agent & Affiliate Network */}
              <div className="bg-white border border-greyon-stone/70 rounded-2xl p-6 flex flex-col justify-between gap-4 hover:border-greyon-gold/60 transition-colors">
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-[#c4a35a]/15 text-[#9a7b34] flex items-center justify-center">
                    <MapPin size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-greyon-ink">
                      Agent &amp; Affiliate Network
                    </h3>
                    <p className="text-xs text-greyon-muted mt-1 leading-relaxed">
                      Partner with Schneitec Property on prime residences and earn referral
                      commissions.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      scrollToForm('GENERAL', 'Application: Schneitec Agent Network')
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-greyon-primary hover:text-greyon-primary-hover transition-colors cursor-pointer"
                  >
                    <span>Join as Agent</span>
                    <ArrowUpRight size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      scrollToForm('GENERAL', 'Application: Schneitec Affiliate Program')
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#9a7b34] hover:text-greyon-ink transition-colors cursor-pointer"
                  >
                    <span>Affiliate</span>
                    <ArrowUpRight size={13} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 3. MODERN GREYON GRADIENT FAQ / HELP CTA BANNER ──────────── */}
      <section
        id="contact-faq-banner"
        className={`${EDITORIAL_CONTAINER} pb-[clamp(40px,4.5vw,80px)]`}
      >
        <div
          className={`relative overflow-hidden rounded-2xl ${GREYON_BANNER_GRADIENT} border border-[#c4a35a]/25 p-8 sm:p-10 md:p-12 text-white`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 w-64 h-64 rounded-full bg-[#c4a35a]/15 blur-3xl"
          />

          <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-[#c4a35a]">
                <HelpCircle size={14} />
                <span>Client Advisory Desk</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-light tracking-tight text-white">
                Do you have questions? We have the answers.
              </h2>
              <p className="text-xs sm:text-sm text-greyon-sand/80 font-light leading-relaxed">
                Explore quick answers about private viewings, land proposals, and agent
                partnerships with Schneitec Property.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowFaq((prev) => !prev)}
              className="shrink-0 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#faf8f6] text-greyon-dark hover:bg-[#c4a35a] text-xs sm:text-sm font-medium transition-colors cursor-pointer"
            >
              <span>
                {showFaq ? 'Hide frequently asked questions' : 'View frequently asked questions'}
              </span>
              <ChevronDown
                size={15}
                className={`transition-transform duration-200 ${showFaq ? 'rotate-180' : ''}`}
              />
            </button>
          </div>

          <AnimatePresence>
            {showFaq && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25 }}
                className="relative overflow-hidden"
              >
                <div className="mt-8 pt-6 border-t border-white/15 divide-y divide-white/10">
                  {QUICK_FAQS.map((item, idx) => {
                    const isOpen = openFaqIdx === idx
                    return (
                      <div key={item.q} className="py-4 first:pt-0 last:pb-0">
                        <button
                          type="button"
                          onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                          className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                        >
                          <span className="text-sm font-medium text-white">{item.q}</span>
                          <ChevronDown
                            size={16}
                            className={`text-[#c4a35a] shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''
                              }`}
                          />
                        </button>
                        {isOpen && (
                          <p className="mt-2 text-xs sm:text-sm text-greyon-sand/80 font-light leading-relaxed max-w-3xl">
                            {item.a}
                          </p>
                        )}
                      </div>
                    )
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </main>
  )
}