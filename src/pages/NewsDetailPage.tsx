import { useState, useEffect, useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Share2, Check } from 'lucide-react'
import { NEWS_ITEMS } from '@/data/news'

export default function NewsDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const [copied, setCopied] = useState(false)

  // Scroll to top on slug change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [slug])

  // Resolve current article
  const currentIndex = useMemo(() => {
    return NEWS_ITEMS.findIndex((n) => n.slug === slug || n.id === slug)
  }, [slug])

  const safeIndex = currentIndex !== -1 ? currentIndex : 0
  const article = NEWS_ITEMS[safeIndex] || NEWS_ITEMS[0]

  // Symmetric previous / next article calculation (wraps around circularly)
  const prevIndex = (safeIndex - 1 + NEWS_ITEMS.length) % NEWS_ITEMS.length
  const nextIndex = (safeIndex + 1) % NEWS_ITEMS.length
  const prevArticle = NEWS_ITEMS[prevIndex]
  const nextArticle = NEWS_ITEMS[nextIndex]

  // Related dispatches: prioritize same category, fallback to others, exactly 3 items
  const relatedArticles = useMemo(() => {
    const others = NEWS_ITEMS.filter((n) => n.id !== article.id)
    const sameCategory = others.filter(
      (n) => n.category && article.category && n.category.toUpperCase() === article.category.toUpperCase()
    )
    const differentCategory = others.filter(
      (n) => !article.category || !n.category || n.category.toUpperCase() !== article.category.toUpperCase()
    )
    return [...sameCategory, ...differentCategory].slice(0, 3)
  }, [article])

  const galleryImages = useMemo(() => {
    if (article.gallery && article.gallery.length > 0) {
      return article.gallery
    }
    return []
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
    if (navigator.share) {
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
          {/* Eyebrow */}
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#c4a35a] font-medium mb-4">
            {(article.category || 'DISPATCH').toUpperCase()} · {article.date} · {article.readTime || '4 min read'}
          </p>

          {/* Headline */}
          <h1 className="font-serif text-3xl sm:text-5xl font-light tracking-tight leading-[1.15] text-stone-900 max-w-4xl mx-auto">
            {article.title}
          </h1>

          {/* Lead Excerpt */}
          <p className="text-base sm:text-lg font-light text-stone-600 leading-relaxed mt-5 max-w-3xl mx-auto">
            {article.excerpt}
          </p>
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
          Architectural Monograph &amp; Photographic Study · {article.tag || 'Bangkok Metropolis'}
        </p>
      </section>

      {/* ── 3. Balanced Article Body & Symmetric Pull-Quotes ────────── */}
      <article className="max-w-5xl mx-auto px-6 sm:px-10 lg:px-16 my-10 md:my-14">
        {article.content && article.content.length > 0 ? (
          <div className="w-full text-base sm:text-[17px] font-light leading-[1.85] text-stone-700 space-y-6">
            {/* Paragraph 1 */}
            <p dangerouslySetInnerHTML={{ __html: article.content[0] }} />

            {/* Paragraph 2 if present */}
            {article.content.length > 1 && (
              <p dangerouslySetInnerHTML={{ __html: article.content[1] }} />
            )}

            {/* Pull-Quote Block: spans exact width of head image with horizontal hairlines */}
            {article.quote && (
              <blockquote className="w-full border-y border-stone-300/80 py-8 my-12 px-6 text-center font-serif text-xl sm:text-2xl font-light italic text-stone-900 leading-relaxed">
                “{article.quote}”
              </blockquote>
            )}

            {/* Secondary 2-Column Image Gallery: outer edges flush with head image */}
            {galleryImages.length > 0 && (
              <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6 my-12">
                {galleryImages.slice(0, 4).map((src, idx) => (
                  <div
                    key={idx}
                    className="relative aspect-[4/3] w-full overflow-hidden rounded-none bg-stone-200 border border-stone-300/60 shadow-none"
                  >
                    <img
                      src={src}
                      alt={`${article.title} - visual study ${idx + 1}`}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Remaining Paragraphs */}
            {article.content.slice(2).map((para, idx) => (
              <p key={idx} dangerouslySetInnerHTML={{ __html: para }} />
            ))}
          </div>
        ) : (
          <div className="w-full text-base sm:text-[17px] font-light leading-[1.85] text-stone-700 space-y-6">
            <p>{article.excerpt}</p>
            {article.quote && (
              <blockquote className="w-full border-y border-stone-300/80 py-8 my-12 px-6 text-center font-serif text-xl sm:text-2xl font-light italic text-stone-900 leading-relaxed">
                “{article.quote}”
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

      {/* ── 5. Related Dispatches Section ──────────────────────────── */}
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
                <img
                  src={rel.coverImage}
                  alt={rel.title}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  loading="lazy"
                />
              </div>
              <div className="mt-5 flex flex-col flex-1">
                <span className="text-[10px] uppercase tracking-[0.22em] text-[#c4a35a] font-medium mb-1.5">
                  {(rel.category || 'DISPATCH').toUpperCase()} · {rel.date}
                </span>
                <h4 className="font-serif text-base sm:text-lg font-light text-stone-900 leading-snug line-clamp-2 group-hover:text-stone-600 transition-colors">
                  {rel.title}
                </h4>
                <p className="text-xs font-light text-stone-600 line-clamp-2 mt-2 leading-relaxed">
                  {rel.excerpt}
                </p>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.2em] uppercase text-stone-900 mt-4 group-hover:text-[#c4a35a] transition-colors">
                  READ DISPATCH
                  <ArrowRight size={12} className="transition-transform duration-300 group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </motion.main>
  )
}
