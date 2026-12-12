import { useEffect, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { ArrowRight, ChevronDown } from 'lucide-react'
import { EDITORIAL_CONTAINER, EDITORIAL_PAGE_OFFSET } from '@/lib/layout'

interface TermsSection {
  id: string
  title: string
  paragraphs: string[]
  bullets?: string[]
}

const SECTIONS: TermsSection[] = [
  {
    id: 'terms-of-use',
    title: 'Acceptance of Terms',
    paragraphs: [
      'By accessing or using the Schneitec Property website, you agree to these Terms & Conditions. If you do not agree, please do not use the website.',
    ],
  },
  {
    id: 'property-listings',
    title: 'Property Listings & Pricing',
    paragraphs: [
      'Website information is provided as a guide. It may change and does not replace the terms of a signed sale or lease contract.',
    ],
    bullets: [
      'Renderings and photographs are illustrative and may differ from the finished property.',
      'Floor plans, specifications, dimensions, finishes, and availability are indicative and may be updated.',
      'Starting prices are estimates and may change without notice. The price and terms in a formal sale or lease contract will apply.',
    ],
  },
  {
    id: 'intellectual-property',
    title: 'Intellectual Property',
    paragraphs: [
      'All architectural visuals, floor plans, brand assets, photography, and written content on this website belong to Schneitec Property or its licensors.',
      'You may not copy, publish, adapt, distribute, or otherwise reuse this material without our prior written permission.',
    ],
  },
  {
    id: 'inquiries-booking',
    title: 'Inquiries & Booking Requests',
    paragraphs: [
      'Submitting a viewing, consultation, or booking inquiry does not create a reservation or other binding commitment. A request is confirmed only when our team provides written confirmation.',
    ],
  },
  {
    id: 'limitation-liability',
    title: 'Limitation of Liability',
    paragraphs: [
      'We provide website information in good faith and take reasonable care to keep it useful. However, previews and other website information may not be complete or current.',
      'To the extent permitted by law, Schneitec Property is not liable for indirect losses resulting from reliance on information or previews on this website.',
    ],
  },
  {
    id: 'governing-law',
    title: 'Governing Law',
    paragraphs: [
      'These Terms & Conditions are governed by the laws of the Kingdom of Cambodia.',
    ],
  },
  {
    id: 'contact-us',
    title: 'Contact Us',
    paragraphs: [
      'For questions about these terms or our website, please contact our team:',
    ],
  },
]

const SECTION_ALIASES: Record<string, string> = {
  terms: 'terms-of-use',
  sanctuary: 'inquiries-booking',
  reservations: 'inquiries-booking',
}

export default function TermsPage() {
  const { hash, key, pathname } = useLocation()
  const [searchParams] = useSearchParams()
  const [activeSection, setActiveSection] = useState(SECTIONS[0].id)

  const target = searchParams.get('section') || hash.slice(1)
  const targetId = SECTION_ALIASES[target] || target
  const nextParams = new URLSearchParams(searchParams)
  nextParams.delete('section')
  const sectionSearch = nextParams.toString()

  useEffect(() => {
    if (!SECTIONS.some(({ id }) => id === targetId)) return

    const frame = window.requestAnimationFrame(() => {
      document.getElementById(targetId)?.scrollIntoView({ block: 'start' })
    })

    return () => window.cancelAnimationFrame(frame)
  }, [key, targetId])

  useEffect(() => {
    const sections = SECTIONS
      .map(({ id }) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null)

    function updateActiveSection() {
      const firstSection = sections[0]
      if (!firstSection) return

      const margin = Number.parseFloat(window.getComputedStyle(firstSection).scrollMarginTop)
      const { scrollHeight } = document.documentElement
      const atBottom = window.scrollY > 0 && window.scrollY + window.innerHeight >= scrollHeight - 2
      const section = atBottom
        ? sections[sections.length - 1]
        : sections.findLast((item) => item.getBoundingClientRect().top <= margin + 2)

      setActiveSection((section ?? firstSection).id)
    }

    updateActiveSection()
    window.addEventListener('scroll', updateActiveSection, { passive: true })
    window.addEventListener('resize', updateActiveSection)

    return () => {
      window.removeEventListener('scroll', updateActiveSection)
      window.removeEventListener('resize', updateActiveSection)
    }
  }, [])

  return (
    <div className={`bg-greyon-cream font-sans text-stone-900 ${EDITORIAL_PAGE_OFFSET}`}>
      <header className="relative isolate grid min-h-[clamp(18rem,55svh,37rem)] place-items-center overflow-hidden bg-greyon-dark px-5 py-16 text-center">
        <img
          src="https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=2000&q=85"
          alt=""
          fetchPriority="high"
          className="absolute inset-0 -z-20 size-full object-cover"
        />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-b from-black/40 via-black/65 to-black/50" />
        <h1 className="text-balance text-[clamp(1.75rem,3.4vw,3.75rem)] font-medium leading-tight tracking-[0.08em] text-white uppercase">
          Terms &amp; Conditions
        </h1>
      </header>

      <div className={EDITORIAL_CONTAINER}>
        <div className="mx-auto mt-[clamp(32px,4vw,72px)] max-w-[68ch]">
          <p className="mb-4 text-sm text-stone-600">
            Last updated <time dateTime="2026-11">November 2026</time>
          </p>
          <details className="group border-y border-stone-300 text-sm">
            <summary className="flex min-h-[3.25rem] cursor-pointer list-none items-center justify-between px-1 font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#76531f] [&::-webkit-details-marker]:hidden">
              On this page
              <ChevronDown
                aria-hidden="true"
                size={18}
                className="text-[#76531f] group-open:rotate-180"
              />
            </summary>

            <nav aria-label="Terms sections">
              <ul className="px-1 pb-3">
                {SECTIONS.map(({ id, title }) => (
                  <li key={id}>
                    <Link
                      to={{ pathname, search: sectionSearch, hash: `#${id}` }}
                      preventScrollReset
                      aria-current={activeSection === id ? 'location' : undefined}
                      onClick={(event) => {
                        if (event.defaultPrevented || event.metaKey || event.ctrlKey ||
                            event.shiftKey || event.altKey) return

                        const menu = event.currentTarget.closest('details')
                        document.getElementById(id)?.focus({ preventScroll: true })
                        if (menu) menu.open = false
                      }}
                      className="inline-flex min-h-11 items-center text-[#76531f] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#76531f] aria-[current=location]:underline"
                    >
                      {title}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </details>

          <div className="divide-y divide-stone-200">
            {SECTIONS.map(({ id, title, paragraphs, bullets }) => (
              <article
                key={id}
                id={id}
                tabIndex={-1}
                aria-labelledby={`${id}-title`}
                className="scroll-mt-[clamp(88px,8vw,128px)] py-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#76531f] sm:py-8"
              >
                <h2
                  id={`${id}-title`}
                  className="mb-3 text-xl font-semibold leading-snug tracking-tight sm:text-2xl"
                >
                  {title}
                </h2>

                <div className="space-y-3 text-base leading-relaxed text-stone-700">
                  {paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                  {bullets && (
                    <ul className="list-disc space-y-1.5 pl-5 marker:text-[#76531f]">
                      {bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                    </ul>
                  )}
                </div>

                {id === 'contact-us' && (
                  <div className="mt-5 border-l border-stone-300 pl-4 text-sm">
                    <dl className="space-y-2">
                      <div>
                        <dt className="font-semibold">Legal inquiries</dt>
                        <dd>
                          <a
                            href="mailto:legal@greyon.com"
                            className="inline-flex min-h-11 items-center break-all text-[#76531f] underline underline-offset-4"
                          >
                            legal@greyon.com
                          </a>
                        </dd>
                      </div>
                      <div>
                        <dt className="font-semibold">Privacy inquiries</dt>
                        <dd>
                          <a
                            href="mailto:privacy@greyon.com"
                            className="inline-flex min-h-11 items-center break-all text-[#76531f] underline underline-offset-4"
                          >
                            privacy@greyon.com
                          </a>
                        </dd>
                      </div>
                    </dl>

                    <Link
                      to="/contact?subject=legal-inquiry"
                      className="mt-2 inline-flex min-h-11 items-center gap-2 font-semibold text-[#76531f] underline underline-offset-4"
                    >
                      Visit our contact page
                      <ArrowRight aria-hidden="true" size={16} />
                    </Link>
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
