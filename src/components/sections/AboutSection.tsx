import { motion } from 'framer-motion'
import { EDITORIAL_CONTAINER, EDITORIAL_SECTION } from '@/lib/layout'

export default function AboutSection() {
  return (
    <section
      className={`relative bg-[#faf8f6] ${EDITORIAL_SECTION} overflow-hidden`}
      aria-label="About Schneitec Property"
    >
      <div className={`${EDITORIAL_CONTAINER} relative z-10`}>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.8, ease: [0.165, 0.84, 0.44, 1] }}
          className="w-full"
        >
          {/* ── Top 5/7 Asymmetric Editorial Block ── */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 xl:gap-12 items-start mb-10 lg:mb-12">
            {/* Left (5 cols): Eyebrow + Pull-Quote Constrained for Effortless Scan */}
            <div className="lg:col-span-5 max-w-xl">
              <div className="flex items-center gap-3 mb-4">
                <span className="w-8 h-[1px] bg-[#8A6518]" />
                <span className="text-xs uppercase tracking-[0.25em] text-[#8A6518] font-sans font-semibold">
                  PHILOSOPHY OF ARCHITECTURE &amp; LIVING
                </span>
              </div>

              <blockquote className="font-serif italic text-2xl sm:text-3xl lg:text-4xl text-stone-900 font-normal leading-[1.3] tracking-tight">
                “True luxury is not defined by excess, but by the quiet harmony of natural light,
                monolithic stone, and spaces designed to nurture the human spirit with genuine
                warmth.”
              </blockquote>
            </div>

            {/* Right (7 cols): Balanced Two-Column Narrative */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6 lg:gap-10 text-stone-700 leading-relaxed font-normal text-base">
              <p className="max-w-xl">
                Established since 2015, Schneitec Property dedicates itself to redefining modern
                living. Guided by a customer-first philosophy, we craft residences that marry
                architectural purity, functional clarity, and human connection—delivering homes
                that elevate everyday life.
              </p>
              <p className="max-w-xl">
                By rejecting repetitive formulas, each project is sculpted as a bespoke habitat
                centered on spatial wellness, enduring materiality, and multi-generational legacy
                across Bangkok &amp; Phnom Penh.
              </p>
            </div>
          </div>

          {/* ── Thin Horizontal Stone Divider Bar with Milestone Numbers ── */}
          <div className="border-t border-b border-stone-300/80 py-8 lg:py-10 my-8 lg:my-10">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-10">
              <div className="border-l-2 border-[#8A6518] pl-4 sm:pl-5">
                <span className="block text-2xl sm:text-3xl lg:text-4xl font-normal text-stone-900 tracking-tight">
                  2015
                </span>
                <span className="block text-xs uppercase tracking-[0.2em] text-[#8A6518] mt-1 font-semibold">
                  Established
                </span>
                <p className="text-xs sm:text-sm text-stone-600 mt-1.5 font-normal leading-relaxed">
                  A decade of purposeful architectural craftsmanship.
                </p>
              </div>

              <div className="border-l-2 border-[#8A6518] pl-4 sm:pl-5">
                <span className="block text-2xl sm:text-3xl lg:text-4xl font-normal text-stone-900 tracking-tight">
                  100%
                </span>
                <span className="block text-xs uppercase tracking-[0.2em] text-[#8A6518] mt-1 font-semibold">
                  Noble Stone
                </span>
                <p className="text-xs sm:text-sm text-stone-600 mt-1.5 font-normal leading-relaxed">
                  Hand-selected Italian marble and acoustic detailing.
                </p>
              </div>

              <div className="border-l-2 border-[#8A6518] pl-4 sm:pl-5">
                <span className="block text-2xl sm:text-3xl lg:text-4xl font-normal text-stone-900 tracking-tight">
                  10–12
                </span>
                <span className="block text-xs uppercase tracking-[0.2em] text-[#8A6518] mt-1 font-semibold">
                  Private Enclaves
                </span>
                <p className="text-xs sm:text-sm text-stone-600 mt-1.5 font-normal leading-relaxed">
                  Strictly limited collections for acoustic serenity.
                </p>
              </div>

              <div className="border-l-2 border-[#8A6518] pl-4 sm:pl-5">
                <span className="block text-2xl sm:text-3xl lg:text-4xl font-normal text-stone-900 tracking-tight">
                  24/7
                </span>
                <span className="block text-xs uppercase tracking-[0.2em] text-[#8A6518] mt-1 font-semibold">
                  Warm Hospitality
                </span>
                <p className="text-xs sm:text-sm text-stone-600 mt-1.5 font-normal leading-relaxed">
                  Discreet concierges catering to residential wellness.
                </p>
              </div>
            </div>
          </div>

          {/* ── Sign-off ── */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <p className="text-xs sm:text-sm font-semibold tracking-[0.2em] uppercase text-stone-900">
              Creators for Space — Curated for Life.
            </p>
            <span className="text-xs tracking-widest uppercase text-[#8A6518] font-semibold font-sans">
              GREYON MANIFESTO
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
