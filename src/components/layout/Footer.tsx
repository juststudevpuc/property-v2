import { useMemo } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowUpRight, ArrowUp, MapPin, Mail, Clock } from 'lucide-react'
import { cn } from '@/lib/utils'
import { EDITORIAL_CONTAINER, EDITORIAL_SECTION } from '@/lib/layout'
import { useSiteSettings } from '@/context/SiteSettingsContext'
import footerTexture from '@/assets/footer-bronze-texture.png'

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
    links.push({ label: 'Terms & Conditions', href: '/terms' })
    return links
  }, [isCareersEnabled, isFeedbackEnabled])

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="relative overflow-hidden bg-[#120b08] text-greyon-sand border-t border-[#c4a35a]/25">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <img
          src={footerTexture}
          alt=""
          loading="lazy"
          decoding="async"
          className="size-full scale-125 object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-b from-[#120b08]/80 via-[#120b08]/75 to-[#120b08]/95" />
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