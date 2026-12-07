import { useState, useEffect, useRef, useMemo } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence, type Variants } from 'framer-motion'
import { X, Menu, ChevronDown, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { EDITORIAL_CONTAINER } from '@/lib/layout'
import { useSiteSettings } from '@/context/SiteSettingsContext'
import {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuTrigger,
  NavigationMenuContent,
  NavigationMenuLink,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu'

/* ─── Navigation Data Structure ───────────────────────────── */
interface NavSubItem {
  title?: string
  label?: string
  href: string
  description: string
}

interface NavGroup {
  label: string
  href?: string
  description?: string
  items?: NavSubItem[]
}

const BASE_NAV_GROUPS: NavGroup[] = [
  { label: 'About', href: '/about', description: 'Our heritage, philosophy, and leadership' },
  { label: 'Projects', href: '/projects', description: 'Flagship residential developments' },
  { label: 'Services', href: '/services', description: 'Asset stewardship and architectural care' },
  { label: 'News', href: '/news', description: 'Updates and construction milestones' },
]

// On medium (tablet) screens, show all links inline when total <= 5;
// otherwise keep the first 4 inline and move the rest into "More".
const MEDIUM_MAX_INLINE_WITHOUT_OVERFLOW = 5
const MEDIUM_PRIMARY_COUNT = 4

function isPathActive(href: string, currentPath: string): boolean {
  const normalized = currentPath.replace(/\/$/, '') || '/'
  const itemNorm = href.replace(/\/$/, '') || '/'
  if (itemNorm === '/') return normalized === '/'
  if (normalized === itemNorm) return true
  if (normalized.startsWith(itemNorm + '/')) return true
  if (itemNorm === '/projects' && normalized.startsWith('/project/')) return true
  return false
}

const NAV_THEME = {
  light: {
    linkDefault: 'text-stone-700 hover:text-[#705010]',
    linkActive: 'text-[#8A6518] font-semibold',
    triggerDefault:
      'text-stone-700 hover:text-[#705010] data-[state=open]:text-[#705010]',
    indicator: 'bg-[#8A6518]',
    ctaDefault:
      'border border-stone-700 text-stone-700 hover:border-[#8A6518] hover:text-[#8A6518]',
    ctaActive:
      'border border-[#8A6518] text-[#8A6518] bg-[#8A6518]/8 font-semibold hover:border-[#705010] hover:text-[#705010]',
  },
  dark: {
    linkDefault: 'text-greyon-sand hover:text-[#F0D27F]',
    linkActive: 'text-[#E5C158] font-semibold',
    triggerDefault:
      'text-greyon-sand hover:text-[#F0D27F] data-[state=open]:text-[#F0D27F]',
    indicator: 'bg-[#E5C158]',
    ctaDefault:
      'border border-white/80 text-white hover:border-[#F0D27F] hover:text-[#F0D27F]',
    ctaActive:
      'border border-[#E5C158] text-[#E5C158] bg-[#E5C158]/10 font-semibold hover:border-[#F0D27F] hover:text-[#F0D27F]',
  },
} as const

function isGroupActive(group: NavGroup, currentPath: string): boolean {
  if (group.href) return isPathActive(group.href, currentPath)
  if (!group.items) return false
  return group.items.some((item) => isPathActive(item.href, currentPath))
}

/* ─── Logo Component ─────────────────────────────────────── */
function CreatorsLogo({ className }: { className?: string }) {
  return (
    <div className={cn('flex flex-col tracking-wider select-none shrink-0', className)}>
      <span className="text-base md:text-lg lg:text-xl font-semibold tracking-[0.18em] lg:tracking-[0.2em] uppercase leading-none text-current">
        Schneitec
      </span>
      <span className="text-[9px] md:text-[10px] tracking-[0.35em] lg:tracking-[0.4em] uppercase opacity-75 mt-0.5 text-current">
        Property
      </span>
    </div>
  )
}

/* ─── Mobile Overlay Menu Variants ────────────────────────── */
const mobileMenuVariants: Variants = {
  hidden: { opacity: 0, x: '100%' },
  visible: { opacity: 1, x: '0%', transition: { duration: 0.4, ease: [0.165, 0.84, 0.44, 1] } },
  exit: { opacity: 0, x: '100%', transition: { duration: 0.3, ease: 'easeIn' } },
}

const linkStagger: Variants = {
  visible: { transition: { staggerChildren: 0.05, delayChildren: 0.1 } },
}

const linkVariant: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
}

/* ─── Navbar ─────────────────────────────────────────────── */
export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [isVisible, setIsVisible] = useState(true)
  const lastScrollY = useRef(0)
  const location = useLocation()
  const { isCareersEnabled, isFeedbackEnabled } = useSiteSettings()

  const navGroups = useMemo<NavGroup[]>(() => {
    const groups: NavGroup[] = [...BASE_NAV_GROUPS]
    if (isCareersEnabled) {
      groups.push({
        label: 'Careers',
        href: '/careers',
        description: 'Open appointments in Phnom Penh',
      })
    }
    if (isFeedbackEnabled) {
      groups.push({
        label: 'Guest Feedback',
        href: '/feedback',
        description: 'Owner and guest reflections',
      })
    }
    return groups
  }, [isCareersEnabled, isFeedbackEnabled])

  // Full list including Home for dynamic Medium (tablet) splitting
  const allNavItems = useMemo<NavGroup[]>(
    () => [{ label: 'Home', href: '/' }, ...navGroups],
    [navGroups]
  )

  const { mediumPrimaryItems, mediumOverflowItems } = useMemo(() => {
    if (allNavItems.length <= MEDIUM_MAX_INLINE_WITHOUT_OVERFLOW) {
      return { mediumPrimaryItems: allNavItems, mediumOverflowItems: [] as NavGroup[] }
    }
    return {
      mediumPrimaryItems: allNavItems.slice(0, MEDIUM_PRIMARY_COUNT),
      mediumOverflowItems: allNavItems.slice(MEDIUM_PRIMARY_COUNT),
    }
  }, [allNavItems])

  const isOverflowActive = useMemo(
    () => mediumOverflowItems.some((item) => isGroupActive(item, location.pathname)),
    [mediumOverflowItems, location.pathname]
  )

  // Detect whether current route or page has a light/white background
  const isWhiteRoute =
    [
      '/news',
      '/projects',
      '/contact',
      '/offers',
      '/hotels',
      '/media',
      '/terms',
      '/booking',
      '/careers',
      '/feedback',
    ].includes(location.pathname.replace(/\/$/, '')) ||
    location.pathname.startsWith('/news/') ||
    location.pathname.startsWith('/hotels') ||
    location.pathname.startsWith('/projects/') ||
    location.pathname.startsWith('/project/') ||
    location.pathname.startsWith('/media') ||
    location.pathname.startsWith('/terms') ||
    location.pathname.startsWith('/booking') ||
    location.pathname.startsWith('/careers') ||
    location.pathname.startsWith('/feedback')

  const [hasWhiteBg, setHasWhiteBg] = useState(false)
  const [prevPath, setPrevPath] = useState(location.pathname)

  if (prevPath !== location.pathname) {
    setPrevPath(location.pathname)
    setIsMenuOpen(false)
  }

  useEffect(() => {
    if (isWhiteRoute) return

    const mainEl = document.querySelector('main')
    const firstChild = mainEl?.firstElementChild
    const isBgWhite = Boolean(
      firstChild?.classList.contains('bg-white') || mainEl?.classList.contains('bg-white')
    )
    setHasWhiteBg(isBgWhite)
  }, [location.pathname, isWhiteRoute])

  const isLight = isWhiteRoute || hasWhiteBg
  const theme = isLight ? NAV_THEME.light : NAV_THEME.dark
  const isContactActive = isPathActive('/contact', location.pathname)

  // Scroll morphing & smart hide/show
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY

      setIsScrolled(currentScrollY > 20)

      if (isMenuOpen || currentScrollY <= 20) {
        setIsVisible(true)
      } else if (currentScrollY > lastScrollY.current && currentScrollY > 100) {
        setIsVisible(false)
      } else if (currentScrollY < lastScrollY.current) {
        setIsVisible(true)
      }

      lastScrollY.current = currentScrollY
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [isMenuOpen])

  // Lock body scroll, handle Escape key, and auto-close drawer when resizing to tablet/desktop
  useEffect(() => {
    if (!isMenuOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMenuOpen(false)
    }

    const handleResize = () => {
      if (window.innerWidth >= 768) setIsMenuOpen(false)
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('resize', handleResize)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('resize', handleResize)
    }
  }, [isMenuOpen])

  /* ─── Shared Desktop/Medium Item Renderer ────────────────── */
  const renderDesktopNavItem = (group: NavGroup, compact = false) => {
    if (group.href) {
      const isDirectActive = isPathActive(group.href, location.pathname)

      return (
        <NavigationMenuItem key={group.label}>
          <NavigationMenuLink asChild>
            <Link
              to={group.href}
              aria-current={isDirectActive ? 'page' : undefined}
              className={cn(
                navigationMenuTriggerStyle(),
                'relative whitespace-nowrap transition-colors duration-200 cursor-pointer select-none',
                compact ? 'py-2 px-2.5 text-xs' : 'py-2 px-2.5 xl:px-3.5 text-xs xl:text-sm',
                isDirectActive ? theme.linkActive : theme.linkDefault
              )}
            >
              {group.label}
              {isDirectActive && (
                <span
                  aria-hidden="true"
                  className={cn(
                    'pointer-events-none absolute bottom-0.5 h-[2px]',
                    compact ? 'inset-x-2.5' : 'inset-x-2.5 xl:inset-x-3.5',
                    theme.indicator
                  )}
                />
              )}
            </Link>
          </NavigationMenuLink>
        </NavigationMenuItem>
      )
    }

    const isActive = isGroupActive(group, location.pathname)
    let dropdownClasses =
      '!absolute top-full left-0 mt-2 w-[320px] rounded-none border border-stone-200/80 bg-[#faf8f6] p-5 shadow-none'
    if (group.label.toLowerCase() === 'hotels & stays') {
      dropdownClasses =
        '!absolute top-full left-1/2 -translate-x-1/2 mt-2 w-[340px] rounded-none border border-stone-200/80 bg-[#faf8f6] p-5 shadow-none'
    } else if (group.label.toLowerCase() === 'news') {
      dropdownClasses =
        '!absolute top-full right-0 mt-2 w-[320px] rounded-none border border-stone-200/80 bg-[#faf8f6] p-5 shadow-none'
    }

    return (
      <NavigationMenuItem key={group.label} className="relative">
        <NavigationMenuTrigger
          className={cn(
            'relative whitespace-nowrap transition-colors duration-200 cursor-pointer select-none',
            compact ? 'py-2 px-2.5 text-xs' : 'py-2 px-2.5 xl:px-3.5 text-xs xl:text-sm',
            isActive ? theme.linkActive : theme.triggerDefault
          )}
        >
          {group.label}
          {isActive && (
            <span
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute bottom-0.5 h-[2px]',
                compact ? 'inset-x-2.5' : 'inset-x-2.5 xl:inset-x-3.5',
                theme.indicator
              )}
            />
          )}
        </NavigationMenuTrigger>
        <NavigationMenuContent className={dropdownClasses}>
          <ul className="w-full divide-y divide-stone-200/60 list-none m-0 p-0">
            {group.items?.map((item) => {
              const isItemActive = isPathActive(item.href, location.pathname)

              return (
                <li key={item.href}>
                  <NavigationMenuLink asChild>
                    <Link
                      to={item.href}
                      aria-current={isItemActive ? 'page' : undefined}
                      className="group/navitem block py-3.5 first:pt-0 last:pb-0 text-left transition-colors duration-200"
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={cn(
                            'text-xs uppercase tracking-[0.18em] transition-colors duration-200 font-medium',
                            isItemActive
                              ? 'text-[#8A6518] font-semibold'
                              : 'text-stone-700 group-hover/navitem:text-[#705010]'
                          )}
                        >
                          {item.title || item.label}
                        </span>
                        <span
                          className={cn(
                            'text-xs transition-all duration-200',
                            isItemActive
                              ? 'text-[#8A6518] opacity-100 translate-x-0'
                              : 'text-stone-400 group-hover/navitem:text-[#705010] opacity-0 -translate-x-1 group-hover/navitem:opacity-100 group-hover/navitem:translate-x-0'
                          )}
                        >
                          →
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-600 font-normal mt-1 leading-relaxed">
                        {item.description}
                      </p>
                    </Link>
                  </NavigationMenuLink>
                </li>
              )
            })}
          </ul>
        </NavigationMenuContent>
      </NavigationMenuItem>
    )
  }

  return (
    <>
      {/* ── Outer Wrapper (Smart hide / show on scroll) ── */}
      <header
        className={cn(
          'fixed top-0 inset-x-0 w-full z-50 transition-all duration-300 ease-in-out',
          isScrolled ? 'pt-3 md:pt-4' : 'pt-0',
          isVisible ? 'translate-y-0' : '-translate-y-full'
        )}
      >
        {/* ── Width-Constraining Wrapper Aligned to Page Content ── */}
        <div className={EDITORIAL_CONTAINER}>
          {/* ── Inner Nav Element (Adapts across Mobile, Medium & Desktop) ── */}
          <nav
            aria-label="Main navigation"
            className={cn(
              'w-full transition-all duration-500 ease-in-out flex items-center justify-between gap-3 lg:gap-6',
              isScrolled
                ? isLight
                  ? 'px-5 sm:px-8 py-2.5 md:py-3 bg-white/85 md:bg-white/90 backdrop-blur-md rounded-[18px] border border-stone-200/80 shadow-none'
                  : 'px-5 sm:px-8 py-2.5 md:py-3 bg-greyon-dark/65 md:bg-greyon-dark/80 backdrop-blur-md rounded-[18px] border border-white/10 shadow-none'
                : 'px-0 py-4 md:py-5 lg:py-6 bg-transparent rounded-[18px] border-transparent'
            )}
          >
          {/* Logo */}
          <Link to="/" aria-label="Schneitec Property — Home" className="flex items-center shrink-0">
            <CreatorsLogo
              className={cn(
                'transition-colors duration-300',
                isLight
                  ? 'text-greyon-ink hover:text-black'
                  : 'text-greyon-sand hover:text-white'
              )}
            />
          </Link>

          {/* ── MEDIUM / TABLET NAV (md to lg: 768px–1023px) ── */}
          <div className="hidden md:flex lg:hidden items-center justify-center">
            <NavigationMenu>
              <NavigationMenuList className="gap-0.5">
                {mediumPrimaryItems.map((group) => renderDesktopNavItem(group, true))}

                {mediumOverflowItems.length > 0 && (
                  <NavigationMenuItem className="relative">
                    <NavigationMenuTrigger
                      className={cn(
                        'relative py-2 px-2.5 text-xs whitespace-nowrap transition-colors duration-200 cursor-pointer select-none',
                        isOverflowActive ? theme.linkActive : theme.triggerDefault
                      )}
                    >
                      More
                      {isOverflowActive && (
                        <span
                          aria-hidden="true"
                          className={cn(
                            'pointer-events-none absolute inset-x-2.5 bottom-0.5 h-[2px]',
                            theme.indicator
                          )}
                        />
                      )}
                    </NavigationMenuTrigger>
                    <NavigationMenuContent className="!absolute top-full right-0 mt-2 w-[260px] rounded-none border border-stone-200/80 bg-[#faf8f6] p-4 shadow-none">
                      <ul className="w-full divide-y divide-stone-200/60 list-none m-0 p-0">
                        {mediumOverflowItems.map((group) => {
                          if (group.href) {
                            const isItemActive = isPathActive(group.href, location.pathname)
                            return (
                              <li key={group.label}>
                                <NavigationMenuLink asChild>
                                  <Link
                                    to={group.href}
                                    aria-current={isItemActive ? 'page' : undefined}
                                    className="group/navitem block py-3 first:pt-0 last:pb-0 text-left transition-colors duration-200"
                                  >
                                    <div className="flex items-center justify-between">
                                      <span
                                        className={cn(
                                          'text-xs uppercase tracking-[0.16em] transition-colors duration-200 font-medium',
                                          isItemActive
                                            ? 'text-[#8A6518] font-semibold'
                                            : 'text-stone-700 group-hover/navitem:text-[#705010]'
                                        )}
                                      >
                                        {group.label}
                                      </span>
                                      <span
                                        className={cn(
                                          'text-xs transition-all duration-200',
                                          isItemActive
                                            ? 'text-[#8A6518] opacity-100'
                                            : 'text-stone-400 group-hover/navitem:text-[#705010] opacity-0 group-hover/navitem:opacity-100'
                                        )}
                                      >
                                        →
                                      </span>
                                    </div>
                                    {group.description && (
                                      <p className="text-[11px] text-stone-600 font-normal mt-1 leading-relaxed">
                                        {group.description}
                                      </p>
                                    )}
                                  </Link>
                                </NavigationMenuLink>
                              </li>
                            )
                          }

                          return group.items?.map((item) => {
                            const isItemActive = isPathActive(item.href, location.pathname)
                            return (
                              <li key={item.href}>
                                <NavigationMenuLink asChild>
                                  <Link
                                    to={item.href}
                                    aria-current={isItemActive ? 'page' : undefined}
                                    className="group/navitem block py-3 first:pt-0 last:pb-0 text-left transition-colors duration-200"
                                  >
                                    <span
                                      className={cn(
                                        'text-xs uppercase tracking-[0.16em] transition-colors duration-200 font-medium',
                                        isItemActive
                                          ? 'text-[#8A6518] font-semibold'
                                          : 'text-stone-700 group-hover/navitem:text-[#705010]'
                                      )}
                                    >
                                      {item.title || item.label}
                                    </span>
                                  </Link>
                                </NavigationMenuLink>
                              </li>
                            )
                          })
                        })}
                      </ul>
                    </NavigationMenuContent>
                  </NavigationMenuItem>
                )}
              </NavigationMenuList>
            </NavigationMenu>
          </div>

          {/* ── DESKTOP NAV (lg+: 1024px+) ── */}
          <div className="hidden lg:flex items-center justify-center">
            <NavigationMenu>
              <NavigationMenuList className="gap-0.5 xl:gap-1.5">
                {allNavItems.map((group) => renderDesktopNavItem(group, false))}
              </NavigationMenuList>
            </NavigationMenu>
          </div>

          {/* ── Right Actions (Desktop, Medium & Mobile) ── */}
          <div className="flex items-center gap-3 lg:gap-4 shrink-0">
            {/* Language toggle — Desktop only (keeps Medium bar uncluttered) */}
            <div
              className={cn(
                'hidden lg:flex items-center gap-1 text-xs xl:text-sm font-light cursor-pointer transition-colors select-none',
                isLight
                  ? 'text-greyon-muted hover:text-greyon-ink'
                  : 'text-greyon-sand opacity-80 hover:opacity-100 hover:text-white'
              )}
            >
              {/* <span>EN</span> */}
              {/* <ChevronDown size={14} /> */}
            </div>

            {/* Contact CTA — Compact on Medium, Full on Desktop */}
            <Link
              to="/contact"
              aria-current={isContactActive ? 'page' : undefined}
              className={cn(
                'hidden md:inline-flex items-center gap-2 font-medium tracking-widest uppercase rounded-none transition-colors duration-200 shadow-none hover:shadow-none whitespace-nowrap',
                'text-[11px] lg:text-xs px-4 lg:px-5 py-2 lg:py-2.5',
                !isLight && 'bg-greyon-dark/65 backdrop-blur-md',
                isContactActive ? theme.ctaActive : theme.ctaDefault
              )}
            >
              Contact
            </Link>

            {/* Mobile Hamburger (< md) */}
            <button
              type="button"
              onClick={() => setIsMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={isMenuOpen}
              className={cn(
                'p-2 transition-colors duration-200 md:hidden cursor-pointer',
                isLight
                  ? 'text-stone-700 hover:text-[#705010]'
                  : 'text-greyon-sand hover:text-[#F0D27F]'
              )}
            >
              <Menu size={22} />
            </button>
          </div>
          </nav>
        </div>
      </header>

      {/* ── Mobile Full-Screen Overlay (< md) ── */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            key="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className={cn(
              'fixed inset-0 z-[1000] flex flex-col md:hidden',
              isLight
                ? 'bg-[#faf8f6] text-stone-900'
                : 'bg-greyon-dark text-greyon-sand'
            )}
            variants={mobileMenuVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {/* Header: Logo & Close */}
            <div
              className={cn(
                'flex items-center justify-between px-5 py-5 border-b shrink-0',
                isLight ? 'border-stone-200/80' : 'border-white/10'
              )}
            >
              <Link
                to="/"
                onClick={() => setIsMenuOpen(false)}
                className={cn(
                  'flex items-center transition-colors duration-200',
                  isLight ? 'text-stone-900' : 'text-white'
                )}
              >
                <CreatorsLogo />
              </Link>
              <button
                type="button"
                onClick={() => setIsMenuOpen(false)}
                aria-label="Close menu"
                className={cn(
                  'p-2 transition-colors duration-200 cursor-pointer',
                  isLight
                    ? 'text-stone-700 hover:text-[#705010]'
                    : 'text-greyon-sand hover:text-[#F0D27F]'
                )}
              >
                <X size={24} />
              </button>
            </div>

            {/* Scrollable Links Container */}
            <motion.div
              className="flex-1 overflow-y-auto px-6 py-8 space-y-4"
              variants={linkStagger}
              initial="hidden"
              animate="visible"
            >
              {/* Dynamic Direct Links & Groups (Home + Nav Groups) */}
              {allNavItems.map((group) => {
                if (group.href) {
                  const isDirectActive = isPathActive(group.href, location.pathname)

                  return (
                    <motion.div
                      key={group.label}
                      variants={linkVariant}
                      className={cn(
                        'pb-3 border-b',
                        isLight ? 'border-stone-200/80' : 'border-white/10'
                      )}
                    >
                      <Link
                        to={group.href}
                        onClick={() => setIsMenuOpen(false)}
                        aria-current={isDirectActive ? 'page' : undefined}
                        className={cn(
                          'flex items-center min-h-[44px] text-lg sm:text-xl uppercase tracking-[0.2em] font-normal transition-colors duration-200',
                          isDirectActive
                            ? theme.linkActive
                            : isLight
                              ? 'text-stone-700 hover:text-[#705010]'
                              : 'text-white hover:text-[#F0D27F]'
                        )}
                      >
                        <span className="relative inline-block pb-1">
                          {group.label}
                          {isDirectActive && (
                            <span
                              aria-hidden="true"
                              className={cn(
                                'pointer-events-none absolute left-0 right-0 bottom-0 h-[2px]',
                                theme.indicator
                              )}
                            />
                          )}
                        </span>
                      </Link>
                    </motion.div>
                  )
                }

                const isGroupCurrentlyActive = isGroupActive(group, location.pathname)

                return (
                  <motion.div key={group.label} variants={linkVariant} className="space-y-3.5">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={cn(
                          'w-4 h-[1px]',
                          isLight ? 'bg-[#8A6518]/60' : 'bg-[#E5C158]/60'
                        )}
                      />
                      <h3
                        className={cn(
                          'text-[10px] uppercase tracking-[0.25em] font-medium',
                          isGroupCurrentlyActive
                            ? isLight
                              ? 'text-[#8A6518] font-semibold'
                              : 'text-[#E5C158] font-semibold'
                            : isLight
                              ? 'text-stone-600'
                              : 'text-greyon-gold/80'
                        )}
                      >
                        {group.label}
                      </h3>
                    </div>

                    <div
                      className={cn(
                        'space-y-3 pl-4 border-l',
                        isLight ? 'border-stone-200/80' : 'border-white/10'
                      )}
                    >
                      {group.items?.map((item) => {
                        const isItemActive = isPathActive(item.href, location.pathname)

                        return (
                          <Link
                            key={item.href}
                            to={item.href}
                            onClick={() => setIsMenuOpen(false)}
                            aria-current={isItemActive ? 'page' : undefined}
                            className="group/mob block py-1 transition-colors duration-200"
                          >
                            <div className="flex items-center justify-between">
                              <span
                                className={cn(
                                  'relative inline-block pb-0.5 text-sm tracking-[0.14em] uppercase font-normal transition-colors duration-200',
                                  isItemActive
                                    ? theme.linkActive
                                    : isLight
                                      ? 'text-stone-700 group-hover/mob:text-[#705010]'
                                      : 'text-stone-200 group-hover/mob:text-[#F0D27F]'
                                )}
                              >
                                {item.title || item.label}
                                {isItemActive && (
                                  <span
                                    aria-hidden="true"
                                    className={cn(
                                      'pointer-events-none absolute left-0 right-0 bottom-0 h-[2px]',
                                      theme.indicator
                                    )}
                                  />
                                )}
                              </span>
                              <ArrowRight
                                size={13}
                                className={cn(
                                  'transition-transform duration-200',
                                  isItemActive
                                    ? isLight
                                      ? 'text-[#8A6518] translate-x-0 opacity-100'
                                      : 'text-[#E5C158] translate-x-0 opacity-100'
                                    : isLight
                                      ? 'text-stone-400 group-hover/mob:text-[#705010] group-hover/mob:translate-x-1 opacity-60'
                                      : 'text-stone-500 group-hover/mob:text-[#F0D27F] group-hover/mob:translate-x-1 opacity-60'
                                )}
                              />
                            </div>
                            <p
                              className={cn(
                                'text-[11px] font-normal mt-0.5 leading-relaxed',
                                isLight ? 'text-stone-600' : 'text-stone-400'
                              )}
                            >
                              {item.description}
                            </p>
                          </Link>
                        )
                      })}
                    </div>
                  </motion.div>
                )
              })}

              {/* Mobile Contact CTA & Language Selector */}
              <motion.div
                variants={linkVariant}
                className={cn(
                  'pt-4 border-t space-y-4',
                  isLight ? 'border-stone-200/80' : 'border-white/10'
                )}
              >
                <Link
                  to="/contact"
                  onClick={() => setIsMenuOpen(false)}
                  aria-current={isContactActive ? 'page' : undefined}
                  className={cn(
                    'w-full inline-flex items-center justify-center gap-2 text-xs font-medium tracking-widest uppercase px-6 py-3 min-h-[44px] rounded-none shadow-none transition-colors duration-200',
                    isContactActive ? theme.ctaActive : theme.ctaDefault
                  )}
                >
                  Contact Us
                  <ArrowRight size={14} />
                </Link>

                <div
                  className={cn(
                    'flex justify-center items-center gap-4 text-xs tracking-widest uppercase pt-1',
                    isLight ? 'text-stone-600' : 'text-stone-400'
                  )}
                >
                  <span
                    className={cn(
                      'font-medium cursor-pointer',
                      isLight ? 'text-stone-900' : 'text-greyon-sand'
                    )}
                  >
                    EN
                  </span>
                  <span className="opacity-30">|</span>
                  <span
                    className={cn(
                      'cursor-pointer transition-colors duration-200',
                      isLight ? 'hover:text-[#705010]' : 'hover:text-[#F0D27F]'
                    )}
                  >
                    KM
                  </span>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}