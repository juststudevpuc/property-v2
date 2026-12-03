import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronRight, ArrowUpRight } from 'lucide-react'
import { fetchPublicNews } from '@/lib/api'
import { EDITORIAL_CONTAINER, EDITORIAL_SECTION } from '@/lib/layout'
import type { NewsItem } from '@/types'

interface LatestNewsSectionProps {
  articles?: NewsItem[]
  loading?: boolean
  error?: string | null
  onRetry?: () => void
}

export default function LatestNewsSection({
  articles: propArticles,
  loading: propLoading,
  error: propError,
  onRetry,
}: LatestNewsSectionProps = {}) {
  const [internalArticles, setInternalArticles] = useState<NewsItem[]>([])
  const [internalLoading, setInternalLoading] = useState(true)

  const isControlled = propArticles !== undefined
  const latestArticles = (isControlled ? propArticles : internalArticles).slice(0, 4)
  const loading = propLoading !== undefined ? propLoading : internalLoading

  useEffect(() => {
    if (isControlled) return
    let isMounted = true

    fetchPublicNews()
      .then((items) => {
        if (isMounted) {
          setInternalArticles(items)
        }
      })
      .catch((err) => {
        console.warn('Failed to load dispatches for homepage:', err)
        if (isMounted) {
          setInternalArticles([])
        }
      })
      .finally(() => {
        if (isMounted) {
          setInternalLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [isControlled])

  if (!loading && latestArticles.length === 0 && !propError) {
    return null
  }

  return (
    <section
      className={`relative bg-[#faf8f6] ${EDITORIAL_SECTION} overflow-hidden`}
      aria-label="Latest News"
    >
      <div className={EDITORIAL_CONTAINER}>
        {/* ── Editorial Header Row ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.7, ease: [0.165, 0.84, 0.44, 1] }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-8 lg:mb-12"
        >
          <div>
            <div className="flex items-center gap-3 mb-3">
              <span className="w-8 h-[1px] bg-[#8A6518]" />
              <span className="text-xs uppercase tracking-[0.25em] text-[#8A6518] font-semibold">
                EDITORIAL JOURNAL
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-normal text-stone-900 tracking-tight leading-[1.2]">
              Latest News &amp; Perspectives
            </h2>
          </div>

          <Link
            to="/news"
            className="hidden sm:inline-flex items-center gap-2 min-h-[44px] text-xs uppercase tracking-wider text-stone-900 hover:text-[#8A6518] font-semibold pb-1 border-b-2 border-[#8A6518] transition-colors shrink-0"
            aria-label="View all chronicles"
          >
            <span>View All Articles</span>
            <ChevronRight size={15} />
          </Link>
        </motion.div>

        {/* ── Editorial Journal Card Grid ── */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="flex flex-col justify-between h-full bg-white rounded-none overflow-hidden border border-stone-200 animate-pulse"
              >
                <div className="aspect-[16/10] bg-stone-200 rounded-none" />
                <div className="p-6 space-y-3">
                  <div className="flex justify-between">
                    <div className="h-3 w-16 bg-stone-200 rounded-none" />
                    <div className="h-3 w-14 bg-stone-200 rounded-none" />
                  </div>
                  <div className="h-5 w-4/5 bg-stone-200 rounded-none" />
                  <div className="h-3 w-full bg-stone-200 rounded-none" />
                  <div className="h-3 w-2/3 bg-stone-200 rounded-none" />
                </div>
              </div>
            ))}
          </div>
        ) : propError && latestArticles.length === 0 ? (
          <div className="w-full py-10 px-6 border border-dashed border-stone-300 bg-white text-center rounded-none">
            <p className="text-sm text-stone-700 font-normal mb-4">{propError}</p>
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="min-h-[44px] px-6 py-2.5 bg-[#1C1917] text-white text-xs uppercase tracking-wider font-semibold rounded-none hover:bg-[#8A6518] transition-colors cursor-pointer"
              >
                Retry Loading Dispatches
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {latestArticles.map((article, idx) => (
              <motion.div
                key={article.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{
                  duration: 0.6,
                  delay: idx * 0.08,
                  ease: [0.165, 0.84, 0.44, 1],
                }}
              >
                <Link
                  to={`/news/${article.slug || article.id}`}
                  className="group flex flex-col justify-between h-full bg-white rounded-none overflow-hidden border border-stone-300/70 shadow-none hover:border-[#8A6518]/60 transition-all duration-300"
                >
                  {/* Image Atop with Clear Aspect Ratio */}
                  <div className="aspect-[16/10] overflow-hidden relative bg-stone-200 rounded-none">
                    <img
                      src={article.coverImage}
                      alt={article.title}
                      className="w-full h-full object-cover object-center transform group-hover:scale-105 transition-transform duration-700 ease-out"
                      loading="lazy"
                    />
                    {(article.category || article.tag) && (
                      <span className="absolute top-3 left-3 z-10 text-[11px] font-semibold tracking-[0.18em] uppercase text-stone-900 bg-white/95 backdrop-blur-md px-3 py-1 rounded-none border border-stone-300 shadow-none">
                        {article.category || article.tag}
                      </span>
                    )}
                  </div>

                  {/* Editorial Content Below Image */}
                  <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between">
                    <div>
                      {/* Category Label & Date */}
                      <div className="flex items-center justify-between text-xs mb-2.5 gap-2">
                        <span className="uppercase tracking-[0.18em] text-[#8A6518] font-semibold">
                          {article.category || 'PRESS'}
                        </span>
                        <span className="text-stone-600 font-mono text-xs font-normal">
                          {article.date}
                        </span>
                      </div>

                      {/* Title in Deep Ink */}
                      <h3 className="text-base sm:text-lg font-medium text-stone-900 group-hover:text-[#8A6518] transition-colors leading-snug line-clamp-2 mb-2.5">
                        {article.title}
                      </h3>

                      {/* Excerpt */}
                      <p className="text-sm text-stone-700 font-normal leading-relaxed line-clamp-2 mb-4">
                        {article.excerpt}
                      </p>
                    </div>

                    {/* Hairline Separator & Action */}
                    <div className="pt-3 border-t border-stone-200/80 flex items-center justify-between text-xs uppercase tracking-wider font-semibold text-stone-900 group-hover:text-[#8A6518] transition-colors">
                      <span>Read Chronicle</span>
                      <ArrowUpRight size={14} className="transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}

        {/* Mobile View All Link */}
        <div className="flex sm:hidden justify-center mt-8">
          <Link
            to="/news"
            className="inline-flex items-center justify-center min-h-[44px] px-4 gap-2 text-xs font-semibold tracking-[0.2em] uppercase text-stone-900 hover:text-[#8A6518] transition-colors border-b-2 border-[#8A6518]"
          >
            <span>View All Articles</span>
            <ChevronRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  )
}
