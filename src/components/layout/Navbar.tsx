import { useState, useEffect, useRef, useMemo } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence, type Variants } from 'framer-motion'
import { X, Menu, ChevronDown, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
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
  if (href === '/') return currentPath === '/'
  const normalized = currentPath.replace(/\/$/, '')
  const itemNorm = href.replace(/\/$/, '')
  if (normalized === itemNorm) return true
  if (itemNorm !== '' && normalized.startsWith(itemNorm + '/')) return true
  if (itemNorm === '/projects' && normalized.startsWith('/project/')) return true
  return false
}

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
  const isHomeActive = location.pathname === '/'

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
              className={cn(
                navigationMenuTriggerStyle(),
                'whitespace-nowrap transition-colors cursor-pointer select-none',
                compact ? 'py-2 px-2.5 text-xs' : 'py-2 px-2.5 xl:px-3.5 text-xs xl:text-sm',
                isDirectActive
                  ? '!text-[#c4a35a]'
                  : isLight
                    ? 'text-greyon-ink hover:!text-[#c4a35a]'
                    : 'text-greyon-sand hover:!text-white'
              )}
            >
              {group.label}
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
            'whitespace-nowrap transition-colors cursor-pointer select-none',
            compact ? 'py-2 px-2.5 text-xs' : 'py-2 px-2.5 xl:px-3.5 text-xs xl:text-sm',
            isActive
              ? '!text-[#c4a35a]'
              : isLight
                ? 'text-greyon-ink hover:!text-[#c4a35a] data-[state=open]:!text-[#c4a35a]'
                : 'text-greyon-sand hover:!text-white data-[state=open]:!text-white'
          )}
        >
          {group.label}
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
                      className="group/navitem block py-3.5 first:pt-0 last:pb-0 text-left transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={cn(
                            'text-xs uppercase tracking-[0.18em] transition-colors font-medium',
                            isItemActive
                              ? 'text-[#c4a35a]'
                              : 'text-greyon-ink group-hover/navitem:text-[#c4a35a]'
                          )}
                        >
                          {item.title || item.label}
                        </span>
                        <span
                          className={cn(
                            'text-xs transition-all duration-200',
                            isItemActive
                              ? 'text-[#c4a35a] opacity-100 translate-x-0'
                              : 'text-stone-400 group-hover/navitem:text-[#c4a35a] opacity-0 -translate-x-1 group-hover/navitem:opacity-100 group-hover/navitem:translate-x-0'
                          )}
                        >
                          →
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-500 font-light mt-1 leading-relaxed">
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
        className={`fixed top-0 w-full z-50 transition-all duration-300 ease-in-out flex justify-center ${isScrolled ? 'pt-3 md:pt-4' : 'pt-0'
          } ${isVisible ? 'translate-y-0' : '-translate-y-full'}`}
      >
        {/* ── Inner Nav Element (Adapts across Mobile, Medium & Desktop) ── */}
        <nav
          aria-label="Main navigation"
          className={`transition-all duration-500 ease-in-out flex items-center justify-between gap-3 lg:gap-6 ${isScrolled
              ? isLight
                ? 'w-[94%] md:w-[95%] max-w-7xl px-4 md:px-6 lg:px-8 py-2.5 md:py-3 bg-white/85 md:bg-white/90 backdrop-blur-md rounded-[18px] border border-stone-200/80 shadow-none'
                : 'w-[94%] md:w-[95%] max-w-7xl px-4 md:px-6 lg:px-8 py-2.5 md:py-3 bg-greyon-dark/65 md:bg-greyon-dark/80 backdrop-blur-md rounded-[18px] border border-white/10 shadow-none'
              : 'w-full max-w-none px-4 sm:px-6 md:px-8 lg:px-12 py-4 md:py-5 lg:py-6 bg-transparent rounded-[18px] border-transparent'
            }`}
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
                        'py-2 px-2.5 text-xs whitespace-nowrap transition-colors cursor-pointer select-none',
                        isOverflowActive
                          ? '!text-[#c4a35a]'
                          : isLight
                            ? 'text-greyon-ink hover:!text-[#c4a35a] data-[state=open]:!text-[#c4a35a]'
                            : 'text-greyon-sand hover:!text-white data-[state=open]:!text-white'
                      )}
                    >
                      More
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
                                    className="group/navitem block py-3 first:pt-0 last:pb-0 text-left transition-colors"
                                  >
                                    <div className="flex items-center justify-between">
                                      <span
                                        className={cn(
                                          'text-xs uppercase tracking-[0.16em] transition-colors font-medium',
                                          isItemActive
                                            ? 'text-[#c4a35a]'
                                            : 'text-greyon-ink group-hover/navitem:text-[#c4a35a]'
                                        )}
                                      >
                                        {group.label}
                                      </span>
                                      <span
                                        className={cn(
                                          'text-xs transition-all duration-200',
                                          isItemActive
                                            ? 'text-[#c4a35a] opacity-100'
                                            : 'text-stone-400 group-hover/navitem:text-[#c4a35a] opacity-0 group-hover/navitem:opacity-100'
                                        )}
                                      >
                                        →
                                      </span>
                                    </div>
                                    {group.description && (
                                      <p className="text-[11px] text-stone-500 font-light mt-1 leading-relaxed">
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
                                    className="group/navitem block py-3 first:pt-0 last:pb-0 text-left transition-colors"
                                  >
                                    <span
                                      className={cn(
                                        'text-xs uppercase tracking-[0.16em] transition-colors font-medium',
                                        isItemActive
                                          ? 'text-[#c4a35a]'
                                          : 'text-greyon-ink group-hover/navitem:text-[#c4a35a]'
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
              className={cn(
                'hidden md:inline-flex items-center gap-2 font-medium tracking-widest uppercase rounded-none transition-all duration-300 shadow-none hover:shadow-none whitespace-nowrap',
                'text-[11px] lg:text-xs px-4 lg:px-5 py-2 lg:py-2.5',
                isLight
                  ? 'border border-greyon-primary text-greyon-primary hover:bg-greyon-primary hover:text-white'
                  : 'bg-greyon-dark/65 backdrop-blur-md border border-white/80 text-white hover:bg-[#c4a35a] hover:border-[#c4a35a] hover:text-greyon-dark'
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
                'p-2 transition-colors duration-300 md:hidden cursor-pointer',
                isLight
                  ? 'text-greyon-ink hover:text-black'
                  : 'text-greyon-sand hover:text-white'
              )}
            >
              <Menu size={22} />
            </button>
          </div>
        </nav>
      </header>

      {/* ── Mobile Full-Screen Overlay (< md) ── */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            key="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className="fixed inset-0 z-[1000] flex flex-col bg-greyon-dark text-greyon-sand md:hidden"
            variants={mobileMenuVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {/* Header: Logo & Close */}
            <div className="flex items-center justify-between px-5 py-5 border-b border-white/10 shrink-0">
              <Link
                to="/"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center text-white"
              >
                <CreatorsLogo />
              </Link>
              <button
                type="button"
                onClick={() => setIsMenuOpen(false)}
                aria-label="Close menu"
                className="p-2 text-greyon-sand hover:text-white transition-colors cursor-pointer"
              >
                <X size={24} />
              </button>
            </div>

            {/* Scrollable Links Container */}
            <motion.div
              className="flex-1 overflow-y-auto px-6 py-8 space-y-6"
              variants={linkStagger}
              initial="hidden"
              animate="visible"
            >
              {/* Home Direct Link */}
              <motion.div variants={linkVariant} className="pb-3 border-b border-white/10">
                <Link
                  to="/"
                  onClick={() => setIsMenuOpen(false)}
                  className={cn(
                    'block text-lg sm:text-xl uppercase tracking-[0.2em] font-light transition-colors',
                    isHomeActive ? 'text-[#c4a35a]' : 'text-white hover:text-[#c4a35a]'
                  )}
                >
                  Home
                </Link>
              </motion.div>

              {/* Dynamic Groups & Direct Links */}
              {navGroups.map((group) => {
                if (group.href) {
                  const isDirectActive = isPathActive(group.href, location.pathname)

                  return (
                    <motion.div
                      key={group.label}
                      variants={linkVariant}
                      className="pb-3 border-b border-white/10"
                    >
                      <Link
                        to={group.href}
                        onClick={() => setIsMenuOpen(false)}
                        className={cn(
                          'block text-lg sm:text-xl uppercase tracking-[0.2em] font-light transition-colors',
                          isDirectActive ? 'text-[#c4a35a]' : 'text-white hover:text-[#c4a35a]'
                        )}
                      >
                        {group.label}
                      </Link>
                    </motion.div>
                  )
                }

                const isGroupCurrentlyActive = isGroupActive(group, location.pathname)

                return (
                  <motion.div key={group.label} variants={linkVariant} className="space-y-3.5">
                    <div className="flex items-center gap-2.5">
                      <span className="w-4 h-[1px] bg-greyon-gold/60" />
                      <h3
                        className={cn(
                          'text-[10px] uppercase tracking-[0.25em] font-medium',
                          isGroupCurrentlyActive ? 'text-[#c4a35a]' : 'text-greyon-gold/80'
                        )}
                      >
                        {group.label}
                      </h3>
                    </div>

                    <div className="space-y-3 pl-4 border-l border-white/10">
                      {group.items?.map((item) => {
                        const isItemActive = isPathActive(item.href, location.pathname)

                        return (
                          <Link
                            key={item.href}
                            to={item.href}
                            onClick={() => setIsMenuOpen(false)}
                            className="group/mob block py-1 transition-colors"
                          >
                            <div className="flex items-center justify-between">
                              <span
                                className={cn(
                                  'text-sm tracking-[0.14em] uppercase font-light transition-colors',
                                  isItemActive
                                    ? 'text-[#c4a35a] font-normal'
                                    : 'text-stone-200 group-hover/mob:text-[#c4a35a]'
                                )}
                              >
                                {item.title || item.label}
                              </span>
                              <ArrowRight
                                size={13}
                                className={cn(
                                  'transition-transform duration-200',
                                  isItemActive
                                    ? 'text-[#c4a35a] translate-x-0 opacity-100'
                                    : 'text-stone-500 group-hover/mob:text-[#c4a35a] group-hover/mob:translate-x-1 opacity-60'
                                )}
                              />
                            </div>
                            <p className="text-[11px] text-stone-400 font-light mt-0.5 leading-relaxed">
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
                className="pt-4 border-t border-white/10 space-y-4"
              >
                <Link
                  to="/contact"
                  onClick={() => setIsMenuOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-2 btn-secondary text-xs font-medium tracking-widest uppercase px-6 py-3 rounded-none shadow-none"
                >
                  Contact Us
                  <ArrowRight size={14} />
                </Link>

                <div className="flex justify-center items-center gap-4 text-xs tracking-widest uppercase text-greyon-muted pt-1">
                  <span className="font-medium text-greyon-sand cursor-pointer">EN</span>
                  <span className="opacity-30">|</span>
                  <span className="cursor-pointer hover:text-greyon-sand transition-colors">KM</span>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}