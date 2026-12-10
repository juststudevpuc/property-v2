import { useMemo } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowUpRight, ArrowUp, MapPin, Mail, Clock } from 'lucide-react'
import { cn } from '@/lib/utils'
import { EDITORIAL_CONTAINER, EDITORIAL_SECTION } from '@/lib/layout'
import { useSiteSettings } from '@/context/SiteSettingsContext'

interface FooterLink {
  label: string
  href: string
}

const EXPLORE_LINKS: FooterLink[] = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Projects', href: '/projects' },
  { label: 'Services', href: '/services' },
  { label: 'News', href: '/news' },
]

function isLinkActive(href: string, currentPath: string): boolean {
  if (href === '/') return currentPath === '/'
  const normalized = currentPath.replace(/\/$/, '')
  const target = href.replace(/\/$/, '')
  if (normalized === target) return true
  if (target !== '' && normalized.startsWith(target + '/')) return true
  if (target === '/projects' && normalized.startsWith('/project/')) return true
  return false
}

export default function Footer() {
  const location = useLocation()
  const { isCareersEnabled, isFeedbackEnabled } = useSiteSettings()
  const currentYear = new Date().getFullYear()

  const companyLinks = useMemo<FooterLink[]>(() => {
    const links: FooterLink[] = []
    if (isCareersEnabled) {
      links.push({ label: 'Careers', href: '/careers' })
    }
    if (isFeedbackEnabled) {
      links.push({ label: 'Guest Feedback', href: '/feedback' })
    }
    links.push({ label: 'Contact', href: '/contact' })
    links.push({ label: 'Terms & Privacy', href: '/terms' })
    return links
  }, [isCareersEnabled, isFeedbackEnabled])

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="relative overflow-hidden bg-[#120b08] text-greyon-sand border-t border-[#c4a35a]/25">
      {/* ── Abstract Dark Brown + Dynamic Neon Color Flow Poster Background ── */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        {/* Base deep espresso gradient */}
        <div className="absolute inset-0 bg-[linear-gradient(135deg,#120b08_0%,#261710_48%,#170e0a_100%)]" />

        {/* Dynamic Flow Orb 1: Neon Amber / Molten Gold */}
        <motion.div
          animate={{
            x: ['-8%', '12%', '-4%'],
            y: ['-10%', '14%', '-6%'],
            scale: [1, 1.18, 0.96],
          }}
          transition={{
            duration: 14,
            repeat: Infinity,
            repeatType: 'mirror',
            ease: 'easeInOut',
          }}
          className="absolute -top-28 -left-20 w-[440px] h-[440px] rounded-full opacity-45 blur-[110px] mix-blend-screen"
          style={{
            background:
              'radial-gradient(circle, rgba(255,176,59,0.95) 0%, rgba(232,93,4,0.6) 45%, rgba(18,11,8,0) 75%)',
          }}
        />

        {/* Dynamic Flow Orb 2: Neon Copper / Crimson Glow */}
        <motion.div
          animate={{
            x: ['10%', '-14%', '6%'],
            y: ['12%', '-10%', '8%'],
            scale: [1.05, 0.92, 1.2],
          }}
          transition={{
            duration: 17,
            repeat: Infinity,
            repeatType: 'mirror',
            ease: 'easeInOut',
          }}
          className="absolute -bottom-32 right-[-6%] w-[520px] h-[420px] rounded-full opacity-40 blur-[120px] mix-blend-screen"
          style={{
            background:
              'radial-gradient(circle, rgba(255,77,109,0.85) 0%, rgba(217,119,6,0.55) 48%, rgba(18,11,8,0) 76%)',
          }}
        />

        {/* Dynamic Flow Orb 3: Electric Teal / Cyan Accent Ribbon */}
        <motion.div
          animate={{
            x: ['-12%', '16%', '-6%'],
            y: ['8%', '-14%', '4%'],
            rotate: [0, 25, -15],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            repeatType: 'mirror',
            ease: 'easeInOut',
          }}
          className="absolute top-1/4 left-1/3 w-[480px] h-[280px] rounded-full opacity-25 blur-[115px] mix-blend-screen"
          style={{
            background:
              'radial-gradient(ellipse, rgba(0,245,212,0.8) 0%, rgba(196,163,90,0.45) 50%, rgba(18,11,8,0) 78%)',
          }}
        />

        {/* Poster-Style Abstract Neon Flow Wave Lines */}
        <svg
          viewBox="0 0 1440 420"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full opacity-40 mix-blend-screen"
        >
          <defs>
            <linearGradient id="footer-neon-wave-1" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ff9f1c" stopOpacity="0" />
              <stop offset="30%" stopColor="#ffbe0b" stopOpacity="0.9" />
              <stop offset="65%" stopColor="#ff4d6d" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#00f5d4" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="footer-neon-wave-2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#00f5d4" stopOpacity="0" />
              <stop offset="40%" stopColor="#c4a35a" stopOpacity="0.8" />
              <stop offset="75%" stopColor="#fb5607" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#120b08" stopOpacity="0" />
            </linearGradient>
          </defs>

          <path
            d="M-80,310 C220,160 460,390 780,220 C1040,80 1240,260 1520,140"
            fill="none"
            stroke="url(#footer-neon-wave-1)"
            strokeWidth="2.2"
          />
          <path
            d="M-60,360 C280,220 520,420 860,265 C1120,145 1300,310 1520,210"
            fill="none"
            stroke="url(#footer-neon-wave-2)"
            strokeWidth="1.4"
            opacity="0.75"
          />
        </svg>

        {/* Subtle Architectural Dot Texture & Dark Contrast Scrim */}
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'radial-gradient(rgba(250,248,246,0.9) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d0705]/85 via-[#120b08]/35 to-[#0d0705]/65" />
      </div>

      {/* ── Main Content Grid (Aligned to Editorial Sightlines) ────── */}
      <div className={cn('relative z-10', EDITORIAL_CONTAINER, EDITORIAL_SECTION)}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12">
          {/* Column 1: Brand Identity & CTA (4 cols on desktop) */}
          <div className="md:col-span-2 lg:col-span-4 space-y-5">
            <Link
              to="/"
              aria-label="Schneitec Property — Home"
              className="inline-flex flex-col tracking-wider select-none text-white hover:text-[#E5C158] transition-colors"
            >
              <span className="text-lg lg:text-xl font-semibold tracking-[0.2em] uppercase leading-none">
                Schneitec
              </span>
              <span className="text-[10px] tracking-[0.4em] uppercase opacity-90 mt-1">
                Property
              </span>
            </Link>

            <p className="text-xs sm:text-sm font-body text-stone-200 font-normal leading-relaxed max-w-sm">
              Architectural residences and long-term asset stewardship crafted for quiet
              contemporary living in Phnom Penh, Cambodia.
            </p>

            <div className="pt-1">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 min-h-[44px] text-xs font-semibold tracking-widest uppercase px-5 py-2.5 bg-white/10 backdrop-blur-sm border border-[#D4AF37] text-[#FAF8F6] hover:bg-[#D4AF37] hover:text-[#1C1917] rounded-none transition-colors"
              >
                <span>Private Inquiry</span>
                <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>

          {/* Column 2 & 3 Wrapper: Side-by-side 2-col grid on Mobile, separate cols on lg */}
          <div className="grid grid-cols-2 gap-6 lg:gap-10 md:col-span-1 lg:col-span-5 lg:grid-cols-2">
            {/* Explore */}
            <div className="space-y-4">
              <h3 className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#D4AF37] font-semibold">
                Explore
              </h3>
              <ul className="space-y-1.5 list-none m-0 p-0">
                {EXPLORE_LINKS.map((item) => {
                  const active = isLinkActive(item.href, location.pathname)
                  return (
                    <li key={item.href}>
                      <Link
                        to={item.href}
                        className={cn(
                          'text-xs sm:text-sm tracking-wide transition-colors inline-flex items-center min-h-[36px] sm:min-h-0 py-1 gap-1.5',
                          active
                            ? 'text-[#E5C158] font-semibold underline underline-offset-4 decoration-[#D4AF37]'
                            : 'text-stone-200 font-normal hover:text-[#E5C158]'
                        )}
                      >
                        {item.label}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>

            {/* Company & Dynamic Links */}
            <div className="space-y-4">
              <h3 className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#D4AF37] font-semibold">
                Company
              </h3>
              <ul className="space-y-1.5 list-none m-0 p-0">
                {companyLinks.map((item) => {
                  const active = isLinkActive(item.href, location.pathname)
                  return (
                    <li key={item.href}>
                      <Link
                        to={item.href}
                        className={cn(
                          'text-xs sm:text-sm tracking-wide transition-colors inline-flex items-center min-h-[36px] sm:min-h-0 py-1 gap-1.5',
                          active
                            ? 'text-[#E5C158] font-semibold underline underline-offset-4 decoration-[#D4AF37]'
                            : 'text-stone-200 font-normal hover:text-[#E5C158]'
                        )}
                      >
                        {item.label}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>

          {/* Column 4: Phnom Penh Office Details (3 cols on desktop) */}
          <div className="md:col-span-1 lg:col-span-3 space-y-4">
            <h3 className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#D4AF37] font-semibold">
              Phnom Penh Office
            </h3>

            <ul className="space-y-3 text-xs sm:text-sm font-body text-stone-200 font-normal list-none m-0 p-0">
              <li className="flex items-start gap-2.5">
                <MapPin size={15} className="text-[#D4AF37] mt-0.5 shrink-0" />
                <span className="leading-relaxed">
                  Phnom Penh, Kingdom of Cambodia
                </span>
              </li>

              <li className="flex items-center gap-2.5">
                <Mail size={15} className="text-[#D4AF37] shrink-0" />
                <a
                  href="mailto:info@schneitecproperty.com"
                  className="hover:text-[#E5C158] transition-colors break-all"
                >
                  info@schneitecproperty.com
                </a>
              </li>

              <li className="flex items-center gap-2.5">
                <Clock size={15} className="text-[#D4AF37] shrink-0" />
                <span>Mon – Sat · 08:30 – 17:30</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* ── Bottom Utility Bar ────────────────────────────────────── */}
      <div className="relative z-10 border-t border-white/15 bg-black/25 backdrop-blur-xs">
        <div className={cn(EDITORIAL_CONTAINER, 'py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono tracking-wider text-stone-200')}>
          <p className="text-center sm:text-left">
            &copy; {currentYear} SCHNEITEC PROPERTY. ALL RIGHTS RESERVED.
          </p>

          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="inline-flex items-center justify-center min-h-[44px] px-2 gap-1.5 uppercase text-stone-100 hover:text-[#E5C158] font-medium transition-colors cursor-pointer"
            >
              <span>Top</span>
              <ArrowUp size={13} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}