import { useState, useEffect, useMemo, useRef, type FormEvent } from 'react'
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Upload,
  Eye,
  EyeOff,
  Check,
  AlertCircle,
  Loader2,
  ExternalLink,
  Image as ImageIcon,
} from 'lucide-react'
import {
  fetchAdminNews,
  createAdminNews,
  updateAdminNews,
  deleteAdminNews,
  uploadAdminMedia,
  ApiError,
  type AdminNewsArticle,
  type NewsArticlePayload,
} from '@/lib/api'

const NEWS_CATEGORIES = ['PROMOTION', 'CSR', 'PROJECT', 'INSPIRATION'] as const

function formatTodayDateString(): string {
  return new Date()
    .toLocaleDateString('en-US', {
      month: 'long',
      day: '2-digit',
      year: 'numeric',
    })
    .toUpperCase()
}

function slugifyPreview(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

const EMPTY_FORM: NewsArticlePayload = {
  title: '',
  category: 'PROJECT',
  excerpt: '',
  content: '',
  image_url: '',
  date_string: formatTodayDateString(),
  is_published: true,
}

export default function NewsManagerPage() {
  const [articles, setArticles] = useState<AdminNewsArticle[]>([])
  const [loading, setLoading] = useState(true)
  const [pageError, setPageError] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  // Filters
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL')
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PUBLISHED' | 'DRAFT'>('ALL')

  // Drawer / Form State
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [editingArticle, setEditingArticle] = useState<AdminNewsArticle | null>(null)
  const [form, setForm] = useState<NewsArticlePayload>(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})

  // Inline Delete & Toggle Trackers
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [togglingId, setTogglingId] = useState<number | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev))
    }, 3500)
  }

  const loadArticles = async () => {
    setLoading(true)
    setPageError(null)
    try {
      const data = await fetchAdminNews()
      setArticles(data)
    } catch (err) {
      setPageError(err instanceof Error ? err.message : 'Failed to load news articles.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadArticles()
  }, [])

  const filteredArticles = useMemo(() => {
    return articles.filter((item) => {
      const matchesCategory =
        categoryFilter === 'ALL' ||
        item.category?.toUpperCase() === categoryFilter.toUpperCase()

      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'PUBLISHED' && item.is_published) ||
        (statusFilter === 'DRAFT' && !item.is_published)

      const q = searchQuery.trim().toLowerCase()
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.date_string ?? '').toLowerCase().includes(q)

      return matchesCategory && matchesStatus && matchesSearch
    })
  }, [articles, categoryFilter, statusFilter, searchQuery])

  /* ─── Drawer Open / Close Handlers ───────────────────────── */

  const openCreateDrawer = () => {
    setEditingArticle(null)
    setForm({
      ...EMPTY_FORM,
      date_string: formatTodayDateString(),
    })
    setFormError(null)
    setFieldErrors({})
    setIsDrawerOpen(true)
  }

  const openEditDrawer = (article: AdminNewsArticle) => {
    setEditingArticle(article)
    setForm({
      title: article.title,
      category: article.category || 'PROJECT',
      excerpt: article.excerpt ?? '',
      content: article.content ?? '',
      image_url: article.image_url ?? '',
      date_string: article.date_string ?? '',
      is_published: Boolean(article.is_published),
    })
    setFormError(null)
    setFieldErrors({})
    setIsDrawerOpen(true)
  }

  const closeDrawer = () => {
    if (submitting || uploadingImage) return
    setIsDrawerOpen(false)
    setEditingArticle(null)
  }

  /* ─── Cloudinary Cover Upload ────────────────────────────── */

  const handleImageFileUpload = async (file?: File) => {
    if (!file) return
    setUploadingImage(true)
    setFormError(null)
    try {
      const uploaded = await uploadAdminMedia(file, 'news', form.title || file.name)
      setForm((prev) => ({ ...prev, image_url: uploaded.secure_url }))
      showToast('Cover image uploaded to Cloudinary.')
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Cloudinary upload failed.'
      )
    } finally {
      setUploadingImage(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  /* ─── Create / Update Submit ─────────────────────────────── */

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setFormError(null)
    setFieldErrors({})

    try {
      if (editingArticle) {
        const updated = await updateAdminNews(editingArticle.id, form)
        setArticles((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        )
        showToast('Dispatch updated successfully.')
      } else {
        const created = await createAdminNews(form)
        setArticles((prev) => [created, ...prev])
        showToast('New dispatch published to archive.')
      }
      setIsDrawerOpen(false)
      setEditingArticle(null)
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message)
        if (err.errors) setFieldErrors(err.errors)
      } else {
        setFormError(err instanceof Error ? err.message : 'Failed to save article.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  /* ─── Quick Publish Toggle ───────────────────────────────── */

  const handleTogglePublish = async (article: AdminNewsArticle) => {
    setTogglingId(article.id)
    try {
      const updated = await updateAdminNews(article.id, {
        is_published: !article.is_published,
      })
      setArticles((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      )
      showToast(
        updated.is_published ? 'Article set to Published.' : 'Article moved to Draft.'
      )
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Status update failed.')
    } finally {
      setTogglingId(null)
    }
  }

  /* ─── Delete Article ─────────────────────────────────────── */

  const handleDelete = async (id: number) => {
    setDeletingId(id)
    try {
      await deleteAdminNews(id)
      setArticles((prev) => prev.filter((item) => item.id !== id))
      setConfirmDeleteId(null)
      showToast('Article permanently deleted.')
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete article.')
    } finally {
      setDeletingId(null)
    }
  }

  const publishedCount = articles.filter((a) => a.is_published).length
  const draftCount = articles.length - publishedCount

  return (
    <div className="space-y-8 text-stone-900">
      {/* ── Toast Notification ──────────────────────────────── */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-[#18392f] text-white px-5 py-3.5 rounded-none border border-[#c4a35a]/40 text-xs tracking-wider uppercase">
          <Check className="w-4 h-4 text-[#c4a35a] shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* ── Editorial Page Header ───────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-stone-200/80">
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#c4a35a] font-medium mb-2">
            Editorial &amp; Press Archive
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-light tracking-tight text-stone-900">
            News &amp; Dispatches
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 font-light mt-1.5">
            {articles.length} Total · {publishedCount} Published · {draftCount} Drafts
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateDrawer}
          className="inline-flex items-center justify-center gap-2.5 bg-[#18392f] hover:bg-[#122b23] text-white px-6 py-3 rounded-none text-xs uppercase tracking-[0.2em] font-medium transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#c4a35a]" />
          <span>New Dispatch</span>
        </button>
      </div>

      {/* ── Filter & Search Bar ─────────────────────────────── */}
      <div className="bg-white border border-stone-200/80 rounded-none p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {(['ALL', ...NEWS_CATEGORIES] as const).map((cat) => {
            const active = categoryFilter === cat
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3.5 py-1.5 rounded-none text-[11px] uppercase tracking-[0.18em] border transition-colors cursor-pointer ${
                  active
                    ? 'bg-stone-900 text-white border-stone-900'
                    : 'bg-[#faf8f6] text-stone-600 border-stone-200/80 hover:border-stone-400'
                }`}
              >
                {cat}
              </button>
            )
          })}
        </div>

        {/* Status + Search */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'ALL' | 'PUBLISHED' | 'DRAFT')
            }
            aria-label="Filter by publish status"
            className="h-9 px-3 bg-[#faf8f6] border border-stone-200/80 rounded-none text-xs uppercase tracking-wider text-stone-700 focus:outline-none focus:border-stone-900"
          >
            <option value="ALL">Status: All</option>
            <option value="PUBLISHED">Published Only</option>
            <option value="DRAFT">Drafts Only</option>
          </select>

          <div className="relative min-w-[240px]">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, slug, date..."
              className="w-full h-9 pl-9 pr-3 bg-[#faf8f6] border border-stone-200/80 rounded-none text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-stone-900"
            />
          </div>
        </div>
      </div>

      {/* ── Error Banner ────────────────────────────────────── */}
      {pageError && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-5 py-4 rounded-none flex items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{pageError}</span>
          </div>
          <button
            type="button"
            onClick={loadArticles}
            className="underline uppercase tracking-wider font-medium cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* ── Articles Data Table ─────────────────────────────── */}
      <div className="bg-white border border-stone-200/80 rounded-none overflow-hidden">
        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-3 text-stone-500">
            <Loader2 className="w-5 h-5 animate-spin text-[#c4a35a]" />
            <span className="text-xs uppercase tracking-[0.25em]">
              Loading Dispatches...
            </span>
          </div>
        ) : filteredArticles.length === 0 ? (
          <div className="py-24 px-6 text-center space-y-4">
            <p className="text-xs uppercase tracking-[0.25em] text-stone-500">
              No news articles match your current filter.
            </p>
            <button
              type="button"
              onClick={openCreateDrawer}
              className="inline-flex items-center gap-2 border border-stone-900 px-5 py-2.5 rounded-none text-xs uppercase tracking-widest text-stone-900 hover:bg-stone-900 hover:text-white transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Create First Article
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-stone-200/80 bg-[#faf8f6] text-[10px] uppercase tracking-[0.22em] text-stone-500">
                  <th className="py-3.5 px-5 font-medium">Article</th>
                  <th className="py-3.5 px-4 font-medium">Category</th>
                  <th className="py-3.5 px-4 font-medium">Display Date</th>
                  <th className="py-3.5 px-4 font-medium">Visibility</th>
                  <th className="py-3.5 px-5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200/70 text-sm">
                {filteredArticles.map((article) => {
                  const isDeleting = deletingId === article.id
                  const isToggling = togglingId === article.id
                  const isConfirming = confirmDeleteId === article.id

                  return (
                    <tr
                      key={article.id}
                      className="hover:bg-[#faf8f6]/70 transition-colors"
                    >
                      {/* Thumbnail + Title + Slug */}
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-4 min-w-[260px]">
                          <div className="w-16 h-12 bg-stone-100 border border-stone-200/80 rounded-none overflow-hidden shrink-0 flex items-center justify-center">
                            {article.image_url ? (
                              <img
                                src={article.image_url}
                                alt={article.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <ImageIcon className="w-4 h-4 text-stone-400" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-stone-900 truncate max-w-md">
                              {article.title}
                            </p>
                            <p className="text-[11px] font-mono text-stone-400 truncate max-w-md mt-0.5">
                              /{article.slug}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className="inline-block px-2.5 py-1 bg-[#faf8f6] border border-stone-200 rounded-none text-[10px] uppercase tracking-[0.2em] text-[#9b7b34] font-medium">
                          {article.category}
                        </span>
                      </td>

                      {/* Date String */}
                      <td className="py-4 px-4 whitespace-nowrap text-xs text-stone-500 font-light">
                        {article.date_string || '—'}
                      </td>

                      {/* Publish Status Toggle */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <button
                          type="button"
                          disabled={isToggling}
                          onClick={() => handleTogglePublish(article)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-none border text-[10px] uppercase tracking-[0.18em] transition-colors cursor-pointer disabled:opacity-50 ${
                            article.is_published
                              ? 'bg-[#18392f]/10 border-[#18392f]/30 text-[#18392f]'
                              : 'bg-stone-100 border-stone-300 text-stone-600'
                          }`}
                        >
                          {isToggling ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : article.is_published ? (
                            <Eye className="w-3 h-3" />
                          ) : (
                            <EyeOff className="w-3 h-3" />
                          )}
                          <span>
                            {article.is_published ? 'Published' : 'Draft'}
                          </span>
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-5 whitespace-nowrap text-right">
                        {isConfirming ? (
                          <div className="inline-flex items-center gap-2">
                            <span className="text-[11px] text-red-700 uppercase tracking-wider">
                              Confirm?
                            </span>
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => handleDelete(article.id)}
                              className="px-2.5 py-1 bg-red-700 text-white rounded-none text-[10px] uppercase tracking-wider hover:bg-red-800 cursor-pointer disabled:opacity-50"
                            >
                              {isDeleting ? 'Deleting...' : 'Delete'}
                            </button>
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1 border border-stone-300 text-stone-700 rounded-none text-[10px] uppercase tracking-wider hover:bg-stone-100 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <a
                              href={`/news/${article.slug || article.id}`}
                              target="_blank"
                              rel="noreferrer"
                              title="Preview Public Page"
                              className="p-2 border border-stone-200/80 text-stone-500 hover:text-stone-900 hover:border-stone-400 rounded-none transition-colors"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                            <button
                              type="button"
                              onClick={() => openEditDrawer(article)}
                              title="Edit Article"
                              className="p-2 border border-stone-200/80 text-stone-600 hover:text-stone-900 hover:border-stone-900 rounded-none transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(article.id)}
                              title="Delete Article"
                              className="p-2 border border-stone-200/80 text-stone-500 hover:text-red-700 hover:border-red-300 rounded-none transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Slide-Over Create / Edit Drawer ─────────────────── */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/45">
          <div className="relative w-full max-w-2xl bg-[#faf8f6] h-full flex flex-col border-l border-stone-300 rounded-none overflow-hidden">
            {/* Drawer Header */}
            <div className="px-6 sm:px-8 py-5 bg-white border-b border-stone-200/80 flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.28em] text-[#c4a35a] font-medium">
                  {editingArticle ? `Editing #${editingArticle.id}` : 'Create Dispatch'}
                </p>
                <h2 className="font-serif text-2xl font-light text-stone-900 mt-0.5">
                  {editingArticle ? 'Update News Article' : 'New Editorial Dispatch'}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                className="p-2 border border-stone-200 text-stone-500 hover:text-stone-900 rounded-none cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Drawer Scrollable Form */}
            <form
              onSubmit={handleSubmit}
              className="flex-1 overflow-y-auto px-6 sm:px-8 py-6 space-y-6"
            >
              {formError && (
                <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-none text-xs space-y-1">
                  <p className="font-medium">{formError}</p>
                  {Object.entries(fieldErrors).map(([field, msgs]) => (
                    <p key={field} className="text-[11px]">
                      • <span className="uppercase">{field}:</span> {msgs.join(', ')}
                    </p>
                  ))}
                </div>
              )}

              {/* Title + Live Slug Preview */}
              <div className="space-y-1.5">
                <label className="block text-[11px] uppercase tracking-[0.2em] text-stone-600 font-medium">
                  Headline Title *
                </label>
                <input
                  type="text"
                  required
                  maxLength={255}
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g., Caring for Our Community Beyond the Handover"
                  className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-none text-sm text-stone-900 focus:outline-none focus:border-stone-900"
                />
                <p className="text-[11px] font-mono text-stone-400">
                  Auto-slug: /news/{slugifyPreview(form.title) || 'article-slug'}
                </p>
              </div>

              {/* Category + Display Date Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="block text-[11px] uppercase tracking-[0.2em] text-stone-600 font-medium">
                    Category *
                  </label>
                  <select
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-none text-xs uppercase tracking-wider text-stone-900 focus:outline-none focus:border-stone-900"
                  >
                    {NEWS_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="block text-[11px] uppercase tracking-[0.2em] text-stone-600 font-medium">
                      Editorial Date String
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setForm({ ...form, date_string: formatTodayDateString() })
                      }
                      className="text-[10px] uppercase tracking-wider text-[#9b7b34] hover:underline cursor-pointer"
                    >
                      Use Today
                    </button>
                  </div>
                  <input
                    type="text"
                    maxLength={255}
                    value={form.date_string ?? ''}
                    onChange={(e) =>
                      setForm({ ...form, date_string: e.target.value })
                    }
                    placeholder="NOVEMBER 15, 2026"
                    className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-none text-xs uppercase tracking-wider text-stone-900 focus:outline-none focus:border-stone-900"
                  />
                </div>
              </div>

              {/* Cover Image URL + Direct Cloudinary Upload */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-[11px] uppercase tracking-[0.2em] text-stone-600 font-medium">
                    Cover Image (Cloudinary Upload or HTTPS URL)
                  </label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/svg+xml"
                    onChange={(e) => handleImageFileUpload(e.target.files?.[0])}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploadingImage}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1 bg-stone-900 text-white rounded-none text-[10px] uppercase tracking-widest hover:bg-[#18392f] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {uploadingImage ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Upload className="w-3 h-3 text-[#c4a35a]" />
                    )}
                    <span>{uploadingImage ? 'Uploading...' : 'Upload Image'}</span>
                  </button>
                </div>

                <input
                  type="url"
                  value={form.image_url ?? ''}
                  onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                  placeholder="https://res.cloudinary.com/..."
                  className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-none text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-stone-900"
                />

                {form.image_url && (
                  <div className="relative aspect-[16/9] w-full bg-stone-100 border border-stone-200 rounded-none overflow-hidden mt-2">
                    <img
                      src={form.image_url}
                      alt="Cover preview"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, image_url: '' })}
                      className="absolute top-2 right-2 bg-stone-900/85 text-white px-2.5 py-1 rounded-none text-[10px] uppercase tracking-wider hover:bg-red-700 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              {/* Excerpt */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-[11px] uppercase tracking-[0.2em] text-stone-600 font-medium">
                    Lead Excerpt / Summary
                  </label>
                  <span className="text-[10px] text-stone-400">
                    {(form.excerpt ?? '').length}/1000
                  </span>
                </div>
                <textarea
                  rows={3}
                  maxLength={1000}
                  value={form.excerpt ?? ''}
                  onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                  placeholder="Concise editorial summary displayed beneath the headline..."
                  className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-none text-sm font-light text-stone-900 focus:outline-none focus:border-stone-900"
                />
              </div>

              {/* Full Body Content */}
              <div className="space-y-1.5">
                <label className="block text-[11px] uppercase tracking-[0.2em] text-stone-600 font-medium">
                  Full Editorial Content
                </label>
                <textarea
                  rows={8}
                  value={form.content ?? ''}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  placeholder="Write full article paragraphs separated by blank lines..."
                  className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-none text-sm font-light leading-relaxed text-stone-900 focus:outline-none focus:border-stone-900"
                />
              </div>

              {/* Visibility Toggle */}
              <div className="bg-white border border-stone-200/80 p-4 rounded-none flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] font-medium text-stone-900">
                    Publish Immediately
                  </p>
                  <p className="text-xs text-stone-500 font-light mt-0.5">
                    When enabled, this article appears live on the public /news archive.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={form.is_published}
                  onClick={() =>
                    setForm({ ...form, is_published: !form.is_published })
                  }
                  className={`w-12 h-6 p-0.5 rounded-none border transition-colors cursor-pointer ${
                    form.is_published
                      ? 'bg-[#18392f] border-[#18392f]'
                      : 'bg-stone-200 border-stone-300'
                  }`}
                >
                  <span
                    className={`block w-4.5 h-4.5 bg-white transition-transform ${
                      form.is_published ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Drawer Footer Actions */}
              <div className="pt-4 border-t border-stone-200/80 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={closeDrawer}
                  disabled={submitting || uploadingImage}
                  className="px-5 py-2.5 border border-stone-300 text-stone-700 rounded-none text-xs uppercase tracking-widest hover:bg-stone-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || uploadingImage}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#18392f] hover:bg-[#122b23] text-white rounded-none text-xs uppercase tracking-[0.2em] font-medium transition-colors cursor-pointer disabled:opacity-50"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>
                    {editingArticle ? 'Save Changes' : 'Publish Dispatch'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}