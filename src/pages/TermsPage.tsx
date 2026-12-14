import { useEffect, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { ArrowRight, Printer } from 'lucide-react'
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
    <div id="terms-document" className={`bg-greyon-cream font-sans text-greyon-ink print:bg-white print:py-0 ${EDITORIAL_PAGE_OFFSET}`}>
      <header className="relative isolate grid min-h-[clamp(18rem,55svh,37rem)] place-items-center overflow-hidden bg-greyon-dark px-5 py-16 text-center print:min-h-0 print:bg-white print:px-0 print:py-3 print:text-left">
        <img
          src="https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=2000&q=85"
          alt=""
          fetchPriority="high"
          className="absolute inset-0 -z-20 size-full object-cover print:hidden"
        />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-b from-black/40 via-black/65 to-black/50 print:hidden" />
        <h1 className="text-balance text-[clamp(1.75rem,3.4vw,3.75rem)] font-medium leading-tight tracking-[0.08em] text-white uppercase print:text-2xl print:text-black">
          Terms &amp; Conditions
        </h1>
      </header>

      <div className={EDITORIAL_CONTAINER}>
        <div className="mt-[clamp(32px,4vw,72px)] grid items-start gap-6 lg:grid-cols-[minmax(15rem,1fr)_minmax(0,2fr)] lg:gap-10 xl:gap-12 print:mt-2 print:block">
          <aside className="border border-greyon-stone bg-stone-100/60 p-4 sm:p-6 print:hidden">
            <nav aria-labelledby="terms-index">
              <h2 id="terms-index" className="mb-3 text-xs font-semibold tracking-[0.16em] text-greyon-muted uppercase">
                Document index
              </h2>
              <ul className="border-l border-greyon-stone">
                {SECTIONS.map(({ id, title }) => (
                  <li key={id}>
                    <Link
                      to={{ pathname, search: sectionSearch, hash: `#${id}` }}
                      preventScrollReset
                      aria-current={activeSection === id ? 'location' : undefined}
                      onClick={(event) => {
                        if (event.defaultPrevented || event.metaKey || event.ctrlKey ||
                            event.shiftKey || event.altKey) return

                        document.getElementById(id)?.focus({ preventScroll: true })
                      }}
                      className="-ml-px flex min-h-11 items-center border-l-2 border-transparent px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-200/60 hover:text-greyon-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-greyon-gold-deep aria-[current=location]:border-greyon-gold-deep aria-[current=location]:bg-stone-200/60 aria-[current=location]:font-semibold aria-[current=location]:text-greyon-ink"
                    >
                      {title}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <button
              type="button"
              onClick={() => window.print()}
              className="mt-5 flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 border border-greyon-stone bg-greyon-cream px-3 py-2 text-left text-sm font-medium text-greyon-ink hover:border-greyon-gold-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-greyon-gold-deep"
            >
              Print / save as PDF
              <Printer aria-hidden="true" size={16} className="shrink-0 text-greyon-muted" />
            </button>
          </aside>

          <div className="min-w-0 divide-y divide-greyon-stone">
            <p className="pb-4 text-sm text-greyon-muted">
              Last updated <time dateTime="2026-11">November 2026</time>
            </p>
            {SECTIONS.map(({ id, title, paragraphs, bullets }) => (
              <article
                key={id}
                id={id}
                tabIndex={-1}
                aria-labelledby={`${id}-title`}
                className="scroll-mt-[clamp(88px,8vw,128px)] py-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-greyon-gold-deep sm:py-8"
              >
                <h2
                  id={`${id}-title`}
                  className="mb-3 text-xl font-semibold leading-snug tracking-tight text-greyon-ink sm:text-2xl"
                >
                  {title}
                </h2>

                <div className="space-y-3 text-base leading-relaxed text-stone-700 print:max-w-[65ch]">
                  {paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                  {bullets && (
                    <ul className="list-disc space-y-2 border border-greyon-stone bg-stone-100/60 py-4 pr-4 pl-8 marker:text-greyon-gold-deep">
                      {bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                    </ul>
                  )}
                </div>

                {id === 'contact-us' && (
                  <div className="mt-5 border-l border-greyon-stone pl-4 text-sm text-greyon-ink">
                    <dl className="space-y-2">
                      <div>
                        <dt className="font-semibold">Legal inquiries</dt>
                        <dd>
                          <a
                            href="mailto:legal@greyon.com"
                            className="inline-flex min-h-11 items-center break-all text-greyon-gold-deep underline underline-offset-4"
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
                            className="inline-flex min-h-11 items-center break-all text-greyon-gold-deep underline underline-offset-4"
                          >
                            privacy@greyon.com
                          </a>
                        </dd>
                      </div>
                    </dl>

                    <Link
                      to="/contact?subject=legal-inquiry"
                      className="mt-2 inline-flex min-h-11 items-center gap-2 font-semibold text-greyon-gold-deep underline underline-offset-4"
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
