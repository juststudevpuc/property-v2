import { useState, useEffect, useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Share2, Check } from 'lucide-react'
import { fetchPublicNews, fetchPublicNewsDetail } from '@/lib/api'
import { parseEditorialContent, computeReadTime, cleanQuote } from '@/lib/newsParser'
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
      <div className="min-h-screen bg-[#faf8f6] text-stone-900 pt-32 sm:pt-40 pb-32 flex flex-col items-center justify-center select-none">
        <div className="w-6 h-6 border-2 border-stone-300 border-t-stone-800 rounded-none animate-spin" />
        <span className="text-[11px] uppercase tracking-[0.25em] text-stone-500 mt-4 font-medium">
          Loading Dispatch...
        </span>
      </div>
    )
  }

  // Clean 404 / Dispatch Not Found state
  if (notFound || !article) {
    return (
      <div className="min-h-screen bg-[#faf8f6] text-stone-900 pt-32 sm:pt-40 pb-32 select-none">
        <div className="max-w-3xl mx-auto px-6 sm:px-10 text-center py-24 border-y border-stone-200/80">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#c4a35a] font-medium mb-3">
            ARCHIVE NOTICE
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-light text-stone-900 mb-4">
            Dispatch Not Found
          </h1>
          <p className="text-sm font-light text-stone-600 max-w-md mx-auto mb-8 leading-relaxed">
            The requested publication does not exist, has been withdrawn from circulation, or is currently unpublished.
          </p>
          <Link
            to="/news"
            className="inline-flex items-center gap-2 rounded-none bg-stone-900 px-6 py-3 text-xs uppercase font-medium text-white hover:bg-[#18392f] transition-colors tracking-widest shadow-none"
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
      className="min-h-screen bg-[#faf8f6] text-stone-900 pt-28 pb-24 md:pt-36 md:pb-32 select-none"
    >
      {/* ── 1. Top Return Bar & Centered Editorial Header ──────────── */}
      <header className="max-w-5xl mx-auto px-6 sm:px-10 lg:px-16 mb-10 md:mb-14">
        {/* Centered Return Breadcrumb */}
        <div className="flex items-center justify-center mb-8 sm:mb-10">
          <Link
            to="/news"
            className="group inline-flex items-center gap-2 text-xs uppercase tracking-[0.24em] font-medium text-stone-500 hover:text-stone-950 transition-colors"
          >
            <ArrowLeft size={13} className="transition-transform duration-300 group-hover:-translate-x-1" />
            <span>Back to Dispatches</span>
          </Link>
        </div>

        {/* Centered Title Block */}
        <div className="w-full text-center">
          {/* Eyebrow with auto-computed read time */}
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#c4a35a] font-medium mb-4">
            {(article.category || 'DISPATCH').toUpperCase()} · {article.date || 'EDITORIAL'} · {readTimeDisplay}
          </p>

          {/* Headline */}
          <h1 className="font-serif text-3xl sm:text-5xl font-light tracking-tight leading-[1.15] text-stone-900 max-w-4xl mx-auto">
            {article.title}
          </h1>

          {/* Lead Excerpt */}
          {article.excerpt && (
            <p className="text-base sm:text-lg font-light text-stone-600 leading-relaxed mt-5 max-w-3xl mx-auto">
              {article.excerpt}
            </p>
          )}
        </div>

        {/* Symmetric Metadata Strip: flush with left/right edges */}
        <div className="w-full border-y border-stone-200/80 py-4 mt-8 grid grid-cols-3 items-center text-center text-[11px] uppercase tracking-[0.2em] text-stone-500">
          {/* Left slot: Written By */}
          <div className="border-r border-stone-200/80 pr-2 sm:pr-4">
            <span className="block text-[9px] tracking-[0.24em] text-stone-400 mb-0.5">WRITTEN BY</span>
            <span className="font-medium text-stone-800 normal-case tracking-normal text-xs sm:text-[13px] line-clamp-1">
              {article.author || 'Editorial Desk'}
            </span>
          </div>

          {/* Center slot: Location */}
          <div className="px-2 sm:px-4">
            <span className="block text-[9px] tracking-[0.24em] text-stone-400 mb-0.5">LOCATION</span>
            <span className="font-medium text-stone-800 normal-case tracking-normal text-xs sm:text-[13px] line-clamp-1">
              Bangkok Studio
            </span>
          </div>

          {/* Right slot: Interactive Copy Link */}
          <div className="border-l border-stone-200/80 pl-2 sm:pl-4 flex justify-center">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 text-xs text-stone-700 hover:text-stone-950 transition-colors cursor-pointer tracking-[0.16em] uppercase focus:outline-none"
              aria-label="Copy link to dispatch"
            >
              {copied ? (
                <>
                  <Check size={13} className="text-[#c4a35a]" />
                  <span className="text-[#c4a35a] font-medium">COPIED</span>
                </>
              ) : (
                <>
                  <Share2 size={13} className="text-stone-400" />
                  <span>COPY LINK</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* ── 2. Full-Width Symmetric Cover Frame ────────────────────── */}
      {article.coverImage && (
        <section className="max-w-5xl mx-auto px-6 sm:px-10 lg:px-16 my-10 md:my-14">
          <div className="relative aspect-[16/9] md:aspect-[21/9] w-full overflow-hidden bg-stone-200 rounded-none border border-stone-300/60 shadow-none">
            <img
              src={article.coverImage}
              alt={article.title}
              className="w-full h-full object-cover object-center"
              loading="eager"
              fetchPriority="high"
            />
          </div>
          <p className="text-xs text-stone-500 text-center mt-3.5 tracking-wide italic">
            {article.imageCaption?.trim()
              ? article.imageCaption.trim()
              : `Architectural Monograph & Photographic Study · ${article.tag || 'Bangkok Metropolis'}`}
          </p>
        </section>
      )}

      {/* ── 3. Balanced Article Body & Symmetric Pull-Quotes ────────── */}
      <article className="max-w-5xl mx-auto px-6 sm:px-10 lg:px-16 my-10 md:my-14">
        {contentBlocks.length > 0 ? (
          <div className="w-full text-base sm:text-[17px] font-light leading-[1.85] text-stone-700 space-y-6">
            {contentBlocks.map((block, idx) => {
              if (block.type === 'quote') {
                return (
                  <blockquote
                    key={idx}
                    className="w-full border-y border-stone-300/80 py-8 my-10 px-6 text-center font-serif text-xl sm:text-2xl font-light italic text-stone-900 leading-relaxed"
                  >
                    “{cleanQuote(block.text)}”
                  </blockquote>
                )
              }

              return (
                <div key={idx} className="space-y-6">
                  <p
                    className="leading-[1.85]"
                    dangerouslySetInnerHTML={{ __html: block.text }}
                  />

                  {/* Secondary 2-column image gallery after the first standard paragraph if subImages exist */}
                  {idx === 0 && validSubImages.length > 0 && (
                    <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6 my-12">
                      {validSubImages.map((sub, sIdx) => (
                        <div key={sIdx} className="space-y-2">
                          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-none bg-stone-200 border border-stone-300/60 shadow-none">
                            <img
                              src={sub.url}
                              alt={sub.caption || `${article.title} - visual study ${sIdx + 1}`}
                              className="w-full h-full object-cover transition-transform duration-700 ease-out hover:scale-105"
                              loading="lazy"
                            />
                          </div>
                          {sub.caption && (
                            <p className="text-xs text-stone-500 text-center font-light italic leading-relaxed">
                              {sub.caption}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Fallback to legacy galleryImages if no subImages provided */}
                  {idx === 0 && validSubImages.length === 0 && galleryImages.length > 0 && (
                    <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6 my-12">
                      {galleryImages.slice(0, 4).map((src, gIdx) => (
                        <div
                          key={gIdx}
                          className="relative aspect-[4/3] w-full overflow-hidden rounded-none bg-stone-200 border border-stone-300/60 shadow-none"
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
              <blockquote className="w-full border-y border-stone-300/80 py-8 my-10 px-6 text-center font-serif text-xl sm:text-2xl font-light italic text-stone-900 leading-relaxed">
                “{cleanQuote(article.quote)}”
              </blockquote>
            )}
          </div>
        ) : (
          <div className="w-full text-base sm:text-[17px] font-light leading-[1.85] text-stone-700 space-y-6">
            {article.excerpt && (
              <p className="leading-[1.85]">{article.excerpt}</p>
            )}
            {validSubImages.length > 0 && (
              <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6 my-12">
                {validSubImages.map((sub, sIdx) => (
                  <div key={sIdx} className="space-y-2">
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-none bg-stone-200 border border-stone-300/60 shadow-none">
                      <img
                        src={sub.url}
                        alt={sub.caption || `${article.title} - visual study ${sIdx + 1}`}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out hover:scale-105"
                        loading="lazy"
                      />
                    </div>
                    {sub.caption && (
                      <p className="text-xs text-stone-500 text-center font-light italic leading-relaxed">
                        {sub.caption}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
            {article.quote && (
              <blockquote className="w-full border-y border-stone-300/80 py-8 my-10 px-6 text-center font-serif text-xl sm:text-2xl font-light italic text-stone-900 leading-relaxed">
                “{cleanQuote(article.quote)}”
              </blockquote>
            )}
          </div>
        )}

        {/* Monograph Editorial Stamp */}
        <div className="text-center pt-10 border-t border-stone-200/80 mt-16">
          <span className="text-[10px] uppercase tracking-[0.28em] text-[#c4a35a] font-medium block mb-1.5">
            DISPATCH ARCHIVE
          </span>
          <p className="text-xs text-stone-500 font-light italic">
            The Creators HQ Editorial &amp; Spatial Architecture Directorate
          </p>
        </div>
      </article>

      {/* ── 4. Symmetric Prev / Next Dispatch Bar ──────────────────── */}
      {prevArticle && nextArticle && (
        <section className="max-w-5xl mx-auto px-6 sm:px-10 lg:px-16 my-10 md:my-14">
          <div className="w-full border-y border-stone-200/80 grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-stone-200/80 bg-stone-50/40">
            {/* Left cell: Previous Dispatch */}
            <Link
              to={`/news/${prevArticle.slug || prevArticle.id}`}
              className="p-6 sm:p-8 text-left group block hover:bg-stone-100/70 transition-colors focus:outline-none"
            >
              <span className="text-[10px] uppercase tracking-[0.25em] text-stone-400 group-hover:text-[#c4a35a] transition-colors flex items-center gap-1.5 mb-2 font-medium">
                <ArrowLeft size={12} className="transition-transform duration-300 group-hover:-translate-x-1" />
                PREVIOUS DISPATCH
              </span>
              <h4 className="font-serif text-base sm:text-lg font-light text-stone-900 line-clamp-2 leading-snug group-hover:text-stone-700 transition-colors">
                {prevArticle.title}
              </h4>
            </Link>

            {/* Right cell: Next Dispatch */}
            <Link
              to={`/news/${nextArticle.slug || nextArticle.id}`}
              className="p-6 sm:p-8 text-right group block hover:bg-stone-100/70 transition-colors focus:outline-none"
            >
              <span className="text-[10px] uppercase tracking-[0.25em] text-stone-400 group-hover:text-[#c4a35a] transition-colors flex items-center justify-end gap-1.5 mb-2 font-medium">
                NEXT DISPATCH
                <ArrowRight size={12} className="transition-transform duration-300 group-hover:translate-x-1" />
              </span>
              <h4 className="font-serif text-base sm:text-lg font-light text-stone-900 line-clamp-2 leading-snug group-hover:text-stone-700 transition-colors">
                {nextArticle.title}
              </h4>
            </Link>
          </div>
        </section>
      )}

      {/* ── 5. Related Dispatches Section ──────────────────────────── */}
      {relatedArticles.length > 0 && (
        <section className="max-w-5xl mx-auto px-6 sm:px-10 lg:px-16 mt-10 md:mt-14">
          <div className="text-center mb-10 md:mb-12">
            <span className="text-[11px] uppercase tracking-[0.28em] text-[#c4a35a] font-medium block mb-2">
              CURATED ARCHIVE
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl font-light text-stone-900">
              Related Dispatches
            </h3>
          </div>

          <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-8">
            {relatedArticles.map((rel) => (
              <Link
                key={rel.id}
                to={`/news/${rel.slug || rel.id}`}
                className="group flex flex-col focus:outline-none"
              >
                <div className="relative aspect-[16/11] w-full overflow-hidden bg-stone-200 rounded-none border border-stone-300/60 shadow-none">
                  {rel.coverImage ? (
                    <img
                      src={rel.coverImage}
                      alt={rel.title}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-stone-400 text-xs uppercase tracking-widest font-mono">
                      NO VISUAL
                    </div>
                  )}
                </div>
                <div className="mt-5 flex flex-col flex-1">
                  <span className="text-[10px] uppercase tracking-[0.22em] text-[#c4a35a] font-medium mb-1.5">
                    {(rel.category || 'DISPATCH').toUpperCase()} · {rel.date}
                  </span>
                  <h4 className="font-serif text-base sm:text-lg font-light text-stone-900 leading-snug line-clamp-2 group-hover:text-stone-600 transition-colors">
                    {rel.title}
                  </h4>
                  {rel.excerpt && (
                    <p className="text-xs font-light text-stone-600 line-clamp-2 mt-2 leading-relaxed">
                      {rel.excerpt}
                    </p>
                  )}
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.2em] uppercase text-stone-900 mt-4 group-hover:text-[#c4a35a] transition-colors">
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
