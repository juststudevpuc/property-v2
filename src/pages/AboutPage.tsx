import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight, Gem, Layers, Leaf, Users } from 'lucide-react'
import { EDITORIAL_CONTAINER, EDITORIAL_SECTION } from '@/lib/layout'

/* ─── Hero Tabbed Monograph Data ──────────────────────────── */
interface AboutTab {
  id: string
  index: string
  label: string
  title: string
  subtitle: string
  image: string
  description: [string, string]
}

const ABOUT_TABS: AboutTab[] = [
  {
    id: 'about',
    index: '1',
    label: 'About Us',
    subtitle: 'The Architectural Thesis',
    title: 'Crafting Habitats Where Architecture Meets The Human Soul',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2000&q=85',
    description: [
      'Established to redefine modern sanctuary living, Schneitec Property dedicates itself to architectural purity. With a resident-first philosophy, we craft spaces that balance quiet innovation with timeless human connection.',
      'We reject repetitive development formulas to champion bespoke spaces centered on spatial clarity, acoustic calm, and enduring architectural distinction.',
    ],
  },
  {
    id: 'vision',
    index: '2',
    label: 'Vision',
    subtitle: 'Future Habitat',
    title: 'Pioneering Human-Centric Architectural Wellness',
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=2000&q=85',
    description: [
      'Our vision is to set the benchmark for modern luxury living across Southeast Asia, delivering residences that transcend utilitarian structures to become timeless works of living art.',
      'We envision environments where high-performance engineering harmonizes with natural elements—cultivating sanctuaries that nurture clarity, calm, and multi-generational connection.',
    ],
  },
  {
    id: 'mission',
    index: '3',
    label: 'Mission',
    subtitle: 'Enduring Purpose',
    title: 'Transforming Cities Through Purpose and Emotion',
    image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=2000&q=85',
    description: [
      'To challenge the commodification of urban development by ensuring every square meter possesses intentional purpose, emotional resonance, and sustainable integrity.',
      'We partner with world-renowned master planners and craftsmen to deliver homes characterized by meticulous detailing, noble materials, and enduring investment value.',
    ],
  },
  {
    id: 'culture',
    index: '4',
    label: 'Culture',
    subtitle: 'Studio Ethos',
    title: 'An Obsession with Craft, Detail, and Integrity',
    image: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=2000&q=85',
    description: [
      'Our culture thrives on collaborative boldness, spatial curiosity, and an uncompromising commitment to architectural perfection at every stage of development.',
      'Every member of our team is guided by empathy and craft—listening intently to how people aspire to live and translating those dreams into inspiring physical reality.',
    ],
  },
]

/* ─── Core Values Data ───────────────────────────────────── */
const VALUES = [
  {
    icon: Gem,
    title: 'Authentic Craftsmanship',
    description:
      'We curate raw, noble materials—hand-selected marbles, solid natural timber, and tactile stone—that develop a graceful patina over time.',
  },
  {
    icon: Layers,
    title: 'Bespoke Individuality',
    description:
      'No two developments share the same blueprint. Every residence is an original architectural thesis responding to its specific urban setting.',
  },
  {
    icon: Leaf,
    title: 'Ecological Intelligence',
    description:
      'Integrating natural cross-ventilation, microclimate courtyards, and smart energy grids to minimize environmental footprints sustainably.',
  },
  {
    icon: Users,
    title: 'Multi-Generational Vision',
    description:
      'Our spaces are conceived as lasting legacies, offering enduring functional flexibility for families across multiple life chapters.',
  },
]

/* ─── Timeline / Heritage Data ───────────────────────────── */
const TIMELINE_EVENTS = [
  {
    year: '2015',
    title: 'Foundation of Schneitec Property',
    description:
      'Founded with a radical design mandate: rejecting repetitive developer formulas to champion tailored architectural spaces centered on human wellness.',
  },
  {
    year: '2018',
    title: 'Skyline Landmark Award',
    description:
      'Unveiled our premier high-rise residential tower, earning international critical acclaim for elevating high-density vertical living into an art form.',
  },
  {
    year: '2021',
    title: 'Urban Sanctuary Initiative',
    description:
      'Pioneered human-scale communal living, setting new benchmarks for integrated biophilic design and private residential gardens.',
  },
  {
    year: '2024',
    title: 'Curva Private Residences',
    description:
      'Engineered an ultra-exclusive boutique sanctuary showcasing fluid curved stone facades and private botanical courtyard lift entries.',
  },
  {
    year: '2026',
    title: 'Flagship Estate Collection',
    description:
      'Introduced our crown jewel: ultra-luxury private detached estates designed for generational wealth preservation and architectural permanence.',
  },
]

export default function AboutPage() {
  const [activeTab, setActiveTab] = useState<string>('about')
  const currentTab = ABOUT_TABS.find((t) => t.id === activeTab) || ABOUT_TABS[0]

  return (
    <div className="min-h-screen bg-greyon-cream text-greyon-ink selection:bg-greyon-gold/20 selection:text-greyon-ink">
      {/* ── 1. Interactive Monograph Hero ──────────────────────── */}
      <section className="relative min-h-[560px] h-auto pt-[clamp(96px,8vw,128px)] pb-[clamp(48px,6vw,112px)] md:min-h-[620px] lg:min-h-[92vh] w-full flex items-center bg-greyon-dark">
        {/* Photographic Canvas with Subtle Zoom on Switch */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <AnimatePresence mode="wait">
            <motion.img
              key={currentTab.id}
              src={currentTab.image}
              alt={currentTab.title}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="w-full h-full object-cover"
            />
          </AnimatePresence>

          {/* Ambient Overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/65 to-black/45" />
        </div>

        {/* Hero Grid Container */}
        <div className={`relative z-10 ${EDITORIAL_CONTAINER}`}>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-end">
            {/* Mobile (< 768px): Compact Horizontal Directory Nav Strip */}
            <div className="md:hidden">
              <span className="block font-display text-[11px] tracking-[0.25em] uppercase text-[#E5C158] mb-3">
                Directory / Overview
              </span>
              <div
                role="tablist"
                aria-label="Directory Overview"
                className="flex items-center gap-5 overflow-x-auto overflow-y-hidden no-scrollbar [scrollbar-width:none] [&::-webkit-scrollbar]:hidden border-b border-white/15 pb-3"
              >
                {ABOUT_TABS.map((tab) => {
                  const isActive = activeTab === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveTab(tab.id)}
                      className={`shrink-0 whitespace-nowrap font-display text-sm tracking-wide pt-2.5 pb-3 -mb-[13px] border-b-2 transition-colors duration-200 focus:outline-none cursor-pointer ${
                        isActive
                          ? 'text-[#E5C158] font-medium border-[#E5C158]'
                          : 'text-stone-300 border-transparent hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Tablet & Desktop (md+): Vertical Directory Column */}
            <div className="hidden md:flex md:col-span-4 lg:col-span-3 flex-col space-y-1.5 border-l border-white/20">
              <span className="font-display text-[11px] tracking-[0.25em] uppercase text-[#E5C158] pl-4 mb-3">
                Directory / Overview
              </span>

              {ABOUT_TABS.map((tab) => {
                const isActive = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`group relative flex items-center text-left py-2 min-h-[44px] pl-4 -ml-px border-l-2 transition-all duration-300 focus:outline-none cursor-pointer ${
                      isActive
                        ? 'border-[#E5C158]'
                        : 'border-transparent hover:border-white/40'
                    }`}
                  >
                    <span
                      className={`font-display text-xl lg:text-2xl tracking-tight transition-all duration-300 ${
                        isActive
                          ? 'text-white font-normal translate-x-1'
                          : 'text-stone-300 font-light group-hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Right Column: Editorial Focus Block */}
            <div className="md:col-span-8 lg:col-span-9">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentTab.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="max-w-2xl"
                >
                  <p className="font-display text-xs tracking-[0.25em] uppercase text-[#E5C158] mb-3">
                    {currentTab.subtitle}
                  </p>
                  <h1 className="font-display text-3xl sm:text-4xl md:text-4xl lg:text-5xl font-light text-white tracking-tight leading-[1.15] mb-5 sm:mb-6">
                    {currentTab.title}
                  </h1>
                  <div className="space-y-4 font-body text-sm sm:text-base lg:text-lg text-stone-200 lg:text-greyon-sand/90 font-normal lg:font-light leading-relaxed">
                    <p>{currentTab.description[0]}</p>
                    <p className="text-stone-200 lg:text-white/70">{currentTab.description[1]}</p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. Core Architectural Values ───────────────────────── */}
      <section className={EDITORIAL_SECTION}>
        <div className={EDITORIAL_CONTAINER}>
          {/* Section Header */}
          <div className="max-w-xl mb-8 sm:mb-10 lg:mb-14">
            <span className="font-display text-xs tracking-[0.25em] uppercase font-medium text-stone-600">
              Design Principles
            </span>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-light tracking-tight text-stone-900">
              Quiet Luxury Grounded in Noble Materiality
            </h2>
          </div>

          {/* 4-Column Editorial Pillars Grid */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-4 lg:gap-8">
            {VALUES.map((val, idx) => {
              const Icon = val.icon
              return (
                <article
                  key={idx}
                  className="group/card relative flex flex-col border border-stone-200/90 bg-white/80 p-5 sm:p-6 lg:border-0 lg:border-t lg:border-stone-200 lg:bg-transparent lg:px-0 lg:pt-6 lg:pb-6 rounded-none transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] lg:hover:-translate-y-1.5 lg:hover:border-[#8A6518]"
                >
                  <div className="flex items-center gap-3 mb-2.5 lg:block lg:mb-0">
                    <Icon className="w-5 h-5 shrink-0 stroke-[1.5] text-[#8A6518] lg:mb-8 transition-transform duration-300 group-hover/card:scale-110" />
                    <h3 className="font-display text-lg font-medium text-stone-900 lg:mb-3">
                      {val.title}
                    </h3>
                  </div>
                  <p className="font-body text-sm text-stone-700 font-normal leading-relaxed">
                    {val.description}
                  </p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── 3. Chronological Heritage / Milestones ─────────────── */}
      <section className={EDITORIAL_SECTION}>
        <div className={EDITORIAL_CONTAINER}>
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-12 lg:mb-14 pb-4">
            <div>
              <span className="font-display text-xs tracking-[0.25em] uppercase font-medium text-stone-600">
                Monograph Archive
              </span>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-light tracking-tight text-stone-900">
                A Decade of Spatial Innovation
              </h2>
            </div>
            <Link
              to="/projects"
              className="mt-6 md:mt-0 inline-flex items-center space-x-2 min-h-[44px] font-display text-xs tracking-widest uppercase font-medium text-stone-600 hover:text-[#8A6518] transition-colors duration-200 group"
            >
              <span>Explore Portfolio</span>
              <ArrowRight className="w-4 h-4 stroke-[1.5] transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>

          {/* Clean Editorial Timeline Strip */}
          <div className="divide-y divide-stone-200">
            {TIMELINE_EVENTS.map((event, idx) => (
              <div
                key={idx}
                className="py-6 sm:py-8 lg:py-10 grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4 md:gap-6 items-baseline group"
              >
                <div className="md:col-span-3">
                  <span className="font-display text-3xl md:text-4xl font-normal tracking-tight text-stone-600 group-hover:text-stone-900 transition-colors duration-300">
                    {event.year}
                  </span>
                </div>
                <div className="md:col-span-4">
                  <h3 className="font-display text-lg font-medium text-stone-900">
                    {event.title}
                  </h3>
                </div>
                <div className="md:col-span-5">
                  <p className="font-body text-sm text-stone-700 leading-relaxed font-normal">
                    {event.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}