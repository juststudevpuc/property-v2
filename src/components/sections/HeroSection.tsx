import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform, type Variants } from 'framer-motion'
import { ChevronDown, ArrowRight } from 'lucide-react'
import { EDITORIAL_CONTAINER, EDITORIAL_PAGE_OFFSET } from '@/lib/layout'

/* ─── Hero backdrop photographic canvas ─────────────────────── */
const HERO_IMAGE =
  'https://cdn.prod.website-files.com/692e90b31f7640dcffe64cf6/69cb84fac765898d37fb2206_The%20Creators%20HQ%20Home%20Banner_CIRA.webp'

/* ─── Text entrance animations ────────────────────────────── */
const containerVariant: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.16, delayChildren: 0.3 } },
}

const lineVariant: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.165, 0.84, 0.44, 1] },
  },
}

export default function HeroSection() {
  const ref = useRef<HTMLElement>(null)

  /* Parallax: image moves gently slower than scroll */
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  })
  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '20%'])

  return (
    <section
      ref={ref}
      className="relative min-h-[600px] h-[85vh] lg:h-[90vh] max-h-[960px] flex items-end overflow-hidden bg-[#1C1917]"
      aria-label="Hero — Explore Projects by Property Schneitec"
    >
      {/* ── Photographic Canvas with Parallax ── */}
      <motion.div
        className="absolute inset-0 w-full h-[115%] -top-[7.5%]"
        style={{ y: imageY }}
      >
        <img
          src={HERO_IMAGE}
          alt="Luxury detached residential estate"
          className="w-full h-full object-cover object-center"
          loading="eager"
          fetchPriority="high"
        />
      </motion.div>

      {/* ── Multi-Stop Gradient Scrims for Photographic Legibility ── */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/75 via-black/30 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/20" />
      </div>

      {/* ── Editorial Framing & Hero Content ── */}
      <div className={`relative z-10 ${EDITORIAL_CONTAINER} ${EDITORIAL_PAGE_OFFSET}`}>
        <motion.div
          className="max-w-3xl"
          variants={containerVariant}
          initial="hidden"
          animate="visible"
        >
          {/* Understated Architectural Eyebrow Tag */}
          <motion.div variants={lineVariant} className="flex items-center gap-3 mb-4 sm:mb-5">
            <span className="w-8 h-[1px] bg-[#D4AF37]" />
            <span className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] font-sans font-semibold">
              GREYON HOSPITALITY &amp; PRIVATE SANCTUARIES
            </span>
          </motion.div>

          {/* Understated Editorial Headline */}
          <motion.h1
            variants={lineVariant}
            className="text-3xl sm:text-5xl lg:text-6xl font-normal text-white tracking-tight leading-[1.12] mb-5 max-w-3xl"
          >
            Explore Projects by <br />
            <span className="font-serif italic text-[#FAF8F6] font-normal">
              Property Schneitec
            </span>
          </motion.h1>

          <motion.p
            variants={lineVariant}
            className="text-stone-200 text-sm sm:text-base md:text-lg font-normal max-w-xl leading-relaxed mb-8 sm:mb-10 text-pretty"
          >
            A curated portfolio of monolithic private residences and sky-high sanctuaries,
            harmonizing pure architectural geometry, noble stone, and genuine hospitality.
          </motion.p>

          {/* Minimal CTAs with monolithic sharp buttons */}
          <motion.div
            variants={lineVariant}
            className="flex flex-wrap items-center gap-4 sm:gap-6"
          >
            <Link
              to="/projects"
              className="inline-flex items-center justify-center min-h-[44px] gap-3 px-7 sm:px-8 py-3 rounded-none bg-greyon-primary hover:bg-greyon-primary-hover text-white transition-all duration-300 text-xs sm:text-sm uppercase tracking-wider font-medium shadow-none hover:shadow-none active:scale-95"
            >
              <span>Explore Residences</span>
              <ArrowRight size={15} />
            </Link>

            <Link
              to="/contact"
              className="inline-flex items-center justify-center min-h-[44px] gap-2 px-7 sm:px-8 py-3 rounded-none border border-white/50 text-white hover:bg-white/10 hover:border-white transition-all duration-300 text-xs sm:text-sm uppercase tracking-wider font-medium backdrop-blur-sm shadow-none"
            >
              <span>Inquire</span>
            </Link>

            {/* Scroll Indicator Cue */}
            <motion.div
              animate={{ y: [0, 5, 0] }}
              transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
              className="hidden md:flex items-center gap-2 text-stone-200 hover:text-white text-xs uppercase tracking-widest ml-4 transition-colors"
            >
              <span>Scroll</span>
              <ChevronDown size={18} />
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
