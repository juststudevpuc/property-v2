import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { fetchPublicNews, type PublicNewsArticle } from '@/lib/api'
import { EDITORIAL_CONTAINER, EDITORIAL_PAGE_OFFSET } from '@/lib/layout'

const CATEGORIES = ['All', 'PROMOTION', 'CSR', 'PROJECT', 'INSPIRATION'] as const
type Category = (typeof CATEGORIES)[number]

export default function NewsPage() {
  const [activeCategory, setActiveCategory] = useState<Category>('All')
  const [articles, setArticles] = useState<PublicNewsArticle[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadNews = () => {
    setLoading(true)
    setError(null)
    fetchPublicNews()
      .then((liveItems) => {
        setArticles(liveItems)
      })
      .catch((err) => {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load dispatches from the archive.'
        )
        setArticles([])
      })
      .finally(() => {
        setLoading(false)
      })
  }

  useEffect(() => {
    loadNews()
  }, [])

  // Newest published dispatch from CMS automatically leads the page
  const featuredArticle = articles[0] ?? null

  const filteredNews = useMemo(() => {
    if (activeCategory === 'All') return articles
    return articles.filter(
      (item) => item.category?.toUpperCase() === activeCategory.toUpperCase()
    )
  }, [articles, activeCategory])

  const handleExploreCategory = (cat?: string) => {
    if (!cat) return
    const matchedCategory = CATEGORIES.find(
      (c) => c.toUpperCase() === cat.toUpperCase()
    )
    if (matchedCategory) {
      setActiveCategory(matchedCategory)
    }
    const collectionEl = document.getElementById('collection-section')
    if (collectionEl) {
      collectionEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <div className={`bg-[#faf8f6] text-stone-900 ${EDITORIAL_PAGE_OFFSET} select-none`}>
      <div className={EDITORIAL_CONTAINER}>
        {/* ── 1. Featured Headline Section (5/7 Photo-Led Split) ──── */}
        {loading ? (
          <section
            aria-label="Loading Featured Headline Story"
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 xl:gap-12 items-center mb-12 lg:mb-16 pb-12 border-b border-stone-300/80 animate-pulse"
          >
            <div className="lg:col-span-5 flex flex-col justify-center space-y-4">
              <div className="h-3 w-36 bg-stone-200 rounded-none" />
              <div className="h-10 sm:h-12 w-4/5 bg-stone-200 rounded-none" />
              <div className="h-4 w-1/2 bg-stone-200 rounded-none" />
              <div className="flex gap-3 pt-4">
                <div className="h-11 w-32 bg-stone-200 rounded-none" />
                <div className="h-11 w-36 bg-stone-200 rounded-none" />
              </div>
            </div>
            <div className="lg:col-span-7">
              <div className="aspect-[4/3] sm:aspect-[16/10] w-full bg-stone-200 border border-stone-300/60 rounded-none" />
            </div>
          </section>
        ) : featuredArticle ? (
          <section
            aria-label="Featured Headline Story"
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 xl:gap-12 items-center mb-12 lg:mb-16 pb-12 border-b border-stone-300/80"
          >
            <div className="lg:col-span-5 flex flex-col justify-center max-w-xl">
              <div className="flex items-center gap-3 mb-3">
                <span className="w-8 h-[1px] bg-[#8A6518]" />
                <p className="font-display text-xs tracking-[0.25em] uppercase text-[#8A6518] font-semibold">
                  NEWS / FEATURED STORY
                </p>
              </div>

              <Link
                to={`/news/${featuredArticle.slug || featuredArticle.id}`}
                className="group focus:outline-none"
              >
                <h1 className="font-display font-normal text-3xl sm:text-4xl lg:text-5xl tracking-tight text-stone-900 leading-tight mb-4 group-hover:text-[#8A6518] transition-colors">
                  {featuredArticle.title}
                </h1>
              </Link>

              <p className="font-body text-xs sm:text-sm text-stone-600 font-normal mb-5">
                {featuredArticle.date} · {featuredArticle.category || 'FEATURED'}
              </p>

              {featuredArticle.excerpt && (
                <p className="font-body text-sm sm:text-base text-stone-700 font-normal leading-relaxed mb-6 line-clamp-3">
                  {featuredArticle.excerpt}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 mt-1">
                <Link
                  to={`/news/${featuredArticle.slug || featuredArticle.id}`}
                  className="inline-flex items-center justify-center min-h-[44px] rounded-none bg-[#1C1917] px-6 py-2.5 text-xs uppercase font-semibold text-white hover:bg-[#8A6518] transition-colors tracking-wider shadow-none"
                >
                  READ FULL STORY
                </Link>

                <button
                  type="button"
                  onClick={() => handleExploreCategory(featuredArticle.category)}
                  className="inline-flex items-center justify-center min-h-[44px] rounded-none border border-stone-400 px-6 py-2.5 text-xs uppercase font-semibold text-stone-900 hover:border-[#8A6518] hover:text-[#8A6518] transition-colors tracking-wider cursor-pointer shadow-none"
                >
                  EXPLORE {featuredArticle.category?.toUpperCase() || 'CATEGORY'}
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <Link
                to={`/news/${featuredArticle.slug || featuredArticle.id}`}
                className="group relative aspect-[4/3] sm:aspect-[16/10] w-full overflow-hidden rounded-none shadow-none block bg-stone-200 focus:outline-none border border-stone-300/70"
              >
                <img
                  src={featuredArticle.coverImage}
                  alt={featuredArticle.title}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  loading="eager"
                  fetchPriority="high"
                />

                {featuredArticle.category && (
                  <span className="absolute bottom-4 left-4 bg-white/95 text-stone-900 text-xs tracking-wider uppercase font-semibold px-3 py-1.5 rounded-none shadow-none border border-stone-300">
                    {featuredArticle.category}
                  </span>
                )}
              </Link>
            </div>
          </section>
        ) : null}

        {/* ── 2. Collection Section ──────────────────────────────── */}
        <div id="collection-section" className="scroll-mt-28">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-stone-300/80 mb-6 sm:mb-8">
            <h2 className="font-display text-2xl sm:text-3xl font-normal text-stone-900">
              Browse the collection
            </h2>
            <span className="font-display text-xs tracking-[0.25em] uppercase text-stone-600 font-semibold">
              {loading ? 'LOADING ARCHIVE...' : `${articles.length} STORIES`}
            </span>
          </div>

          <nav
            className="flex flex-wrap items-center gap-2.5 sm:gap-3 mb-10 sm:mb-12"
            aria-label="Filter news by category"
          >
            {CATEGORIES.map((category) => {
              const isActive = activeCategory === category
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`min-h-[44px] rounded-none px-5 py-2 text-xs font-semibold uppercase tracking-wider border transition-colors duration-200 cursor-pointer focus:outline-none shadow-none ${
                    isActive
                      ? 'bg-[#1C1917] text-white border-[#1C1917] shadow-none'
                      : 'bg-white border-stone-300 text-stone-900 hover:border-[#8A6518] hover:text-[#8A6518]'
                  }`}
                >
                  {category.toUpperCase()}
                </button>
              )
            })}
          </nav>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="space-y-4 animate-pulse">
                  <div className="aspect-[4/3] sm:aspect-[16/10] w-full bg-stone-200 border border-stone-300/60 rounded-none" />
                  <div className="h-3 w-24 bg-stone-200 rounded-none" />
                  <div className="h-6 w-4/5 bg-stone-200 rounded-none" />
                  <div className="h-3 w-1/3 bg-stone-200 rounded-none pt-2" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="py-16 px-6 border border-stone-300/80 bg-white text-center space-y-4 rounded-none">
              <p className="font-display text-xs tracking-[0.25em] uppercase text-red-700 font-semibold">
                {error}
              </p>
              <button
                type="button"
                onClick={loadNews}
                className="min-h-[44px] rounded-none border border-stone-900 px-6 py-2.5 text-xs uppercase font-semibold tracking-widest text-stone-900 hover:bg-stone-900 hover:text-white transition-colors cursor-pointer"
              >
                Retry Connection
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-10">
              <AnimatePresence mode="popLayout">
                {filteredNews.map((article) => (
                  <motion.article
                    layout
                    key={article.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="group flex flex-col bg-white border border-stone-300/70"
                  >
                    <Link
                      to={`/news/${article.slug || article.id}`}
                      className="flex flex-col h-full focus:outline-none"
                    >
                      <div className="relative aspect-[4/3] sm:aspect-[16/10] w-full overflow-hidden bg-stone-200 rounded-none border-b border-stone-300/70 shadow-none">
                        <img
                          src={article.coverImage}
                          alt={article.title}
                          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                          loading="lazy"
                        />
                      </div>

                      <div className="p-6 flex flex-col flex-1 justify-between">
                        <div>
                          <div className="flex items-center justify-between text-xs mb-3 gap-2">
                            <span className="font-display text-xs tracking-[0.22em] uppercase text-[#8A6518] font-semibold">
                              {article.category || 'Article'}
                            </span>
                            <time className="font-body text-xs text-stone-600 font-normal">
                              {article.date}
                            </time>
                          </div>

                          <h3 className="font-display text-xl sm:text-2xl font-normal text-stone-900 tracking-tight leading-snug transition-colors duration-300 group-hover:text-[#8A6518]">
                            {article.title}
                          </h3>
                        </div>

                        <div className="mt-5 pt-3 border-t border-stone-200/80 flex items-center justify-between min-h-[36px]">
                          <span className="font-display text-xs tracking-widest uppercase text-stone-900 font-semibold group-hover:text-[#8A6518] transition-colors duration-200">
                            Read Story
                          </span>
                          <span className="text-stone-900 group-hover:text-[#8A6518] text-sm transition-transform duration-300 group-hover:translate-x-1">
                            →
                          </span>
                        </div>
                      </div>
                    </Link>
                  </motion.article>
                ))}
              </AnimatePresence>

              {filteredNews.length === 0 && (
                <div className="col-span-full py-16 px-6 text-center border border-stone-300/70 bg-white rounded-none">
                  <p className="font-display text-xs tracking-[0.25em] uppercase text-stone-600 font-medium">
                    {articles.length === 0
                      ? 'No dispatches published in the archive yet.'
                      : 'No articles filed under this classification.'}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}