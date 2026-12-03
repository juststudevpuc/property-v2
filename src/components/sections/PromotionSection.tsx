import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { PROMOTIONS } from '@/data/promotions'
import { cn } from '@/lib/utils'
import { EDITORIAL_CONTAINER, EDITORIAL_SECTION } from '@/lib/layout'
import { ArrowRight } from 'lucide-react'

export default function PromotionSection() {
  const [activeSlide, setActiveSlide] = useState(0)
  const currentSlide = PROMOTIONS[activeSlide] || PROMOTIONS[0]

  return (
    <section
      className={`w-full bg-[#faf8f6] ${EDITORIAL_SECTION}`}
      aria-label="Featured Residences Showcase"
    >
      <div className={EDITORIAL_CONTAINER}>
        {/* ── Section Header Eyebrow ── */}
        <div className="flex items-center gap-3 mb-8 lg:mb-10">
          <span className="w-8 h-[1px] bg-[#8A6518]" />
          <span className="text-xs uppercase tracking-[0.25em] text-[#8A6518] font-semibold">
            FEATURED SANCTUARIES
          </span>
        </div>

        {/* ── 5/7 Architectural Catalog Showcase Card ── */}
        <div className="bg-white rounded-none border border-stone-300/80 overflow-hidden shadow-none grid grid-cols-1 lg:grid-cols-12">
          {/* Left Panel (5 cols): Structured Copy Constrained to max-w-xl */}
          <div className="w-full lg:col-span-5 p-6 sm:p-8 lg:p-10 xl:p-12 flex flex-col justify-between">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentSlide.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.45, ease: [0.165, 0.84, 0.44, 1] }}
                className="flex flex-col max-w-xl"
              >
                {/* Project Eyebrow */}
                <span className="text-xs uppercase tracking-[0.25em] text-[#8A6518] mb-3 font-semibold block">
                  {currentSlide.projectTitle}
                </span>

                {/* Headline in Deep Ink */}
                <h3 className="text-3xl sm:text-4xl lg:text-5xl font-normal text-stone-900 tracking-tight leading-[1.15] mb-5">
                  {currentSlide.headline}
                </h3>

                {/* Narrative Descriptions */}
                <div className="space-y-4 text-stone-700 font-normal leading-relaxed text-sm sm:text-base mb-8">
                  <p>{currentSlide.description1}</p>
                  {currentSlide.description2 && <p>{currentSlide.description2}</p>}
                </div>

                {/* Minimal Luxury CTA Button */}
                <div className="pt-2">
                  <Link
                    to={currentSlide.buttonUrl || '/contact'}
                    className="inline-flex items-center justify-center min-h-[44px] gap-3 px-8 py-3 rounded-none bg-greyon-primary hover:bg-greyon-primary-hover text-white text-xs sm:text-sm font-semibold tracking-wider uppercase transition-all duration-300 shadow-none hover:shadow-none active:scale-95 w-fit"
                  >
                    <span>{currentSlide.buttonText}</span>
                    <ArrowRight size={15} />
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Minimalist Slide Selector Dots with Accessible Touch Hit Area */}
            <div
              className="flex items-center gap-2 mt-8 pt-4 border-t border-stone-200/80"
              role="tablist"
              aria-label="Slide navigation"
            >
              <span className="text-xs uppercase tracking-widest text-stone-600 font-mono font-medium mr-2">
                0{activeSlide + 1} / 0{PROMOTIONS.length}
              </span>
              {PROMOTIONS.map((slide, idx) => {
                const isActive = idx === activeSlide
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Go to slide ${idx + 1}: ${slide.projectTitle}`}
                    onClick={() => setActiveSlide(idx)}
                    className="min-h-[44px] px-1.5 flex items-center cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[#8A6518]"
                  >
                    <span
                      className={cn(
                        'block h-1.5 rounded-none transition-all duration-300',
                        isActive
                          ? 'w-8 bg-[#8A6518]'
                          : 'w-2.5 bg-stone-300 hover:bg-stone-600'
                      )}
                    />
                  </button>
                )
              })}
            </div>
          </div>

          {/* Right Panel (7 cols): Commanding Architectural Photography */}
          <div className="relative w-full lg:col-span-7 aspect-[4/3] sm:aspect-[16/10] lg:aspect-auto lg:min-h-[480px] xl:min-h-[540px] overflow-hidden bg-[#1C1917] border-t lg:border-t-0 lg:border-l border-stone-300/80">
            <AnimatePresence mode="wait">
              <motion.img
                key={currentSlide.id}
                src={currentSlide.image}
                alt={currentSlide.projectTitle}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                transition={{ duration: 0.6, ease: [0.165, 0.84, 0.44, 1] }}
                className="w-full h-full object-cover object-center"
                loading="lazy"
              />
            </AnimatePresence>
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
          </div>
        </div>
      </div>
    </section>
  )
}
