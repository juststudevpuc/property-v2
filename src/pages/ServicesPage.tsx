import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence, useScroll, useTransform, type Variants } from 'framer-motion'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import {
  fetchPublicServices,
  type PublicServicesResponse,
  type PublicServiceItem,
  type PublicServicesPageSettings,
} from '@/lib/api'
import { EDITORIAL_CONTAINER, EDITORIAL_SECTION, EDITORIAL_PAGE_OFFSET } from '@/lib/layout'

const fadeIn: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] },
  },
}

/* ─── Architectural Fallbacks for Instant First Paint ─────── */

const DEFAULT_PAGE_SETTINGS: PublicServicesPageSettings = {
  hero_eyebrow: 'Asset Stewardship & Hospitality',
  hero_title: 'Preserving Value,\nElevating Living',
  hero_description:
    'At GREYON, asset management extends beyond handover. Through dedicated brokerage, leasing advisory, and precision home health audits, we preserve the architectural integrity and long-term yield of every residence while ensuring an effortless ownership experience.',
  hero_image:
    'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=2400&q=85',
  care_banner_image:
    'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=2400&q=85',
  tags: ['Rental', 'Cleaning', 'Laundry', 'Decoration', 'Resales'],
}

const DEFAULT_BROKERAGE_PROTOCOLS: PublicServiceItem[] = [
  {
    id: 'p1',
    section_type: 'brokerage_protocol',
    sort_order: 1,
    tabName: 'PROTOCOL // SUBSIDIARY',
    title: 'Asset Management',
    subtitle: 'Protecting Interests, Sustaining Yield',
    intro:
      'Every residence is a legacy investment. Our role is to safeguard capital through proactive tenancy curation, transparent financial reporting, and comprehensive resale positioning to preserve long-term asset value.',
    bullets: [],
    footnote: '',
    image: '',
    contact: { desk: '', phone: '', email: '', hours: '' },
  },
  {
    id: 'p2',
    section_type: 'brokerage_protocol',
    sort_order: 2,
    tabName: 'PROTOCOL // LEASING',
    title: 'Private Leasing',
    subtitle: 'Seamless Tenancies, Curated Occupants',
    intro:
      'From multi-channel tenant screening to rent collection, contract administration, and turnover housekeeping, our hospitality desk ensures your residence remains pristine and consistently yielding without administrative friction.',
    bullets: [],
    footnote: '',
    image: '',
    contact: { desk: '', phone: '', email: '', hours: '' },
  },
  {
    id: 'p3',
    section_type: 'brokerage_protocol',
    sort_order: 3,
    tabName: 'PROTOCOL // BROKERAGE',
    title: 'Bespoke Resales',
    subtitle: 'Private Network, Premium Realization',
    intro:
      'Leveraging an established network of ultra-high-net-worth investors and discreet private brokerage channels, we market signature residences with confidentiality, achieving optimal valuation and effortless title transfers.',
    bullets: [],
    footnote: '',
    image: '',
    contact: { desk: '', phone: '', email: '', hours: '' },
  },
  {
    id: 'p4',
    section_type: 'brokerage_protocol',
    sort_order: 4,
    tabName: 'PROTOCOL // STEWARDSHIP',
    title: 'Residence Care',
    subtitle: 'Enduring Condition & Security',
    intro:
      'Our dedicated engineering desk coordinates scheduled structural check-ups, appliance diagnostics, and preventative servicing to ensure your habitat operates at peak acoustic and functional performance.',
    bullets: [],
    footnote: '',
    image: '',
    contact: { desk: '', phone: '', email: '', hours: '' },
  },
]

const DEFAULT_CARE_SLIDES: PublicServiceItem[] = [
  {
    id: 'c1',
    section_type: 'care_slide',
    sort_order: 1,
    tabName: 'Home Check-Up',
    title: 'Precision Home Inspection',
    subtitle: 'Structural Assurance & Performance',
    intro:
      'Complimentary bi-annual technical audits conducted across all primary building envelopes during the active warranty tenure.',
    bullets: [
      'Comprehensive audit of 7 critical domains: Fenestration, interior surfaces, acoustic barriers, MEP installations, fire safety systems, and automated valves.',
      'Conducted bi-annually by licensed architectural engineers and senior technicians.',
      'Includes digital diagnostic reports with preventative maintenance recommendations.',
    ],
    footnote: '*Terms, inspection schedules, and warranty scope apply per residential agreement.',
    image:
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2000&q=85',
    contact: {
      desk: 'Engineering & Technical Audit Desk',
      phone: '+855 (0) 23 901 888',
      email: 'engineering@greyon.com',
      hours: 'Mon – Sat · 08:30 – 18:00',
    },
  },
  {
    id: 'c2',
    section_type: 'care_slide',
    sort_order: 2,
    tabName: 'Healthy Home Event',
    title: 'Wellness & Habitat Servicing',
    subtitle: 'Preventative Longevity Care',
    intro:
      'Specialized maintenance protocols for engineered finishes, acoustic assemblies, and integrated climate systems.',
    bullets: [
      'Certified technicians oversee calibration of concealed air filtration and microclimate systems.',
      'Tactile surface treatments for natural timber and imported natural stone slabs.',
      'Flexible annual concierge scheduling tailored to resident lifestyle preferences.',
    ],
    footnote: '*Terms, inspection schedules, and warranty scope apply per residential agreement.',
    image:
      'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=2000&q=85',
    contact: {
      desk: 'Habitat Stewardship & Concierge Desk',
      phone: '+855 (0) 23 901 899',
      email: 'stewardship@greyon.com',
      hours: 'Daily · 08:00 – 20:00',
    },
  },
]

export default function ServicesPage() {
  const [data, setData] = useState<PublicServicesResponse | null>(null)
  const [_loading, setLoading] = useState(true)
  const [activeSlide, setActiveSlide] = useState(0)
  const brokerageRef = useRef<HTMLElement>(null)

  // Fetch dynamic services data on mount
  useEffect(() => {
    let cancelled = false
    fetchPublicServices()
      .then((res) => {
        if (!cancelled) {
          setData(res)
          setLoading(false)
        }
      })
      .catch((err) => {
        console.error('Failed to load public services:', err)
        if (!cancelled) {
          setLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  const pageSettings = data?.page_settings || DEFAULT_PAGE_SETTINGS
  const brokerageProtocols =
    data?.brokerage_protocols && data.brokerage_protocols.length > 0
      ? data.brokerage_protocols
      : DEFAULT_BROKERAGE_PROTOCOLS
  const careSlides =
    data?.care_slides && data.care_slides.length > 0
      ? data.care_slides
      : DEFAULT_CARE_SLIDES

  const currentSlide = careSlides[Math.min(activeSlide, careSlides.length - 1)] || careSlides[0]

  // Scroll progress for the 300vh sticky Brokerage section
  const { scrollYProgress } = useScroll({
    target: brokerageRef,
    offset: ['start start', 'end end'],
  })

  // Staggered architectural draw-in sequence: ground datum → podium → guest tower floors → rooftop → details & annotations
  const pathLengthDatum = useTransform(scrollYProgress, [0, 0.2], [0.15, 1])
  const pathLengthGround = useTransform(scrollYProgress, [0.05, 0.28], [0, 1])
  const pathLengthPodium = useTransform(scrollYProgress, [0.15, 0.45], [0, 1])
  const pathLengthTower = useTransform(scrollYProgress, [0.35, 0.72], [0, 1])
  const pathLengthRooftop = useTransform(scrollYProgress, [0.55, 0.88], [0, 1])
  const pathLengthDetails = useTransform(scrollYProgress, [0.65, 0.95], [0, 1])
  const annotationOpacity = useTransform(scrollYProgress, [0.25, 0.8], [0.1, 0.95])

  // Subtle vertical parallax for the elevation blueprint
  const buildingY = useTransform(scrollYProgress, [0, 1], [30, -30])

  // Vertical scroll transformation for right-column narrative blocks
  const targetEndPercent =
    brokerageProtocols.length > 1 ? -((brokerageProtocols.length - 1) * 25) : 0
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', `${targetEndPercent}%`])

  // Subtle fluid satin fold parallax drift for the central silk wave
  const waveY = useTransform(scrollYProgress, [0, 1], ['-5%', '5%'])
  const waveRotate = useTransform(scrollYProgress, [0, 1], [-20, -14])

  return (
    <div className="bg-greyon-dark text-greyon-sand select-none overflow-x-clip">

      {/* ── 1. Edge-to-Edge Hero Section ────────────────────────── */}
      <section className="relative w-full min-h-[540px] h-[82vh] lg:h-[85vh] max-h-[820px] flex items-end overflow-hidden bg-[#1C1917]">
        <motion.div
          variants={fadeIn}
          initial="hidden"
          animate="visible"
          className="absolute inset-0 w-full h-full"
        >
          <img
            src={pageSettings.hero_image}
            alt={pageSettings.hero_title}
            className="w-full h-full object-cover opacity-70"
          />
          <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/75 via-black/30 to-transparent pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/20 pointer-events-none" />
        </motion.div>

        {/* Editorial Split Header Block Aligned to Editorial Container */}
        <div className={`relative z-10 ${EDITORIAL_CONTAINER} ${EDITORIAL_PAGE_OFFSET}`}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end">
            <div className="lg:col-span-6">
              <div className="flex items-center gap-3 mb-3">
                <span className="w-8 h-[1px] bg-[#E5C158]" />
                <span className="font-display text-xs tracking-[0.28em] uppercase text-[#E5C158] font-semibold block">
                  {pageSettings.hero_eyebrow}
                </span>
              </div>
              <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-normal text-white tracking-tight leading-[1.1] whitespace-pre-line">
                {pageSettings.hero_title}
              </h1>
            </div>

            <div className="lg:col-span-6 lg:flex lg:justify-end">
              <p className="font-body text-sm sm:text-base font-normal text-stone-200 leading-relaxed max-w-xl">
                {pageSettings.hero_description}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Unified Brokerage & Ownership Lifecycle Canvas (Sections 2 & 3) ── */}
      <div className="relative bg-[#7d5840]">
        {/* Single Continuous Sticky Satin Bronze-Champagne Wave Background Layer */}
        <div
          aria-hidden="true"
          className="sticky top-0 h-screen w-full overflow-hidden pointer-events-none z-0 -mb-[100vh]"
        >
          {/* 1. Base Warm Mocha-Bronze Wash */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#6d4933] via-[#9e775a] to-[#5e3d29]" />

          {/* Overlapping Heavily Blurred Flowing Satin Waves */}
          <div className="absolute inset-0 overflow-hidden transform-gpu">
            {/* 2. Upper-Left Flowing Satin Ribbon (Darker Bronze Shadow + Luminous Champagne Crest) */}
            <motion.div
              className="absolute -top-[25%] -left-[15%] w-[95vw] h-[55vh] rounded-[100%] -rotate-[22deg] blur-[48px] bg-gradient-to-b from-[#69452f]/80 via-[#cfa986]/75 to-[#f5e5ce]/95 transform-gpu"
            />

            {/* 3. Central Sweeping Silk Fold (Warm Caramel Midtone into Bright Ivory-Gold Crest) */}
            <motion.div
              style={{ y: waveY, rotate: waveRotate }}
              className="absolute top-[22%] -left-[10%] w-[115vw] h-[42vh] rounded-[100%] blur-[44px] bg-gradient-to-b from-[#785139]/75 via-[#c79f7c]/80 to-[#f7ead6]/95 transform-gpu"
            />

            {/* 4. Lower-Right Luminous Champagne Pool */}
            <div
              className="absolute -bottom-[18%] -right-[10%] w-[90vw] h-[42vh] rounded-[100%] -rotate-[12deg] blur-[55px] bg-gradient-to-t from-[#f4e3ca]/90 via-[#cca480]/70 to-transparent transform-gpu"
            />
          </div>

          {/* 5. Subtle Fine Film Grain Texture Overlay */}
          <div
            className="absolute inset-0 opacity-[0.14] mix-blend-overlay pointer-events-none"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
            }}
          />

          {/* 6. Wide, Ultra-Soft Linear Feather Contrast Scrim across the full-width background */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#2b1a10]/20 to-[#2b1a10]/45 pointer-events-none" />

          {/* 7. Soft Top Feather from Section 1 Hero */}
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-greyon-dark to-transparent pointer-events-none" />
        </div>

        {/* ── 2. Dedicated Brokerage Section Header ───────────────── */}
        <section className={`relative z-10 bg-transparent text-white ${EDITORIAL_SECTION}`}>
          <div className={EDITORIAL_CONTAINER}>
            <span className="font-display text-xs tracking-[0.3em] uppercase text-[#f5e6d3] mb-4 block">
              Lifecycle Stewardship
            </span>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-16 items-end">
              <h2 className="md:col-span-7 font-display text-3xl sm:text-4xl lg:text-5xl font-light text-white tracking-tight leading-[1.15]">
                Comprehensive Ownership &amp; Brokerage Lifecycle
              </h2>
              <p className="md:col-span-5 font-body text-sm sm:text-base text-[#faf8f6]/90 font-light leading-relaxed">
                From acquisition to ongoing stewardship, our dedicated advisory desk orchestrates every phase with discretion, precision, and enduring architectural care.
              </p>
            </div>
          </div>
        </section>

        {/* ── 3. Sticky Scroll BROKERAGE Showcase Section (300vh) ──── */}
        <section ref={brokerageRef} className="relative z-10 h-[300vh] bg-transparent text-greyon-sand">
          <div className="sticky top-0 h-screen w-full flex flex-col md:flex-row overflow-hidden bg-transparent">

            {/* Left Column: Bespoke Luxury Resort-Hotel Architectural Blueprint */}
            <div className="absolute inset-0 md:relative md:inset-auto w-full md:w-1/2 h-full flex items-center justify-center p-4 sm:p-6 md:p-8 lg:p-12 z-10 pointer-events-none opacity-30 md:opacity-100">
              <motion.div
                style={{ y: buildingY }}
                className="w-full max-w-[460px] lg:max-w-[520px] xl:max-w-[560px] h-[85vh] md:h-[90vh] flex items-center justify-center"
              >
                <svg
                  viewBox="0 0 600 900"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-full h-full drop-shadow-[0_0_12px_rgba(35,21,13,0.18)]"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {/* ── 1. DATUM & GRID LAYER ─────────────────────────── */}
                  <g id="datum">
                    {/* Ground Datum Lines (Drafting Ink & Burnished Gold) */}
                    <motion.line
                      x1="30"
                      y1="820"
                      x2="570"
                      y2="820"
                      stroke="#5c3a1e"
                      strokeWidth="1.2"
                      strokeOpacity="0.85"
                      style={{ pathLength: pathLengthDatum }}
                    />
                    <motion.line
                      x1="50"
                      y1="828"
                      x2="550"
                      y2="828"
                      stroke="#5c3a1e"
                      strokeWidth="0.7"
                      strokeOpacity="0.45"
                      style={{ pathLength: pathLengthDatum }}
                    />

                    {/* Vertical Modular Column Grids (A through D) */}
                    <motion.line
                      x1="100"
                      y1="100"
                      x2="100"
                      y2="840"
                      stroke="#5c3a1e"
                      strokeWidth="0.6"
                      strokeDasharray="4 4"
                      strokeOpacity="0.35"
                      style={{ pathLength: pathLengthDatum }}
                    />
                    <motion.line
                      x1="240"
                      y1="80"
                      x2="240"
                      y2="840"
                      stroke="#5c3a1e"
                      strokeWidth="0.7"
                      strokeDasharray="5 3"
                      strokeOpacity="0.45"
                      style={{ pathLength: pathLengthDatum }}
                    />
                    <motion.line
                      x1="360"
                      y1="70"
                      x2="360"
                      y2="840"
                      stroke="#5c3a1e"
                      strokeWidth="0.8"
                      strokeDasharray="6 2"
                      strokeOpacity="0.55"
                      style={{ pathLength: pathLengthDatum }}
                    />
                    <motion.line
                      x1="480"
                      y1="80"
                      x2="480"
                      y2="840"
                      stroke="#5c3a1e"
                      strokeWidth="0.7"
                      strokeDasharray="5 3"
                      strokeOpacity="0.45"
                      style={{ pathLength: pathLengthDatum }}
                    />

                    {/* Level Altitude Datum Indicators */}
                    <motion.line
                      x1="490"
                      y1="180"
                      x2="540"
                      y2="180"
                      stroke="#5c3a1e"
                      strokeWidth="0.6"
                      strokeDasharray="2 3"
                      strokeOpacity="0.5"
                      style={{ pathLength: pathLengthDatum }}
                    />
                    <motion.line
                      x1="490"
                      y1="240"
                      x2="540"
                      y2="240"
                      stroke="#5c3a1e"
                      strokeWidth="0.6"
                      strokeDasharray="2 3"
                      strokeOpacity="0.5"
                      style={{ pathLength: pathLengthDatum }}
                    />
                    <motion.line
                      x1="490"
                      y1="600"
                      x2="540"
                      y2="600"
                      stroke="#5c3a1e"
                      strokeWidth="0.6"
                      strokeDasharray="2 3"
                      strokeOpacity="0.5"
                      style={{ pathLength: pathLengthDatum }}
                    />
                    <motion.line
                      x1="490"
                      y1="670"
                      x2="540"
                      y2="670"
                      stroke="#5c3a1e"
                      strokeWidth="0.6"
                      strokeDasharray="2 3"
                      strokeOpacity="0.5"
                      style={{ pathLength: pathLengthDatum }}
                    />
                    <motion.line
                      x1="490"
                      y1="740"
                      x2="540"
                      y2="740"
                      stroke="#5c3a1e"
                      strokeWidth="0.6"
                      strokeDasharray="2 3"
                      strokeOpacity="0.5"
                      style={{ pathLength: pathLengthDatum }}
                    />
                  </g>

                  {/* ── 2. STRUCTURAL ELEVATION (Deep Charcoal-Brown #23150d) ── */}
                  <g id="structure">
                    {/* Ground Level 1: Porte-Cochere, Grand Lobby & Colonnade */}
                    <motion.path
                      d="
                      M 80 820 V 740 H 520 V 820
                      M 220 820 V 740
                      M 260 820 V 740
                      M 300 820 V 740
                      M 340 820 V 740
                      M 380 820 V 740
                      M 420 820 V 740
                      M 460 820 V 740
                    "
                      stroke="#23150d"
                      strokeWidth="1.2"
                      strokeOpacity="0.85"
                      style={{ pathLength: pathLengthGround }}
                    />

                    {/* Porte-Cochère Cantilever Canopy */}
                    <motion.path
                      d="
                      M 160 760 H 300 V 770 H 160 Z
                      M 190 770 V 820
                      M 270 770 V 820
                    "
                      stroke="#23150d"
                      strokeWidth="1.1"
                      strokeOpacity="0.8"
                      style={{ pathLength: pathLengthGround }}
                    />

                    {/* Level 2: Ballroom, Spa & Restaurant Colonnade */}
                    <motion.path
                      d="
                      M 60 740 H 540
                      M 60 740 V 670 H 540 V 740
                      M 60 670 H 540
                    "
                      stroke="#23150d"
                      strokeWidth="1.4"
                      strokeOpacity="0.85"
                      style={{ pathLength: pathLengthPodium }}
                    />

                    {/* Level 2 Vertical Glazing Louvers */}
                    <motion.path
                      d="
                      M 100 670 V 740 M 140 670 V 740 M 180 670 V 740 M 220 670 V 740
                      M 260 670 V 740 M 300 670 V 740 M 340 670 V 740 M 380 670 V 740
                      M 420 670 V 740 M 460 670 V 740 M 500 670 V 740
                    "
                      stroke="#5c3a1e"
                      strokeWidth="0.6"
                      strokeOpacity="0.5"
                      style={{ pathLength: pathLengthPodium }}
                    />

                    {/* Terraced Garden Villa Wing (Stepped Western Pavilion) */}
                    <motion.path
                      d="
                      M 80 820 V 760 H 160 V 820
                      M 90 760 V 690 H 165 V 760
                      M 105 690 V 625 H 175 V 690
                      M 120 625 V 560 H 180 V 625
                      M 135 560 V 500 H 190 V 560
                    "
                      stroke="#23150d"
                      strokeWidth="1.1"
                      strokeOpacity="0.8"
                      style={{ pathLength: pathLengthPodium }}
                    />

                    {/* Villa Trellises & Green Overhang Pergolas */}
                    <motion.path
                      d="
                      M 75 760 H 165 M 85 690 H 170 M 100 625 H 180 M 115 560 H 190
                      M 175 745 V 755
                      M 175 675 V 685
                      M 175 610 V 620
                      M 175 545 V 555
                    "
                      stroke="#5c3a1e"
                      strokeWidth="0.8"
                      strokeOpacity="0.75"
                      style={{ pathLength: pathLengthPodium }}
                    />

                    {/* Villa Windows & Louvers */}
                    <motion.path
                      d="
                      M 95 780 H 145 M 95 795 H 145
                      M 105 710 H 150 M 105 725 H 150
                      M 120 645 H 165 M 120 660 H 165
                      M 135 580 H 175 M 135 595 H 175
                    "
                      stroke="#23150d"
                      strokeWidth="0.6"
                      strokeOpacity="0.4"
                      style={{ pathLength: pathLengthPodium }}
                    />

                    {/* Resort Landscaping & Palm Tree Line */}
                    <motion.path
                      d="
                      M 45 820 C 40 785 55 765 60 740
                      M 68 820 C 72 790 65 770 70 750
                    "
                      stroke="#23150d"
                      strokeWidth="1"
                      strokeOpacity="0.7"
                      style={{ pathLength: pathLengthPodium }}
                    />
                    <motion.path
                      d="
                      M 60 740 C 42 730 30 738 24 748
                      M 60 740 C 48 722 62 714 74 717
                      M 60 740 C 75 725 86 732 94 742
                      M 70 750 C 56 742 46 748 40 758
                      M 70 750 C 78 738 88 742 96 752
                    "
                      stroke="#23150d"
                      strokeWidth="0.7"
                      strokeOpacity="0.5"
                      style={{ pathLength: pathLengthPodium }}
                    />
                    <motion.path
                      d="M 28 820 Q 42 812 56 820 M 56 820 Q 70 813 84 820"
                      stroke="#23150d"
                      strokeWidth="0.7"
                      strokeOpacity="0.4"
                      style={{ pathLength: pathLengthPodium }}
                    />

                    {/* ── Guest Tower (Levels 3 - 10) ────────────────── */}
                    {/* Outer Tower Structural Slabs & Core */}
                    <motion.path
                      d="
                      M 240 600 V 240
                      M 480 600 V 240
                      M 360 600 V 240
                    "
                      stroke="#23150d"
                      strokeWidth="1.3"
                      strokeOpacity="0.85"
                      style={{ pathLength: pathLengthTower }}
                    />

                    {/* Repeating Floor Slabs (Levels 3 through 10) */}
                    <motion.path
                      d="
                      M 240 600 H 480
                      M 240 555 H 480
                      M 240 510 H 480
                      M 240 465 H 480
                      M 240 420 H 480
                      M 240 375 H 480
                      M 240 330 H 480
                      M 240 285 H 480
                      M 235 240 H 485
                    "
                      stroke="#23150d"
                      strokeWidth="1.4"
                      strokeOpacity="0.85"
                      style={{ pathLength: pathLengthTower }}
                    />

                    {/* Facade Rhythm: Staggered Projecting Balconies */}
                    <motion.path
                      d="
                      M 226 555 H 335
                      M 226 465 H 335
                      M 226 375 H 335
                      M 226 285 H 335
                      M 385 555 H 494
                      M 385 465 H 494
                      M 385 375 H 494
                      M 385 285 H 494
                    "
                      stroke="#23150d"
                      strokeWidth="1.4"
                      strokeOpacity="0.85"
                      style={{ pathLength: pathLengthTower }}
                    />

                    {/* Even Floors Balcony Railings & Edge Returns */}
                    <motion.path
                      d="
                      M 226 548 H 335 M 226 555 V 548
                      M 226 458 H 335 M 226 465 V 458
                      M 226 368 H 335 M 226 375 V 368
                      M 226 278 H 335 M 226 285 V 278
                      M 385 548 H 494 M 494 555 V 548
                      M 385 458 H 494 M 494 465 V 458
                      M 385 368 H 494 M 494 375 V 368
                      M 385 278 H 494 M 494 285 V 278
                    "
                      stroke="#23150d"
                      strokeWidth="0.7"
                      strokeOpacity="0.45"
                      style={{ pathLength: pathLengthTower }}
                    />

                    {/* Odd Floors: Expansive Central Balconies */}
                    <motion.path
                      d="
                      M 285 600 H 435
                      M 285 510 H 435
                      M 285 420 H 435
                      M 285 330 H 435
                    "
                      stroke="#23150d"
                      strokeWidth="1.4"
                      strokeOpacity="0.85"
                      style={{ pathLength: pathLengthTower }}
                    />
                    <motion.path
                      d="
                      M 285 593 H 435 M 285 600 V 593 M 435 600 V 593
                      M 285 503 H 435 M 285 510 V 503 M 435 510 V 503
                      M 285 413 H 435 M 285 420 V 413 M 435 420 V 413
                      M 285 323 H 435 M 285 330 V 323 M 435 330 V 323
                    "
                      stroke="#23150d"
                      strokeWidth="0.7"
                      strokeOpacity="0.45"
                      style={{ pathLength: pathLengthTower }}
                    />

                    {/* Sliding Glass Doors Behind Balconies */}
                    <motion.path
                      d="
                      M 255 585 H 345 M 255 565 H 345
                      M 375 585 H 465 M 375 565 H 465
                      M 255 495 H 345 M 255 475 H 345
                      M 375 495 H 465 M 375 475 H 465
                      M 255 405 H 345 M 255 385 H 345
                      M 375 405 H 465 M 375 385 H 465
                      M 255 315 H 345 M 255 295 H 345
                      M 375 315 H 465 M 375 295 H 465
                    "
                      stroke="#5c3a1e"
                      strokeWidth="0.6"
                      strokeOpacity="0.4"
                      style={{ pathLength: pathLengthDetails }}
                    />

                    {/* ── Level 11: Penthouse Suites (Double Height) ── */}
                    <motion.path
                      d="
                      M 240 240 V 170 H 480 V 240
                      M 230 170 H 490
                      M 290 170 V 240
                      M 430 170 V 240
                    "
                      stroke="#23150d"
                      strokeWidth="1.3"
                      strokeOpacity="0.85"
                      style={{ pathLength: pathLengthRooftop }}
                    />

                    {/* Penthouse High-Spanned Floor-to-Ceiling Glazing */}
                    <motion.path
                      d="
                      M 250 170 V 240 M 270 170 V 240 M 310 170 V 240 M 330 170 V 240
                      M 350 170 V 240 M 370 170 V 240 M 390 170 V 240 M 410 170 V 240
                      M 450 170 V 240 M 470 170 V 240
                    "
                      stroke="#5c3a1e"
                      strokeWidth="0.6"
                      strokeOpacity="0.45"
                      style={{ pathLength: pathLengthRooftop }}
                    />

                    {/* ── Level 12: Rooftop Infinity Pool & Sky Bar ── */}
                    {/* Cantilevered Glass-Walled Infinity Lap Pool Basin */}
                    <motion.path
                      d="
                      M 370 170 V 180 H 510 V 165 H 370
                      M 510 165 V 158 H 370
                    "
                      stroke="#23150d"
                      strokeWidth="1.2"
                      strokeOpacity="0.9"
                      style={{ pathLength: pathLengthRooftop }}
                    />

                    {/* Infinity Water Surface Ripples */}
                    <motion.path
                      d="
                      M 380 166 H 500
                      M 385 170 H 495
                    "
                      stroke="#5c3a1e"
                      strokeWidth="0.7"
                      strokeOpacity="0.65"
                      style={{ pathLength: pathLengthRooftop }}
                    />

                    {/* Rooftop Glass Balustrades */}
                    <motion.path
                      d="
                      M 230 170 V 158 H 370
                      M 510 158 H 480 V 170
                    "
                      stroke="#23150d"
                      strokeWidth="0.8"
                      strokeOpacity="0.6"
                      style={{ pathLength: pathLengthRooftop }}
                    />

                    {/* Sky Bar Pavilion & Open-Air Trellis Pergola */}
                    <motion.path
                      d="
                      M 250 170 V 125 H 360 V 170
                      M 240 125 H 370
                      M 240 120 H 370
                      M 260 120 V 125 M 280 120 V 125 M 300 120 V 125 M 320 120 V 125 M 340 120 V 125
                    "
                      stroke="#23150d"
                      strokeWidth="1.1"
                      strokeOpacity="0.85"
                      style={{ pathLength: pathLengthRooftop }}
                    />

                    {/* Architectural Crown Lantern & Decorative Mast */}
                    <motion.path
                      d="
                      M 290 120 L 305 95 H 315 L 330 120
                      M 310 95 V 50
                      M 306 65 H 314
                    "
                      stroke="#23150d"
                      strokeWidth="1"
                      strokeOpacity="0.75"
                      style={{ pathLength: pathLengthRooftop }}
                    />
                  </g>

                  {/* ── 3. ANNOTATIONS & LEVEL STAMPS (Crisp Fine Typography) ── */}
                  <motion.g id="annotations" style={{ opacity: annotationOpacity }}>
                    {/* Dimension Datum Labels */}
                    <text x="548" y="169" fill="#3d2514" fillOpacity="0.9" fontSize="7.5" fontFamily="monospace" letterSpacing="0.1em">+52.80</text>
                    <text x="548" y="184" fill="#3d2514" fillOpacity="0.9" fontSize="7.5" fontFamily="monospace" letterSpacing="0.1em">+50.40</text>
                    <text x="548" y="244" fill="#3d2514" fillOpacity="0.9" fontSize="7.5" fontFamily="monospace" letterSpacing="0.1em">+43.20</text>
                    <text x="548" y="603" fill="#3d2514" fillOpacity="0.9" fontSize="7.5" fontFamily="monospace" letterSpacing="0.1em">+21.60</text>
                    <text x="548" y="673" fill="#3d2514" fillOpacity="0.9" fontSize="7.5" fontFamily="monospace" letterSpacing="0.1em">+14.40</text>
                    <text x="548" y="743" fill="#3d2514" fillOpacity="0.9" fontSize="7.5" fontFamily="monospace" letterSpacing="0.1em">+7.20</text>
                    <text x="548" y="823" fill="#3d2514" fillOpacity="0.9" fontSize="7.5" fontFamily="monospace" letterSpacing="0.1em">±0.00</text>

                    {/* Grid Axis Column Identifiers */}
                    <text x="100" y="858" fill="#3d2514" fillOpacity="0.95" fontSize="8" textAnchor="middle" fontFamily="monospace" fontWeight="600">A</text>
                    <text x="240" y="858" fill="#3d2514" fillOpacity="0.95" fontSize="8" textAnchor="middle" fontFamily="monospace" fontWeight="600">B</text>
                    <text x="360" y="858" fill="#3d2514" fillOpacity="0.95" fontSize="8" textAnchor="middle" fontFamily="monospace" fontWeight="600">C</text>
                    <text x="480" y="858" fill="#3d2514" fillOpacity="0.95" fontSize="8" textAnchor="middle" fontFamily="monospace" fontWeight="600">D</text>

                    {/* Programmatic Blueprint Labels */}
                    <text x="415" y="156" fill="#3d2514" fillOpacity="0.9" fontSize="7" letterSpacing="0.18em" textAnchor="start">
                      INFINITY POOL
                    </text>
                    <line x1="440" y1="159" x2="440" y2="166" stroke="#5c3a1e" strokeWidth="0.6" strokeDasharray="2 2" strokeOpacity="0.75" />

                    <text x="355" y="120" fill="#3d2514" fillOpacity="0.9" fontSize="7" letterSpacing="0.18em" textAnchor="middle">
                      SKY BAR
                    </text>

                    <text x="282" y="132" fill="#3d2514" fillOpacity="0.9" fontSize="7" letterSpacing="0.18em" textAnchor="middle">
                      PERGOLA
                    </text>

                    <text x="360" y="210" fill="#3d2514" fillOpacity="0.9" fontSize="7.5" letterSpacing="0.18em" textAnchor="middle">
                      PENTHOUSE SUITES
                    </text>

                    <text x="360" y="380" fill="#3d2514" fillOpacity="0.85" fontSize="7" letterSpacing="0.2em" textAnchor="middle">
                      GUEST RESIDENCES · L03-L10
                    </text>

                    <text x="360" y="635" fill="#3d2514" fillOpacity="0.85" fontSize="7" letterSpacing="0.18em" textAnchor="middle">
                      BALLROOM &amp; SPA
                    </text>

                    <text x="360" y="705" fill="#3d2514" fillOpacity="0.85" fontSize="7" letterSpacing="0.18em" textAnchor="middle">
                      RESTAURANT COLONNADE
                    </text>

                    <text x="310" y="795" fill="#3d2514" fillOpacity="0.85" fontSize="7" letterSpacing="0.18em" textAnchor="middle">
                      PORTE-COCHÈRE &amp; LOBBY
                    </text>

                    <text x="135" y="585" fill="#3d2514" fillOpacity="0.85" fontSize="7" letterSpacing="0.18em" textAnchor="middle">
                      VILLA WING
                    </text>
                  </motion.g>
                </svg>
              </motion.div>
            </div>

            {/* Right Column: Dynamic Narrative Protocols */}
            <div className="w-full md:w-1/2 h-full relative z-10 overflow-hidden flex flex-col px-6 md:px-12 lg:px-20">
              <motion.div style={{ y: contentY }} className="flex flex-col">
                {brokerageProtocols.map((protocol, idx) => (
                  <div
                    key={protocol.id || idx}
                    className="min-h-screen flex flex-col justify-center max-w-lg my-auto"
                  >
                    <span className="font-display text-xs tracking-[0.25em] text-[#f5e6d3] uppercase block mb-3 font-mono">
                      {protocol.tabName || 'PROTOCOL // ADVISORY'}
                    </span>
                    <h3 className="font-display text-3xl sm:text-4xl md:text-5xl font-light text-white tracking-tight mb-4">
                      {protocol.title}
                    </h3>
                    {protocol.subtitle && (
                      <h4 className="font-display text-xs tracking-wider uppercase text-white/80 mb-4">
                        {protocol.subtitle}
                      </h4>
                    )}
                    {protocol.intro && (
                      <p className="font-body text-sm sm:text-base font-light text-greyon-sand/85 leading-relaxed">
                        {protocol.intro}
                      </p>
                    )}
                    {protocol.bullets && protocol.bullets.length > 0 && (
                      <div className="pt-3 space-y-2.5">
                        {protocol.bullets.map((b, bIdx) => (
                          <div key={bIdx} className="flex items-start">
                            <span className="text-[#c4a35a] font-light mr-3 select-none">—</span>
                            <p className="font-body text-xs sm:text-sm font-light text-greyon-sand/80 leading-relaxed">
                              {b}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </motion.div>
            </div>

            {/* Bottom Right: Clean Borderless Architectural Chips */}
            <div className="absolute bottom-8 right-6 md:bottom-12 md:right-12 z-30 flex flex-wrap items-center justify-end gap-2.5 pointer-events-auto">
              {pageSettings.tags.map((tag) => (
                <motion.span
                  key={tag}
                  whileHover={{ y: -5, scale: 1.04 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                  className="cursor-pointer select-none rounded-none bg-[#1a0f09] px-4 py-1.5 text-[11px] font-display tracking-widest uppercase text-[#faf8f6] border border-[#3d2518]"
                >
                  {tag}
                </motion.span>
              ))}
            </div>
          </div>
        </section>

        {/* ── Smooth Bottom Dissolve into Solid White Section 4 ── */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[32vh] z-20 bg-gradient-to-b from-transparent via-white/70 to-white"
        />
      </div>

      {/* ── 4. PROPERTY CARE (Editorial Monograph Section) ──────── */}
      <section className={`relative z-20 bg-white border-none ${EDITORIAL_SECTION} text-stone-900`}>
        <div className={EDITORIAL_CONTAINER}>

          {/* Header & Minimalist Text Tab Switcher (No Box Borders) */}
          <div className="mb-6 lg:mb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-stone-200 pb-5">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="w-8 h-[1px] bg-[#8A6518]" />
                <span className="font-display text-xs tracking-[0.25em] uppercase text-stone-600 font-semibold">
                  Stewardship Protocols
                </span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-normal tracking-tight text-stone-900">
                Architectural Home Care
              </h2>
            </div>

            {/* Minimalist Editorial Tabs (WCAG AA contrast + min-h-[44px]) */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              {careSlides.map((slide, idx) => {
                const isActive = activeSlide === idx
                return (
                  <button
                    key={slide.id || slide.tabName}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    className="relative min-h-[44px] pb-2 text-left focus:outline-none cursor-pointer flex items-center"
                  >
                    <span
                      className={`font-display text-xs sm:text-sm tracking-widest uppercase transition-colors duration-200 ${
                        isActive
                          ? 'text-[#8A6518] hover:text-[#705010] font-semibold'
                          : 'text-stone-600 font-medium hover:text-stone-900'
                      }`}
                    >
                      {slide.tabName}
                    </span>
                    {isActive && (
                      <motion.div
                        layoutId="serviceTabUnderline"
                        className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#8A6518]"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Full-Bleed Architectural Banner */}
          <div className="mb-8 lg:mb-10 relative aspect-[16/9] sm:aspect-[21/9] lg:aspect-[24/9] max-h-[240px] sm:max-h-[300px] lg:max-h-[340px] w-full overflow-hidden rounded-none bg-stone-200 border border-stone-300/70">
            <img
              src={pageSettings.care_banner_image}
              alt="GREYON Architectural Stewardship & Habitat Assurance"
              className="w-full h-full object-cover"
            />
          </div>

          {/* Exhibition Content Grid (5/7 Inspection Showcase) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center">

            {/* Left (5 cols): Structured Copy Block Constrained to max-w-xl */}
            <div className="lg:col-span-5 max-w-xl">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSlide}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                >
                  {currentSlide.subtitle && (
                    <span className="font-display text-xs tracking-[0.22em] uppercase text-stone-600 font-semibold mb-2 block">
                      {currentSlide.subtitle}
                    </span>
                  )}

                  <h3 className="font-display text-2xl sm:text-3xl lg:text-4xl font-normal text-stone-900 tracking-tight leading-tight mb-4">
                    {currentSlide.title}
                  </h3>

                  {currentSlide.intro && (
                    <p className="font-body text-sm sm:text-base text-stone-700 leading-relaxed font-normal mb-5">
                      {currentSlide.intro}
                    </p>
                  )}

                  {currentSlide.bullets.length > 0 && (
                    <div className="pt-1 space-y-3 mb-5">
                      {currentSlide.bullets.map((bullet, idx) => (
                        <div key={idx} className="flex items-start">
                          <span className="text-[#8A6518] font-semibold select-none mr-3">—</span>
                          <p className="font-body text-sm text-stone-700 leading-relaxed font-normal">
                            {bullet}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Direct Stewardship Contact Block (2-Row Graceful Wrap on Narrow Screens) */}
                  {(currentSlide.contact?.desk ||
                    currentSlide.contact?.phone ||
                    currentSlide.contact?.email ||
                    currentSlide.contact?.hours) && (
                    <div className="border-y border-stone-300 py-4 my-5 rounded-none shadow-none space-y-2.5">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                        <span className="font-display text-xs uppercase tracking-[0.18em] text-stone-900 font-semibold">
                          {currentSlide.contact.desk || 'Stewardship & Advisory Desk'}
                        </span>
                        {currentSlide.contact.hours && (
                          <span className="font-body text-xs text-stone-600 font-medium tracking-wide shrink-0">
                            {currentSlide.contact.hours}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-1.5 sm:gap-x-6 sm:gap-y-2 text-sm">
                        {currentSlide.contact.phone && (
                          <a
                            href={`tel:${currentSlide.contact.phone.replace(/[^+\d]/g, '')}`}
                            className="inline-flex items-center min-h-[44px] sm:min-h-[32px] font-semibold text-stone-900 hover:text-[#8A6518] transition-colors"
                          >
                            {currentSlide.contact.phone}
                          </a>
                        )}
                        {currentSlide.contact.email && (
                          <a
                            href={`mailto:${currentSlide.contact.email}`}
                            className="inline-flex items-center min-h-[44px] sm:min-h-[32px] font-medium text-stone-900 hover:text-[#8A6518] transition-colors underline underline-offset-4 decoration-stone-600 hover:decoration-[#8A6518] break-words"
                          >
                            {currentSlide.contact.email}
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                  {currentSlide.footnote && (
                    <p className="font-body text-xs text-stone-600 font-normal leading-relaxed">
                      {currentSlide.footnote}
                    </p>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Multi-Slide Controls & Indicators */}
              {careSlides.length > 1 && (
                <div className="mt-6 pt-5 border-t border-stone-200 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2" role="tablist" aria-label="Care slides">
                    {careSlides.map((slide, idx) => {
                      const isActive = activeSlide === idx
                      return (
                        <button
                          key={slide.id || idx}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          aria-label={`Select ${slide.tabName || slide.title}`}
                          onClick={() => setActiveSlide(idx)}
                          className="min-h-[44px] px-1 flex items-center cursor-pointer focus:outline-none"
                        >
                          <span
                            className={`block h-1.5 rounded-none transition-all duration-300 ${
                              isActive ? 'w-8 bg-[#8A6518]' : 'w-3 bg-stone-300 hover:bg-stone-600'
                            }`}
                          />
                        </button>
                      )
                    })}
                    <span className="ml-2 font-mono text-xs text-stone-600 font-medium">
                      {String(activeSlide + 1).padStart(2, '0')} / {String(careSlides.length).padStart(2, '0')}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveSlide((prev) => (prev - 1 + careSlides.length) % careSlides.length)
                      }
                      aria-label="Previous care slide"
                      className="min-w-[44px] min-h-[44px] border border-stone-300 flex items-center justify-center text-stone-900 hover:border-[#8A6518] hover:text-[#8A6518] transition-colors cursor-pointer rounded-none"
                    >
                      <ArrowLeft size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveSlide((prev) => (prev + 1) % careSlides.length)
                      }
                      aria-label="Next care slide"
                      className="min-w-[44px] min-h-[44px] border border-stone-300 flex items-center justify-center text-stone-900 hover:border-[#8A6518] hover:text-[#8A6518] transition-colors cursor-pointer rounded-none"
                    >
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Right (7 cols): Sharp Borderless Architectural Photography Frame */}
            <div className="lg:col-span-7">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-none bg-stone-200 border border-stone-300/70">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={activeSlide + (currentSlide.image || '')}
                    src={
                      currentSlide.image ||
                      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2000&q=85'
                    }
                    alt={currentSlide.title}
                    initial={{ opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full h-full object-cover"
                  />
                </AnimatePresence>
              </div>
            </div>

          </div>
        </div>
      </section>

    </div>
  )
}