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
  ChevronUp,
  ChevronDown,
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
  type NewsSubImage,
} from '@/lib/api'
import { parseEditorialContent, computeReadTime, cleanQuote } from '@/lib/newsParser'
import { ImageUrlField } from '@/components/admin/ImageUrlField'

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
  image_caption: '',
  sub_images: [],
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
  const [drawerTab, setDrawerTab] = useState<'write' | 'preview'>('write')
  const [editingArticle, setEditingArticle] = useState<AdminNewsArticle | null>(null)
  const [form, setForm] = useState<NewsArticlePayload>(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [uploadingSubIndex, setUploadingSubIndex] = useState<number | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false)

  // Inline Delete & Toggle Trackers
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [togglingId, setTogglingId] = useState<number | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const subFileInputRef = useRef<HTMLInputElement>(null)
  const activeSubUploadIndex = useRef<number | null>(null)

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

  // Track unsaved changes for safe closing
  const isDirty = useMemo(() => {
    if (editingArticle) {
      const originalSubImages = Array.isArray(editingArticle.sub_images)
        ? editingArticle.sub_images
        : []
      const subImagesChanged =
        JSON.stringify(form.sub_images) !== JSON.stringify(originalSubImages)

      return (
        form.title !== editingArticle.title ||
        form.category !== (editingArticle.category || 'PROJECT') ||
        form.excerpt !== (editingArticle.excerpt ?? '') ||
        form.content !== (editingArticle.content ?? '') ||
        form.image_url !== (editingArticle.image_url ?? '') ||
        form.image_caption !== (editingArticle.image_caption ?? '') ||
        subImagesChanged ||
        form.date_string !== (editingArticle.date_string ?? '') ||
        form.is_published !== Boolean(editingArticle.is_published)
      )
    }
    return Boolean(
      form.title.trim() !== '' ||
      (form.excerpt && form.excerpt.trim() !== '') ||
      (form.content && form.content.trim() !== '') ||
      (form.image_url && form.image_url.trim() !== '') ||
      (form.image_caption && form.image_caption.trim() !== '') ||
      (form.sub_images && form.sub_images.length > 0)
    )
  }, [form, editingArticle])

  /* ─── Drawer Open / Close Handlers ───────────────────────── */

  const openCreateDrawer = () => {
    setEditingArticle(null)
    setForm({
      ...EMPTY_FORM,
      date_string: formatTodayDateString(),
    })
    setDrawerTab('write')
    setHasAttemptedSubmit(false)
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
      image_caption: article.image_caption ?? '',
      sub_images: Array.isArray(article.sub_images)
        ? article.sub_images.map((img) => ({
          url: img.url || '',
          caption: img.caption || '',
        }))
        : [],
      date_string: article.date_string ?? '',
      is_published: Boolean(article.is_published),
    })
    setDrawerTab('write')
    setHasAttemptedSubmit(false)
    setFormError(null)
    setFieldErrors({})
    setIsDrawerOpen(true)
  }

  const handleRequestClose = () => {
    if (submitting || uploadingImage || uploadingSubIndex !== null) return
    if (isDirty) {
      const confirmed = window.confirm(
        'You have unsaved changes in this dispatch. Discard changes and close?'
      )
      if (!confirmed) return
    }
    setIsDrawerOpen(false)
    setEditingArticle(null)
    setDrawerTab('write')
    setHasAttemptedSubmit(false)
    setFormError(null)
    setFieldErrors({})
  }

  // Escape key closing
  useEffect(() => {
    if (!isDrawerOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleRequestClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isDrawerOpen, isDirty, submitting, uploadingImage, uploadingSubIndex])

  // Backdrop click closing
  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      handleRequestClose()
    }
  }

  /* ─── Sub-Images Handlers ────────────────────────────────── */

  const handleSubImageFileUpload = async (index: number | null, file?: File) => {
    if (index === null || index < 0 || !file) return
    setUploadingSubIndex(index)
    setFormError(null)
    try {
      const currentItem = form.sub_images[index]
      const uploaded = await uploadAdminMedia(
        file,
        'news',
        currentItem?.caption || form.title || file.name
      )
      setForm((prev) => {
        const next = [...prev.sub_images]
        if (next[index]) {
          next[index] = { ...next[index], url: uploaded.secure_url }
        }
        return { ...prev, sub_images: next }
      })
      showToast('Sub-image uploaded to Cloudinary.')
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to upload sub-image.')
    } finally {
      setUploadingSubIndex(null)
      if (subFileInputRef.current) subFileInputRef.current.value = ''
      activeSubUploadIndex.current = null
    }
  }

  const handleAddSubImage = () => {
    setForm((prev) => ({
      ...prev,
      sub_images: [...prev.sub_images, { url: '', caption: '' }],
    }))
  }

  const handleUpdateSubImage = (index: number, field: 'url' | 'caption', value: string) => {
    setForm((prev) => {
      const next = [...prev.sub_images]
      if (next[index]) {
        next[index] = { ...next[index], [field]: value }
      }
      return { ...prev, sub_images: next }
    })
  }

  const handleRemoveSubImage = (index: number) => {
    setForm((prev) => {
      const next = prev.sub_images.filter((_, i) => i !== index)
      return { ...prev, sub_images: next }
    })
  }

  const handleMoveSubImage = (index: number, direction: 'up' | 'down') => {
    setForm((prev) => {
      const targetIndex = direction === 'up' ? index - 1 : index + 1
      if (targetIndex < 0 || targetIndex >= prev.sub_images.length) return prev
      const next = [...prev.sub_images]
      const temp = next[index]
      next[index] = next[targetIndex]
      next[targetIndex] = temp
      return { ...prev, sub_images: next }
    })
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
    setHasAttemptedSubmit(true)

    if (!form.title.trim()) {
      setFormError('Please provide a headline title.')
      return
    }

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
      setDrawerTab('write')
      setHasAttemptedSubmit(false)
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

  // Computed preview data
  const previewBlocks = useMemo(() => {
    return parseEditorialContent(form.content)
  }, [form.content])

  const previewReadTime = useMemo(() => {
    return computeReadTime(form.content, form.excerpt)
  }, [form.content, form.excerpt])

  const previewSubImages = useMemo(() => {
    return form.sub_images.filter(
      (img) => img && typeof img.url === 'string' && img.url.trim().length > 0
    )
  }, [form.sub_images])

  // Field validation flags
  const isTitleInvalid =
    Boolean(fieldErrors.title?.length) ||
    (hasAttemptedSubmit && !form.title.trim())
  const isCategoryInvalid = Boolean(fieldErrors.category?.length)
  const isImageInvalid = Boolean(fieldErrors.image_url?.length)
  const isExcerptInvalid = Boolean(fieldErrors.excerpt?.length)
  const isContentInvalid = Boolean(fieldErrors.content?.length)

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
                className={`px-3.5 py-1.5 rounded-none text-[11px] uppercase tracking-[0.18em] border transition-colors cursor-pointer ${active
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
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-none border text-[10px] uppercase tracking-[0.18em] transition-colors cursor-pointer disabled:opacity-50 ${article.is_published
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
        <div
          onClick={handleBackdropClick}
          className="fixed inset-0 z-50 flex justify-end bg-black/45"
        >
          <div className="relative w-full max-w-3xl bg-[#faf8f6] h-full flex flex-col border-l border-stone-300 rounded-none overflow-hidden shadow-none">
            {/* Drawer Header */}
            <div className="px-6 sm:px-8 py-4 bg-white border-b border-stone-200/80 flex items-center justify-between gap-4 shrink-0">
              <div>
                <p className="text-[10px] uppercase tracking-[0.28em] text-[#c4a35a] font-medium">
                  {editingArticle ? `Editing #${editingArticle.id}` : 'Create Dispatch'}
                </p>
                <h2 className="font-serif text-xl sm:text-2xl font-light text-stone-900 mt-0.5">
                  {editingArticle ? 'Update News Article' : 'New Editorial Dispatch'}
                </h2>
              </div>

              <div className="flex items-center gap-3">
                {/* Tab Toggle: Write / Preview */}
                <div className="flex items-center border border-stone-300 rounded-none p-0.5 bg-stone-100">
                  <button
                    type="button"
                    onClick={() => setDrawerTab('write')}
                    className={`px-3 py-1 text-xs uppercase tracking-wider font-medium transition-colors cursor-pointer rounded-none ${drawerTab === 'write'
                        ? 'bg-white text-stone-900 border border-stone-200 shadow-none'
                        : 'text-stone-500 hover:text-stone-900 border border-transparent'
                      }`}
                  >
                    Write
                  </button>
                  <button
                    type="button"
                    onClick={() => setDrawerTab('preview')}
                    className={`px-3 py-1 text-xs uppercase tracking-wider font-medium transition-colors cursor-pointer rounded-none ${drawerTab === 'preview'
                        ? 'bg-white text-stone-900 border border-stone-200 shadow-none'
                        : 'text-stone-500 hover:text-stone-900 border border-transparent'
                      }`}
                  >
                    Preview
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleRequestClose}
                  className="p-2 border border-stone-200 text-stone-500 hover:text-stone-900 rounded-none cursor-pointer"
                  aria-label="Close drawer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Drawer Form Container */}
            <form
              onSubmit={handleSubmit}
              className="flex-1 flex flex-col min-h-0 overflow-hidden"
            >
              {drawerTab === 'write' ? (
                /* Write Mode: Scrollable Form */
                <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6 space-y-6">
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
                      className={`w-full px-3.5 py-2.5 bg-white border rounded-none text-sm text-stone-900 focus:outline-none ${isTitleInvalid
                          ? 'border-red-400 focus:border-red-500 bg-red-50/20'
                          : 'border-stone-300 focus:border-stone-900'
                        }`}
                    />
                    {isTitleInvalid && (
                      <p className="text-[11px] text-red-600 font-medium">
                        {fieldErrors.title?.[0] || 'Headline title is required.'}
                      </p>
                    )}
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
                        className={`w-full px-3.5 py-2.5 bg-white border rounded-none text-xs uppercase tracking-wider text-stone-900 focus:outline-none ${isCategoryInvalid
                            ? 'border-red-400 focus:border-red-500 bg-red-50/20'
                            : 'border-stone-300 focus:border-stone-900'
                          }`}
                      >
                        {NEWS_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                      {isCategoryInvalid && (
                        <p className="text-[11px] text-red-600 font-medium">
                          {fieldErrors.category?.[0]}
                        </p>
                      )}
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
                  <div className="space-y-4">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/svg+xml"
                      onChange={(e) => handleImageFileUpload(e.target.files?.[0])}
                      className="hidden"
                    />
                    <ImageUrlField
                      label="Cover Image (Cloudinary Upload or HTTPS URL)"
                      value={form.image_url ?? ''}
                      onChange={(url) => setForm({ ...form, image_url: url })}
                      placeholder="https://res.cloudinary.com/..."
                      error={fieldErrors.image_url?.[0]}
                      aspectRatio="16/9"
                      extraAction={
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
                      }
                    />

                    {/* Head Image Sub-Description / Caption */}
                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between">
                        <label className="block text-[11px] uppercase tracking-[0.2em] text-stone-600 font-medium">
                          Head Image Sub-Description / Caption
                        </label>
                        <span className="text-[10px] text-stone-400">
                          {(form.image_caption ?? '').length}/500
                        </span>
                      </div>
                      <input
                        type="text"
                        maxLength={500}
                        value={form.image_caption ?? ''}
                        onChange={(e) => setForm({ ...form, image_caption: e.target.value })}
                        placeholder="e.g. Architectural Monograph & Photographic Study · Bangkok Metropolis"
                        className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-none text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-stone-900"
                      />
                      <p className="text-[10px] text-stone-400 font-light">
                        Citation or sub-description rendered centered beneath the primary hero visual.
                      </p>
                    </div>
                  </div>

                  {/* ── Sub-Images & Sub-Descriptions Section ── */}
                  <div className="space-y-3 pt-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="block text-[11px] uppercase tracking-[0.2em] text-stone-700 font-medium">
                          Sub-Images & Sub-Descriptions
                        </label>
                        <p className="text-[11px] text-stone-400 font-light mt-0.5">
                          Repeatable secondary photographic studies rendered in a 2-column symmetric gallery.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleAddSubImage}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-stone-900 text-white rounded-none text-[10px] uppercase tracking-widest hover:bg-[#18392f] transition-colors cursor-pointer shadow-none"
                      >
                        <Plus className="w-3 h-3 text-[#c4a35a]" />
                        <span>Add Sub-Image</span>
                      </button>
                    </div>

                    {/* Hidden file input for sub-image uploads */}
                    <input
                      ref={subFileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/svg+xml"
                      onChange={(e) =>
                        handleSubImageFileUpload(activeSubUploadIndex.current, e.target.files?.[0])
                      }
                      className="hidden"
                    />

                    {form.sub_images.length === 0 ? (
                      <div className="p-6 border border-dashed border-stone-300/80 bg-stone-50/50 text-center rounded-none">
                        <ImageIcon className="w-5 h-5 mx-auto text-stone-300 mb-1.5" />
                        <p className="text-xs text-stone-500 font-light">
                          No sub-images added yet.
                        </p>
                        <button
                          type="button"
                          onClick={handleAddSubImage}
                          className="mt-2 text-[11px] uppercase tracking-wider text-[#9b7b34] hover:underline font-medium cursor-pointer"
                        >
                          + Add First Sub-Image
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {form.sub_images.map((item, idx) => {
                          const isRowUploading = uploadingSubIndex === idx
                          return (
                            <div
                              key={idx}
                              className="bg-white border border-stone-200/80 p-4 rounded-none space-y-3"
                            >
                              {/* Header row with move up/down and remove */}
                              <div className="flex items-center justify-between pb-2 border-b border-stone-200/60">
                                <span className="text-[10px] uppercase tracking-[0.2em] font-medium text-stone-500">
                                  Sub-Image #{idx + 1}
                                </span>
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    disabled={idx === 0}
                                    onClick={() => handleMoveSubImage(idx, 'up')}
                                    title="Move Up"
                                    className="p-1 border border-stone-200 rounded-none text-stone-500 hover:text-stone-900 hover:border-stone-400 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                                  >
                                    <ChevronUp className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={idx === form.sub_images.length - 1}
                                    onClick={() => handleMoveSubImage(idx, 'down')}
                                    title="Move Down"
                                    className="p-1 border border-stone-200 rounded-none text-stone-500 hover:text-stone-900 hover:border-stone-400 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                                  >
                                    <ChevronDown className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveSubImage(idx)}
                                    title="Remove Sub-Image"
                                    className="p-1 border border-stone-200 rounded-none text-stone-500 hover:text-red-700 hover:border-red-400 cursor-pointer ml-1"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>

                              {/* Direct Cloudinary upload & HTTPS URL */}
                              <ImageUrlField
                                label="Sub-Image (Cloudinary Upload or HTTPS URL)"
                                value={item.url}
                                onChange={(url) => handleUpdateSubImage(idx, 'url', url)}
                                placeholder="https://res.cloudinary.com/..."
                                aspectRatio="16/9"
                                extraAction={
                                  <button
                                    type="button"
                                    disabled={isRowUploading || uploadingImage}
                                    onClick={() => {
                                      activeSubUploadIndex.current = idx
                                      subFileInputRef.current?.click()
                                    }}
                                    className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-stone-900 text-white rounded-none text-[9px] uppercase tracking-widest hover:bg-[#18392f] transition-colors cursor-pointer disabled:opacity-50"
                                  >
                                    {isRowUploading ? (
                                      <Loader2 className="w-2.5 h-2.5 animate-spin" />
                                    ) : (
                                      <Upload className="w-2.5 h-2.5 text-[#c4a35a]" />
                                    )}
                                    <span>{isRowUploading ? 'Uploading...' : 'Upload Asset'}</span>
                                  </button>
                                }
                              />

                              {/* Sub-Description input/textarea */}
                              <div className="space-y-1">
                                <div className="flex items-center justify-between">
                                  <label className="block text-[10px] uppercase tracking-wider text-stone-600 font-medium">
                                    Sub-Description / Caption
                                  </label>
                                  <span className="text-[9px] text-stone-400">
                                    {(item.caption ?? '').length}/500
                                  </span>
                                </div>
                                <textarea
                                  rows={2}
                                  maxLength={500}
                                  value={item.caption}
                                  onChange={(e) => handleUpdateSubImage(idx, 'caption', e.target.value)}
                                  placeholder="Spatial monograph notes, citation, or architectural context..."
                                  className="w-full px-3 py-2 bg-white border border-stone-300 rounded-none text-xs font-light text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-stone-900 leading-relaxed"
                                />
                              </div>
                            </div>
                          )
                        })}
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
                      className={`w-full px-3.5 py-2.5 bg-white border rounded-none text-sm font-light text-stone-900 focus:outline-none ${isExcerptInvalid
                          ? 'border-red-400 focus:border-red-500 bg-red-50/20'
                          : 'border-stone-300 focus:border-stone-900'
                        }`}
                    />
                    {isExcerptInvalid && (
                      <p className="text-[11px] text-red-600 font-medium">
                        {fieldErrors.excerpt?.[0]}
                      </p>
                    )}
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
                      placeholder="Write full article paragraphs separated by blank lines. Start a line with > for a centered pull-quote..."
                      className={`w-full px-3.5 py-2.5 bg-white border rounded-none text-sm font-light leading-relaxed text-stone-900 focus:outline-none ${isContentInvalid
                          ? 'border-red-400 focus:border-red-500 bg-red-50/20'
                          : 'border-stone-300 focus:border-stone-900'
                        }`}
                    />
                    {/* Editorial formatting hint */}
                    <p className="text-[11px] text-stone-500 font-light">
                      Separate paragraphs with a blank line. Start a line with &gt; for a centered pull-quote.
                    </p>
                    {isContentInvalid && (
                      <p className="text-[11px] text-red-600 font-medium">
                        {fieldErrors.content?.[0]}
                      </p>
                    )}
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
                      className={`w-12 h-6 p-0.5 rounded-none border transition-colors cursor-pointer ${form.is_published
                          ? 'bg-[#18392f] border-[#18392f]'
                          : 'bg-stone-200 border-stone-300'
                        }`}
                    >
                      <span
                        className={`block w-4.5 h-4.5 bg-white transition-transform ${form.is_published ? 'translate-x-6' : 'translate-x-0'
                          }`}
                      />
                    </button>
                  </div>
                </div>
              ) : (
                /* Preview Mode: Live Editorial Parity Screen */
                <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-8 space-y-8 bg-[#faf8f6]">
                  {/* Eyebrow & Headline Block */}
                  <div className="text-center">
                    <p className="text-[10px] uppercase tracking-[0.28em] text-[#c4a35a] font-medium mb-3">
                      {(form.category || 'PROJECT').toUpperCase()} · {form.date_string || formatTodayDateString()} · {previewReadTime}
                    </p>
                    <h1 className="font-serif text-2xl sm:text-3xl font-light text-stone-900 leading-snug max-w-xl mx-auto">
                      {form.title.trim() || 'Untitled Dispatch Headline'}
                    </h1>
                    {form.excerpt && (
                      <p className="text-sm font-light text-stone-600 mt-4 leading-relaxed max-w-xl mx-auto">
                        {form.excerpt}
                      </p>
                    )}
                  </div>

                  {/* Symmetrical Metadata Strip */}
                  <div className="w-full border-y border-stone-200/80 py-3 grid grid-cols-3 items-center text-center text-[10px] uppercase tracking-[0.2em] text-stone-500">
                    <div className="border-r border-stone-200/80 pr-2">
                      <span className="block text-[8px] tracking-[0.2em] text-stone-400">BY</span>
                      <span className="font-medium text-stone-800 normal-case tracking-normal text-xs line-clamp-1">
                        Editorial Desk
                      </span>
                    </div>
                    <div className="px-2">
                      <span className="block text-[8px] tracking-[0.2em] text-stone-400">LOCATION</span>
                      <span className="font-medium text-stone-800 normal-case tracking-normal text-xs line-clamp-1">
                        Bangkok Studio
                      </span>
                    </div>
                    <div className="border-l border-stone-200/80 pl-2">
                      <span className="block text-[8px] tracking-[0.2em] text-stone-400">PACE</span>
                      <span className="font-medium text-stone-800 normal-case tracking-normal text-xs line-clamp-1">
                        {previewReadTime}
                      </span>
                    </div>
                  </div>

                  {/* Symmetrical Cover Image Frame */}
                  {form.image_url ? (
                    <div className="space-y-2">
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-stone-200 rounded-none border border-stone-300/60 shadow-none">
                        <img
                          src={form.image_url}
                          alt={form.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <p className="text-xs text-stone-500 text-center tracking-wide italic">
                        {form.image_caption?.trim()
                          ? form.image_caption.trim()
                          : 'Architectural Monograph & Photographic Study · Bangkok Metropolis'}
                      </p>
                    </div>
                  ) : (
                    <div className="aspect-[16/9] w-full flex flex-col items-center justify-center bg-stone-100 border border-dashed border-stone-300 text-stone-400 text-xs uppercase tracking-widest">
                      <ImageIcon className="w-6 h-6 mb-2 text-stone-300" />
                      <span>No cover visual assigned</span>
                    </div>
                  )}

                  {/* Parsed Editorial Paragraphs and Hairline Pull Quotes */}
                  <div className="w-full text-sm sm:text-base font-light leading-[1.85] text-stone-700 space-y-6">
                    {previewBlocks.length > 0 ? (
                      previewBlocks.map((block, idx) => {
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

                            {/* Secondary 2-column image gallery after the first standard paragraph */}
                            {idx === 0 && previewSubImages.length > 0 && (
                              <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-6 my-8">
                                {previewSubImages.map((sub, sIdx) => (
                                  <div key={sIdx} className="space-y-2">
                                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-none bg-stone-200 border border-stone-300/60 shadow-none">
                                      <img
                                        src={sub.url}
                                        alt={sub.caption || `Sub-image ${sIdx + 1}`}
                                        className="w-full h-full object-cover"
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
                          </div>
                        )
                      })
                    ) : (
                      <div className="space-y-6">
                        {previewSubImages.length > 0 && (
                          <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-6 my-8">
                            {previewSubImages.map((sub, sIdx) => (
                              <div key={sIdx} className="space-y-2">
                                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-none bg-stone-200 border border-stone-300/60 shadow-none">
                                  <img
                                    src={sub.url}
                                    alt={sub.caption || `Sub-image ${sIdx + 1}`}
                                    className="w-full h-full object-cover"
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
                        <div className="text-center py-10 border border-stone-200/60 bg-white p-6">
                          <p className="text-xs uppercase tracking-[0.2em] text-stone-400">
                            No editorial content written yet.
                          </p>
                          <button
                            type="button"
                            onClick={() => setDrawerTab('write')}
                            className="mt-3 text-xs uppercase tracking-widest text-[#9b7b34] hover:underline cursor-pointer"
                          >
                            Switch to Write Mode →
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Editorial Archive Stamp */}
                  <div className="text-center pt-8 border-t border-stone-200/80">
                    <span className="text-[9px] uppercase tracking-[0.28em] text-[#c4a35a] font-medium block mb-1">
                      EDITORIAL PARITY PREVIEW
                    </span>
                    <p className="text-xs text-stone-500 font-light italic">
                      The Creators HQ Editorial &amp; Press Archive
                    </p>
                  </div>
                </div>
              )}

              {/* Drawer Footer Actions (shared across both tabs) */}
              <div className="px-6 sm:px-8 py-4 bg-white border-t border-stone-200/80 flex items-center justify-between gap-3 shrink-0">
                <div>
                  {drawerTab === 'preview' ? (
                    <button
                      type="button"
                      onClick={() => setDrawerTab('write')}
                      className="px-4 py-2 border border-stone-300 text-stone-700 rounded-none text-xs uppercase tracking-wider hover:bg-stone-100 transition-colors cursor-pointer"
                    >
                      ← Back to Write
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setDrawerTab('preview')}
                      className="px-4 py-2 border border-stone-300 text-stone-700 rounded-none text-xs uppercase tracking-wider hover:bg-stone-100 transition-colors cursor-pointer"
                    >
                      Preview Mode →
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleRequestClose}
                    disabled={submitting || uploadingImage || uploadingSubIndex !== null}
                    className="px-5 py-2.5 border border-stone-300 text-stone-700 rounded-none text-xs uppercase tracking-widest hover:bg-stone-100 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting || uploadingImage || uploadingSubIndex !== null}
                    className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#18392f] hover:bg-[#122b23] text-white rounded-none text-xs uppercase tracking-[0.2em] font-medium transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>
                      {editingArticle ? 'Save Changes' : 'Publish Dispatch'}
                    </span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
