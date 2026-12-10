import { useState, useEffect, useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Share2, Check } from 'lucide-react'
import { fetchPublicNews, fetchPublicNewsDetail } from '@/lib/api'
import { parseEditorialContent, computeReadTime, cleanQuote } from '@/lib/newsParser'
import { EDITORIAL_CONTAINER, EDITORIAL_PAGE_OFFSET } from '@/lib/layout'
import type { NewsItem } from '@/types'

export default function NewsDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const [copied, setCopied] = useState(false)
  const [article, setArticle] = useState<NewsItem | null>(null)
  const [allArticles, setAllArticles] = useState<NewsItem[]>([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  // Scroll to top on slug change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [slug])

  // Fetch live article via API
  useEffect(() => {
    let isMounted = true

    async function loadData() {
      if (!slug) {
        setNotFound(true)
        setLoading(false)
        return
      }

      setLoading(true)
      setNotFound(false)

      try {
        const liveArticle = await fetchPublicNewsDetail(slug)
        if (!isMounted) return

        if (!liveArticle) {
          setArticle(null)
          setNotFound(true)
          setLoading(false)
          return
        }

        setArticle(liveArticle)
        setNotFound(false)

        // Attempt to fetch published archive for symmetric navigation and related dispatches
        try {
          const list = await fetchPublicNews()
          if (isMounted) {
            setAllArticles(list)
          }
        } catch {
          if (isMounted) {
            setAllArticles([liveArticle])
          }
        }
      } catch (err) {
        if (!isMounted) return
        console.warn('Error fetching dispatch from archive:', err)
        setArticle(null)
        setNotFound(true)
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    loadData()
    return () => {
      isMounted = false
    }
  }, [slug])

  // Symmetric previous / next article calculation
  const currentIndex = useMemo(() => {
    if (!article || allArticles.length === 0) return -1
    return allArticles.findIndex((n) => n.slug === article.slug || n.id === article.id)
  }, [article, allArticles])

  const prevArticle = useMemo(() => {
    if (allArticles.length <= 1 || currentIndex === -1) return null
    const prevIndex = (currentIndex - 1 + allArticles.length) % allArticles.length
    return allArticles[prevIndex]
  }, [allArticles, currentIndex])

  const nextArticle = useMemo(() => {
    if (allArticles.length <= 1 || currentIndex === -1) return null
    const nextIndex = (currentIndex + 1) % allArticles.length
    return allArticles[nextIndex]
  }, [allArticles, currentIndex])

  // Related dispatches: prioritize same category, fallback to others, up to 3 items
  const relatedArticles = useMemo(() => {
    if (!article || allArticles.length <= 1) return []
    const others = allArticles.filter(
      (n) => n.id !== article.id && n.slug !== article.slug
    )
    const sameCategory = others.filter(
      (n) =>
        n.category &&
        article.category &&
        n.category.toUpperCase() === article.category.toUpperCase()
    )
    const differentCategory = others.filter(
      (n) =>
        !article.category ||
        !n.category ||
        n.category.toUpperCase() !== article.category.toUpperCase()
    )
    return [...sameCategory, ...differentCategory].slice(0, 3)
  }, [article, allArticles])

  // Filtered sub-images with non-empty URLs
  const validSubImages = useMemo(() => {
    if (article?.subImages && Array.isArray(article.subImages)) {
      return article.subImages.filter(
        (img) => img && typeof img.url === 'string' && img.url.trim().length > 0
      )
    }
    return []
  }, [article?.subImages])

  // Extra gallery images (filtered to avoid empty strings)
  const galleryImages = useMemo(() => {
    if (article?.gallery && Array.isArray(article.gallery)) {
      return article.gallery.filter(
        (src) => typeof src === 'string' && src.trim().length > 0
      )
    }
    return []
  }, [article])

  // Parsed editorial content blocks
  const contentBlocks = useMemo(() => {
    return parseEditorialContent(article?.content)
  }, [article?.content])

  // Auto-computed reading time
  const readTimeDisplay = useMemo(() => {
    if (!article) return '1 MIN READ'
    return computeReadTime(article.content, article.excerpt)
  }, [article])

  const handleShare = async () => {
    if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(window.location.href)
        setCopied(true)
        setTimeout(() => setCopied(false), 2200)
        return
      } catch {
        // Fallback
      }
    }
    if (navigator.share && article) {
      try {
        await navigator.share({
          title: article.title,
          url: window.location.href,
        })
      } catch {
        // Dismissed share
      }
    }
  }

  // Loading state
  if (loading) {
    return (
      <div className={`bg-[#faf8f6] text-stone-900 ${EDITORIAL_PAGE_OFFSET} flex flex-col items-center justify-center select-none`}>
        <div className="py-24 flex flex-col items-center justify-center">
          <div className="w-6 h-6 border-2 border-stone-300 border-t-stone-800 rounded-none animate-spin" />
          <span className="text-xs uppercase tracking-[0.25em] text-stone-600 mt-4 font-semibold">
            Loading Dispatch...
          </span>
        </div>
      </div>
    )
  }

  // Clean 404 / Dispatch Not Found state
  if (notFound || !article) {
    return (
      <div className={`bg-[#faf8f6] text-stone-900 ${EDITORIAL_PAGE_OFFSET} select-none`}>
        <div className={`${EDITORIAL_CONTAINER} text-center py-20 border-y border-stone-300/80`}>
          <p className="text-xs uppercase tracking-[0.28em] text-[#8A6518] font-semibold mb-3">
            ARCHIVE NOTICE
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-stone-900 mb-4">
            Dispatch Not Found
          </h1>
          <p className="text-sm sm:text-base font-normal text-stone-700 max-w-md mx-auto mb-8 leading-relaxed">
            The requested publication does not exist, has been withdrawn from circulation, or is currently unpublished.
          </p>
          <Link
            to="/news"
            className="inline-flex items-center justify-center min-h-[44px] gap-2 rounded-none bg-[#1C1917] px-6 py-3 text-xs uppercase font-semibold text-white hover:bg-[#8A6518] transition-colors tracking-widest shadow-none"
          >
            <ArrowLeft size={13} />
            <span>Return to Dispatches</span>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <motion.main
      key={slug}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className={`bg-[#faf8f6] text-stone-900 ${EDITORIAL_PAGE_OFFSET} select-none`}
    >
      {/* ── 1. Aligned Editorial Masthead ──────────────────────────── */}
      <header className={`${EDITORIAL_CONTAINER} mb-8 lg:mb-12`}>
        {/* Return Breadcrumb */}
        <div className="flex items-center justify-start mb-6">
          <Link
            to="/news"
            className="group inline-flex items-center min-h-[44px] gap-2 text-xs uppercase tracking-[0.22em] font-semibold text-stone-600 hover:text-[#8A6518] transition-colors"
          >
            <ArrowLeft size={13} className="transition-transform duration-300 group-hover:-translate-x-1" />
            <span>Back to Dispatches</span>
          </Link>
        </div>

        {/* Masthead Grid Aligned Flush Left/Right to Editorial Container */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 xl:gap-12 items-end">
          <div className="lg:col-span-8">
            <p className="text-xs uppercase tracking-[0.25em] text-[#8A6518] font-semibold mb-3">
              {(article.category || 'DISPATCH').toUpperCase()} · {article.date || 'EDITORIAL'} · {readTimeDisplay}
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-normal tracking-tight leading-[1.12] text-stone-900 max-w-4xl">
              {article.title}
            </h1>
          </div>

          {article.excerpt && (
            <div className="lg:col-span-4 max-w-xl">
              <p className="text-sm sm:text-base font-normal text-stone-700 leading-relaxed">
                {article.excerpt}
              </p>
            </div>
          )}
        </div>

        {/* Symmetric Metadata Strip: Stacks cleanly on mobile (< 640px) */}
        <div className="w-full border-y border-stone-300/80 py-3 sm:py-4 mt-8 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-stone-300/80 text-left sm:text-center text-xs uppercase tracking-[0.18em] text-stone-600">
          {/* Left slot: Written By */}
          <div className="py-2 sm:py-0 sm:pr-4">
            <span className="block text-[11px] tracking-[0.22em] text-stone-600 font-semibold mb-0.5">
              WRITTEN BY
            </span>
            <span className="font-medium text-stone-900 normal-case tracking-normal text-sm line-clamp-1">
              {article.author || 'Editorial Desk'}
            </span>
          </div>

          {/* Center slot: Location */}
          <div className="py-2 sm:py-0 sm:px-4">
            <span className="block text-[11px] tracking-[0.22em] text-stone-600 font-semibold mb-0.5">
              LOCATION
            </span>
            <span className="font-medium text-stone-900 normal-case tracking-normal text-sm line-clamp-1">
              Phnom Penh &amp; Bangkok Studio
            </span>
          </div>

          {/* Right slot: Interactive Copy Link */}
          <div className="pt-2 sm:pt-0 sm:pl-4 flex sm:justify-center items-center">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center min-h-[44px] sm:min-h-0 py-1 gap-1.5 text-xs font-semibold text-stone-900 hover:text-[#8A6518] transition-colors cursor-pointer tracking-[0.16em] uppercase focus:outline-none"
              aria-label="Copy link to dispatch"
            >
              {copied ? (
                <>
                  <Check size={14} className="text-[#8A6518]" />
                  <span className="text-[#8A6518]">COPIED</span>
                </>
              ) : (
                <>
                  <Share2 size={14} className="text-stone-600" />
                  <span>COPY LINK</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* ── 2. Full-Container Panoramic Cover Frame ──────────────── */}
      {article.coverImage && (
        <section className={`${EDITORIAL_CONTAINER} my-8 lg:my-12`}>
          <div className="relative aspect-[4/3] sm:aspect-[16/10] lg:aspect-[21/9] w-full overflow-hidden bg-stone-200 rounded-none border border-stone-300/70 shadow-none">
            <img
              src={article.coverImage}
              alt={article.title}
              className="w-full h-full object-cover object-center"
              loading="eager"
              fetchPriority="high"
            />
          </div>
          <p className="text-xs sm:text-sm text-stone-600 text-center mt-3.5 font-normal">
            {article.imageCaption?.trim()
              ? article.imageCaption.trim()
              : `Architectural Monograph & Photographic Study · ${article.tag || 'Southeast Asia Archive'}`}
          </p>
        </section>
      )}

      {/* ── 3. Editorial Essay Layout (4-col Sidebar + 8-col Essay) ─ */}
      <article className={`${EDITORIAL_CONTAINER} my-8 lg:my-12`}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-start">
          {/* Left Sticky Dispatch Index */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28 border-t lg:border-t-0 lg:border-r border-stone-300/80 pt-6 lg:pt-0 lg:pr-10 space-y-5">
            <div>
              <span className="text-xs uppercase tracking-[0.24em] text-[#8A6518] font-semibold block mb-1.5">
                DISPATCH ARCHIVE
              </span>
              <p className="text-sm text-stone-700 font-normal leading-relaxed max-w-xl">
                Schneitec Property Editorial &amp; Spatial Architecture Directorate
              </p>
            </div>
            <div className="border-t border-stone-200/80 pt-4 grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="block text-[11px] uppercase tracking-wider text-stone-600 font-semibold">
                  Category
                </span>
                <span className="font-medium text-stone-900 mt-0.5 block">
                  {(article.category || 'DISPATCH').toUpperCase()}
                </span>
              </div>
              <div>
                <span className="block text-[11px] uppercase tracking-wider text-stone-600 font-semibold">
                  Reading Time
                </span>
                <span className="font-medium text-stone-900 mt-0.5 block">
                  {readTimeDisplay}
                </span>
              </div>
            </div>
          </aside>

          {/* Right Essay Body (Prose constrained for comfortable ~65-char read width) */}
          <div className="lg:col-span-8">
            {contentBlocks.length > 0 ? (
              <div className="w-full text-base sm:text-[17px] font-normal leading-relaxed text-stone-700 space-y-6">
                {contentBlocks.map((block, idx) => {
                  if (block.type === 'quote') {
                    return (
                      <blockquote
                        key={idx}
                        className="max-w-2xl border-y border-stone-300 py-6 sm:py-8 my-8 px-4 sm:px-6 text-left font-serif text-xl sm:text-2xl font-normal italic text-stone-900 leading-relaxed"
                      >
                        “{cleanQuote(block.text)}”
                      </blockquote>
                    )
                  }

                  return (
                    <div key={idx} className="space-y-6">
                      <p
                        className="max-w-2xl leading-relaxed text-stone-700 font-normal"
                        dangerouslySetInnerHTML={{ __html: block.text }}
                      />

                      {/* Secondary 2-column image gallery after the first standard paragraph if subImages exist */}
                      {idx === 0 && validSubImages.length > 0 && (
                        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6 my-10">
                          {validSubImages.map((sub, sIdx) => (
                            <div key={sIdx} className="space-y-2">
                              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-none bg-stone-200 border border-stone-300/70 shadow-none">
                                <img
                                  src={sub.url}
                                  alt={sub.caption || `${article.title} - visual study ${sIdx + 1}`}
                                  className="w-full h-full object-cover transition-transform duration-700 ease-out hover:scale-105"
                                  loading="lazy"
                                />
                              </div>
                              {sub.caption && (
                                <p className="text-xs sm:text-sm text-stone-600 font-normal leading-relaxed">
                                  {sub.caption}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Fallback to legacy galleryImages if no subImages provided */}
                      {idx === 0 && validSubImages.length === 0 && galleryImages.length > 0 && (
                        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6 my-10">
                          {galleryImages.slice(0, 4).map((src, gIdx) => (
                            <div
                              key={gIdx}
                              className="relative aspect-[4/3] w-full overflow-hidden rounded-none bg-stone-200 border border-stone-300/70 shadow-none"
                            >
                              <img
                                src={src}
                                alt={`${article.title} - visual study ${gIdx + 1}`}
                                className="w-full h-full object-cover transition-transform duration-700 ease-out hover:scale-105"
                                loading="lazy"
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })}

                {/* Legacy quote fallback if article.quote exists and no pull-quote was parsed in content */}
                {article.quote && !contentBlocks.some((b) => b.type === 'quote') && (
                  <blockquote className="max-w-2xl border-y border-stone-300 py-6 sm:py-8 my-8 px-4 sm:px-6 text-left font-serif text-xl sm:text-2xl font-normal italic text-stone-900 leading-relaxed">
                    “{cleanQuote(article.quote)}”
                  </blockquote>
                )}
              </div>
            ) : (
              <div className="w-full text-base sm:text-[17px] font-normal leading-relaxed text-stone-700 space-y-6">
                {article.excerpt && (
                  <p className="max-w-2xl leading-relaxed">{article.excerpt}</p>
                )}
                {validSubImages.length > 0 && (
                  <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6 my-10">
                    {validSubImages.map((sub, sIdx) => (
                      <div key={sIdx} className="space-y-2">
                        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-none bg-stone-200 border border-stone-300/70 shadow-none">
                          <img
                            src={sub.url}
                            alt={sub.caption || `${article.title} - visual study ${sIdx + 1}`}
                            className="w-full h-full object-cover transition-transform duration-700 ease-out hover:scale-105"
                            loading="lazy"
                          />
                        </div>
                        {sub.caption && (
                          <p className="text-xs sm:text-sm text-stone-600 font-normal leading-relaxed">
                            {sub.caption}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                {article.quote && (
                  <blockquote className="max-w-2xl border-y border-stone-300 py-6 sm:py-8 my-8 px-4 sm:px-6 text-left font-serif text-xl sm:text-2xl font-normal italic text-stone-900 leading-relaxed">
                    “{cleanQuote(article.quote)}”
                  </blockquote>
                )}
              </div>
            )}
          </div>
        </div>
      </article>

      {/* ── 4. Symmetric Prev / Next Dispatch Bar ──────────────────── */}
      {prevArticle && nextArticle && (
        <section className={`${EDITORIAL_CONTAINER} my-10 lg:my-14`}>
          <div className="w-full border-y border-stone-300/80 grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-stone-300/80 bg-white">
            {/* Left cell: Previous Dispatch */}
            <Link
              to={`/news/${prevArticle.slug || prevArticle.id}`}
              className="p-6 sm:p-8 text-left group block hover:bg-stone-50 transition-colors focus:outline-none min-h-[44px]"
            >
              <span className="text-xs uppercase tracking-[0.22em] text-stone-600 group-hover:text-[#8A6518] transition-colors flex items-center gap-1.5 mb-2 font-semibold">
                <ArrowLeft size={12} className="transition-transform duration-300 group-hover:-translate-x-1" />
                PREVIOUS DISPATCH
              </span>
              <h4 className="font-serif text-base sm:text-lg font-normal text-stone-900 line-clamp-2 leading-snug group-hover:text-[#8A6518] transition-colors">
                {prevArticle.title}
              </h4>
            </Link>

            {/* Right cell: Next Dispatch */}
            <Link
              to={`/news/${nextArticle.slug || nextArticle.id}`}
              className="p-6 sm:p-8 text-left md:text-right group block hover:bg-stone-50 transition-colors focus:outline-none min-h-[44px]"
            >
              <span className="text-xs uppercase tracking-[0.22em] text-stone-600 group-hover:text-[#8A6518] transition-colors flex items-center md:justify-end gap-1.5 mb-2 font-semibold">
                NEXT DISPATCH
                <ArrowRight size={12} className="transition-transform duration-300 group-hover:translate-x-1" />
              </span>
              <h4 className="font-serif text-base sm:text-lg font-normal text-stone-900 line-clamp-2 leading-snug group-hover:text-[#8A6518] transition-colors">
                {nextArticle.title}
              </h4>
            </Link>
          </div>
        </section>
      )}

      {/* ── 5. Related Dispatches Section ──────────────────────────── */}
      {relatedArticles.length > 0 && (
        <section className={`${EDITORIAL_CONTAINER} mt-10 lg:mt-14`}>
          <div className="mb-8 lg:mb-10 border-b border-stone-300/80 pb-4">
            <span className="text-xs uppercase tracking-[0.25em] text-[#8A6518] font-semibold block mb-1.5">
              CURATED ARCHIVE
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl font-normal text-stone-900">
              Related Dispatches
            </h3>
          </div>

          <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {relatedArticles.map((rel) => (
              <Link
                key={rel.id}
                to={`/news/${rel.slug || rel.id}`}
                className="group flex flex-col bg-white border border-stone-300/70 focus:outline-none"
              >
                <div className="relative aspect-[4/3] sm:aspect-[16/10] w-full overflow-hidden bg-stone-200 rounded-none border-b border-stone-300/70 shadow-none">
                  {rel.coverImage ? (
                    <img
                      src={rel.coverImage}
                      alt={rel.title}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-stone-600 text-xs uppercase tracking-widest font-mono">
                      NO VISUAL
                    </div>
                  )}
                </div>
                <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between">
                  <div>
                    <span className="text-xs uppercase tracking-[0.2em] text-[#8A6518] font-semibold mb-1.5 block">
                      {(rel.category || 'DISPATCH').toUpperCase()} · {rel.date}
                    </span>
                    <h4 className="font-serif text-base sm:text-lg font-normal text-stone-900 leading-snug line-clamp-2 group-hover:text-[#8A6518] transition-colors">
                      {rel.title}
                    </h4>
                    {rel.excerpt && (
                      <p className="text-sm font-normal text-stone-700 line-clamp-2 mt-2 leading-relaxed">
                        {rel.excerpt}
                      </p>
                    )}
                  </div>
                  <span className="inline-flex items-center min-h-[36px] gap-1.5 text-xs font-semibold tracking-[0.2em] uppercase text-stone-900 mt-4 group-hover:text-[#8A6518] transition-colors">
                    READ DISPATCH
                    <ArrowRight size={12} className="transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </motion.main>
  )
}
