import React, { useState, useEffect, useCallback, useMemo } from 'react'
import {
  MessageSquareQuote,
  Inbox,
  Sparkles,
  Plus,
  RefreshCw,
  Search,
  Eye,
  Pencil,
  Trash2,
  Check,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Star,
  Lock,
  Upload,
  Mail,
  Building2,
  Calendar,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import {
  ApiError,
  fetchAdminFeedback,
  createAdminFeedback,
  updateAdminFeedback,
  deleteAdminFeedback,
  fetchAdminProjects,
  uploadAdminMedia,
  type AdminFeedbackItem,
  type AdminFeedbackPayload,
  type FeedbackStatus,
} from '@/lib/api'

type ActiveTab = 'submissions' | 'curated'

const FEEDBACK_CATEGORIES = [
  'Residence Owners',
  'Private Viewings',
  'Asset & Home Care Services',
  'Leasing & Hospitality',
]

const RATING_LABELS = [
  'Exceptional',
  'Distinguished',
  'Satisfactory',
  'Requires Attention',
]

const FEEDBACK_STATUSES: { value: FeedbackStatus; label: string; style: string }[] = [
  { value: 'pending', label: 'Pending', style: 'bg-amber-50 text-amber-800 border-amber-200' },
  {
    value: 'approved',
    label: 'Approved',
    style: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  { value: 'rejected', label: 'Rejected', style: 'bg-red-50 text-red-700 border-red-200' },
]

interface FeedbackFormState {
  name: string
  position: string
  email: string
  hotel_visited: string
  category: string
  rating: string
  rating_label: string
  visit_period: string
  avatar_url: string
  message: string
  is_confidential: boolean
  status: FeedbackStatus
  is_published: boolean
}

const EMPTY_FORM: FeedbackFormState = {
  name: '',
  position: '',
  email: '',
  hotel_visited: '',
  category: 'Residence Owners',
  rating: '5',
  rating_label: 'Exceptional',
  visit_period: '',
  avatar_url: '',
  message: '',
  is_confidential: false,
  status: 'approved',
  is_published: true,
}

function formatDate(iso?: string | null): string {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function statusMeta(status: FeedbackStatus) {
  return FEEDBACK_STATUSES.find((s) => s.value === status) ?? FEEDBACK_STATUSES[0]
}

export default function FeedbackManagerPage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('submissions')

  // Data state
  const [items, setItems] = useState<AdminFeedbackItem[]>([])
  const [projectNames, setProjectNames] = useState<string[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  )

  // Filters
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  // Detail & Editor modals
  const [viewingItem, setViewingItem] = useState<AdminFeedbackItem | null>(null)
  const [editorOpen, setEditorOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<AdminFeedbackItem | null>(null)
  const [form, setForm] = useState<FeedbackFormState>(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [busyItemId, setBusyItemId] = useState<number | null>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    setNotice(null)
    try {
      const [feedbackData, projectsData] = await Promise.all([
        fetchAdminFeedback(),
        fetchAdminProjects().catch(() => []),
      ])
      setItems(feedbackData)
      setProjectNames(projectsData.map((p) => p.title).filter(Boolean))
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to load feedback records.',
      })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  /* ─── Derived Metrics & Filtered Lists ─────────────────── */

  const stats = useMemo(() => {
    const submissions = items.filter((i) => i.source === 'visitor')
    const curated = items.filter((i) => i.source === 'admin')
    const pending = items.filter((i) => i.status === 'pending').length
    const published = items.filter(
      (i) => i.status === 'approved' && i.is_published && !i.is_confidential
    ).length
    return {
      totalSubmissions: submissions.length,
      totalCurated: curated.length,
      pending,
      published,
    }
  }, [items])

  const filteredItems = useMemo(() => {
    const targetSource = activeTab === 'submissions' ? 'visitor' : 'admin'
    const q = searchQuery.trim().toLowerCase()

    return items.filter((item) => {
      if (item.source !== targetSource) return false
      if (statusFilter !== 'all' && item.status !== statusFilter) return false
      if (!q) return true
      return (
        item.name.toLowerCase().includes(q) ||
        (item.email ?? '').toLowerCase().includes(q) ||
        (item.hotel_visited ?? '').toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
      )
    })
  }, [items, activeTab, searchQuery, statusFilter])

  /* ─── Create / Edit Handlers ───────────────────────────── */

  const openCreateModal = () => {
    setEditingItem(null)
    setForm(EMPTY_FORM)
    setFormError(null)
    setEditorOpen(true)
  }

  const openEditModal = (item: AdminFeedbackItem) => {
    setViewingItem(null)
    setEditingItem(item)
    setForm({
      name: item.name,
      position: item.position ?? '',
      email: item.email ?? '',
      hotel_visited: item.hotel_visited ?? '',
      category: item.category ?? 'Residence Owners',
      rating: item.rating ? String(item.rating) : '',
      rating_label: item.rating_label ?? 'Exceptional',
      visit_period: item.visit_period ?? '',
      avatar_url: item.avatar_url ?? '',
      message: item.message,
      is_confidential: item.is_confidential,
      status: item.status,
      is_published: item.is_published,
    })
    setFormError(null)
    setEditorOpen(true)
  }

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingAvatar(true)
    setFormError(null)
    try {
      const asset = await uploadAdminMedia(file, 'feedback', form.name || 'Customer Avatar')
      setForm((prev) => ({ ...prev, avatar_url: asset.secure_url }))
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to upload avatar image.')
    } finally {
      setUploadingAvatar(false)
      e.target.value = ''
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setFormError(null)

    const parsedRating = form.rating ? Number(form.rating) : null
    const canPublish = form.status === 'approved' && !form.is_confidential

    const payload: AdminFeedbackPayload = {
      name: form.name.trim(),
      position: form.position.trim() || null,
      email: form.email.trim() || null,
      hotel_visited: form.hotel_visited.trim() || null,
      category: form.category.trim() || 'Residence Owners',
      rating:
        parsedRating && parsedRating >= 1 && parsedRating <= 5 ? parsedRating : null,
      rating_label: form.rating_label.trim() || null,
      visit_period: form.visit_period.trim() || null,
      avatar_url: form.avatar_url.trim() || null,
      message: form.message.trim(),
      is_confidential: form.is_confidential,
      status: form.status,
      is_published: canPublish ? form.is_published : false,
    }

    try {
      if (editingItem) {
        const updated = await updateAdminFeedback(editingItem.id, payload)
        setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)))
        setNotice({ type: 'success', message: `Updated feedback from ${updated.name}.` })
      } else {
        const created = await createAdminFeedback(payload)
        setItems((prev) => [created, ...prev])
        setActiveTab('curated')
        setNotice({ type: 'success', message: `Created feedback entry for ${created.name}.` })
      }
      setEditorOpen(false)
    } catch (err) {
      if (err instanceof ApiError && err.errors) {
        const firstMsg = Object.values(err.errors)[0]?.[0]
        setFormError(firstMsg || err.message)
      } else {
        setFormError(err instanceof Error ? err.message : 'Failed to save feedback.')
      }
    } finally {
      setSaving(false)
    }
  }

  /* ─── Moderation & Publish Handlers ────────────────────── */

  const handleModerate = async (
    item: AdminFeedbackItem,
    updates: { status?: FeedbackStatus; is_published?: boolean },
    successMessage: string
  ) => {
    setBusyItemId(item.id)
    setNotice(null)
    try {
      const updated = await updateAdminFeedback(item.id, updates)
      setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)))
      if (viewingItem?.id === updated.id) {
        setViewingItem(updated)
      }
      setNotice({ type: 'success', message: successMessage })
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to update feedback status.',
      })
    } finally {
      setBusyItemId(null)
    }
  }

  const handleTogglePublish = async (item: AdminFeedbackItem, nextChecked: boolean) => {
    if (nextChecked && item.is_confidential) {
      setNotice({
        type: 'error',
        message:
          'This submission is marked confidential by the visitor. Edit and clear confidentiality only with explicit permission before publishing.',
      })
      return
    }

    const updates: { status?: FeedbackStatus; is_published: boolean } = {
      is_published: nextChecked,
    }
    if (nextChecked && item.status !== 'approved') {
      updates.status = 'approved'
    }

    await handleModerate(
      item,
      updates,
      nextChecked
        ? `Approved and published feedback from ${item.name}.`
        : `Unpublished feedback from ${item.name}.`
    )
  }

  const handleDelete = async (item: AdminFeedbackItem) => {
    const confirmed = window.confirm(
      `Permanently delete feedback from ${item.name}? This action cannot be undone.`
    )
    if (!confirmed) return

    setBusyItemId(item.id)
    try {
      await deleteAdminFeedback(item.id)
      setItems((prev) => prev.filter((i) => i.id !== item.id))
      if (viewingItem?.id === item.id) setViewingItem(null)
      setNotice({ type: 'success', message: `Deleted feedback from ${item.name}.` })
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to delete feedback.',
      })
    } finally {
      setBusyItemId(null)
    }
  }

  return (
    <div className="min-h-screen bg-[#faf8f6] text-stone-900 pb-20">
      {/* ── Header ─────────────────────────────────────────────── */}
      <header className="border-b border-stone-200/80 bg-white px-6 sm:px-10 py-8">
        <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#c4a35a] font-semibold flex items-center gap-2 mb-1">
              <MessageSquareQuote size={13} />
              Guestbook &amp; Moderation CMS
            </span>
            <h1 className="font-sans text-3xl sm:text-4xl font-light text-stone-900 tracking-tight">
              Feedback Management
            </h1>
            <p className="text-xs sm:text-sm text-stone-500 font-light mt-1 max-w-xl">
              Moderate visitor submissions before public release and manage curated owner
              testimonials shown on the Guest Feedback page.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={loadData}
              disabled={loading}
              className="rounded-none text-xs border-stone-200 cursor-pointer"
            >
              <RefreshCw size={13} className={`mr-1.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={openCreateModal}
              className="rounded-none bg-[#18392f] text-white hover:bg-[#18392f]/90 text-xs uppercase tracking-widest px-5 cursor-pointer"
            >
              <Plus size={14} className="mr-1.5" />
              Add Curated Feedback
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-[1440px] mx-auto px-6 sm:px-10 py-8 space-y-6">
        {/* ── Notice Banner ────────────────────────────────────── */}
        {notice && (
          <div
            className={`p-4 border text-xs flex items-center justify-between gap-3 ${
              notice.type === 'success'
                ? 'bg-emerald-50/90 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            <div className="flex items-center gap-2">
              {notice.type === 'success' ? (
                <CheckCircle2 size={15} className="text-emerald-700 shrink-0" />
              ) : (
                <AlertCircle size={15} className="text-red-600 shrink-0" />
              )}
              <span>{notice.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="text-[11px] font-mono uppercase tracking-wider opacity-70 hover:opacity-100 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* ── KPI Summary Row ──────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-stone-200/80 p-5">
            <span className="font-mono text-[10px] uppercase tracking-widest text-stone-400">
              Visitor Submissions
            </span>
            <p className="text-2xl font-light text-stone-900 mt-1">{stats.totalSubmissions}</p>
          </div>
          <div className="bg-white border border-stone-200/80 p-5">
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#c4a35a]">
              Pending Moderation
            </span>
            <p className="text-2xl font-light text-stone-900 mt-1">{stats.pending}</p>
          </div>
          <div className="bg-white border border-stone-200/80 p-5">
            <span className="font-mono text-[10px] uppercase tracking-widest text-stone-400">
              Curated Entries
            </span>
            <p className="text-2xl font-light text-stone-900 mt-1">{stats.totalCurated}</p>
          </div>
          <div className="bg-white border border-stone-200/80 p-5">
            <span className="font-mono text-[10px] uppercase tracking-widest text-stone-400">
              Published Live
            </span>
            <p className="text-2xl font-light text-[#18392f] mt-1">{stats.published}</p>
          </div>
        </div>

        {/* ── Tabs Bar ─────────────────────────────────────────── */}
        <div className="border-b border-stone-200 flex items-center gap-6">
          <button
            type="button"
            onClick={() => {
              setActiveTab('submissions')
              setStatusFilter('all')
            }}
            className={`pb-3 text-xs uppercase tracking-widest font-mono flex items-center gap-2 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'submissions'
                ? 'border-[#18392f] text-stone-900 font-semibold'
                : 'border-transparent text-stone-400 hover:text-stone-700'
            }`}
          >
            <Inbox size={14} />
            <span>Visitor Submissions ({stats.totalSubmissions})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('curated')
              setStatusFilter('all')
            }}
            className={`pb-3 text-xs uppercase tracking-widest font-mono flex items-center gap-2 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'curated'
                ? 'border-[#18392f] text-stone-900 font-semibold'
                : 'border-transparent text-stone-400 hover:text-stone-700'
            }`}
          >
            <Sparkles size={14} />
            <span>Curated Content ({stats.totalCurated})</span>
          </button>
        </div>

        {/* ── Table Panel ──────────────────────────────────────── */}
        <section className="bg-white border border-stone-200/80">
          <div className="p-5 border-b border-stone-100 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
              />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search guest name, project, or message..."
                className="pl-9 rounded-none border-stone-200 text-xs"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(['all', 'pending', 'approved', 'rejected'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`px-3 py-1.5 text-[11px] font-mono uppercase tracking-wider border transition-colors cursor-pointer ${
                    statusFilter === status
                      ? 'bg-[#18392f] text-white border-[#18392f]'
                      : 'bg-white text-stone-600 border-stone-200 hover:border-stone-400'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-xs text-stone-400 flex items-center justify-center gap-2">
              <Loader2 size={15} className="animate-spin" />
              Loading feedback entries...
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <p className="text-sm text-stone-500 font-light">
                {activeTab === 'submissions'
                  ? 'No visitor submissions match this filter.'
                  : 'No curated testimonials created yet.'}
              </p>
              {activeTab === 'curated' && (
                <Button
                  type="button"
                  size="sm"
                  onClick={openCreateModal}
                  className="rounded-none bg-[#18392f] text-white text-xs cursor-pointer"
                >
                  <Plus size={13} className="mr-1.5" />
                  Create Curated Feedback
                </Button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-stone-200/80 bg-[#faf8f6] text-[10px] font-mono uppercase tracking-widest text-stone-500">
                    <th className="py-3.5 px-5">Author</th>
                    <th className="py-3.5 px-4">Project &amp; Message</th>
                    <th className="py-3.5 px-4">Rating</th>
                    <th className="py-3.5 px-4">Moderation</th>
                    <th className="py-3.5 px-4">Public</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-xs">
                  {filteredItems.map((item) => {
                    const meta = statusMeta(item.status)
                    const isBusy = busyItemId === item.id

                    return (
                      <tr key={item.id} className="hover:bg-[#faf8f6]/60 transition-colors">
                        <td className="py-4 px-5 align-top">
                          <div className="flex items-start gap-3">
                            {item.avatar_url ? (
                              <img
                                src={item.avatar_url}
                                alt={item.name}
                                className="w-8 h-8 object-cover border border-stone-200 shrink-0"
                              />
                            ) : (
                              <div className="w-8 h-8 bg-[#faf8f6] border border-stone-200 flex items-center justify-center font-mono text-[11px] text-stone-500 shrink-0">
                                {item.name.slice(0, 1).toUpperCase()}
                              </div>
                            )}
                            <div>
                              <div className="font-medium text-stone-900 flex items-center gap-1.5">
                                <span>{item.name}</span>
                                {item.is_confidential && (
                                  <span
                                    title="Marked confidential by visitor"
                                    className="inline-flex items-center text-amber-700"
                                  >
                                    <Lock size={11} />
                                  </span>
                                )}
                              </div>
                              {item.position && (
                                <div className="text-[11px] text-stone-500">{item.position}</div>
                              )}
                              {item.email && (
                                <div className="text-[11px] text-stone-400">{item.email}</div>
                              )}
                              <div className="text-[10px] font-mono text-stone-400 mt-0.5">
                                {formatDate(item.created_at)}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="py-4 px-4 align-top max-w-md">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="font-medium text-stone-800">
                              {item.hotel_visited || 'General Experience'}
                            </span>
                            {item.category && (
                              <span className="text-[10px] font-mono uppercase tracking-wider text-[#c4a35a]">
                                · {item.category}
                              </span>
                            )}
                          </div>
                          <p className="text-stone-600 line-clamp-2 font-light leading-relaxed">
                            {item.message}
                          </p>
                        </td>

                        <td className="py-4 px-4 align-top whitespace-nowrap">
                          {item.rating ? (
                            <div className="flex items-center gap-0.5 text-[#c4a35a]">
                              {Array.from({ length: item.rating }).map((_, idx) => (
                                <Star key={idx} size={11} className="fill-[#c4a35a]" />
                              ))}
                            </div>
                          ) : null}
                          <div className="text-[11px] font-mono text-stone-500 mt-0.5">
                            {item.rating_label || (item.rating ? `${item.rating} / 5` : '—')}
                          </div>
                        </td>

                        <td className="py-4 px-4 align-top">
                          <div className="space-y-2">
                            <span
                              className={`inline-block px-2 py-0.5 text-[10px] font-mono uppercase border ${meta.style}`}
                            >
                              {meta.label}
                            </span>

                            {item.status === 'pending' && (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() =>
                                    handleModerate(
                                      item,
                                      {
                                        status: 'approved',
                                        is_published: !item.is_confidential,
                                      },
                                      item.is_confidential
                                        ? `Approved confidential note from ${item.name} (kept private).`
                                        : `Approved and published feedback from ${item.name}.`
                                    )
                                  }
                                  className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono uppercase bg-[#18392f] text-white hover:bg-[#18392f]/90 cursor-pointer"
                                >
                                  <Check size={10} />
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() =>
                                    handleModerate(
                                      item,
                                      { status: 'rejected', is_published: false },
                                      `Rejected feedback from ${item.name}.`
                                    )
                                  }
                                  className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono uppercase border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                                >
                                  <X size={10} />
                                  Reject
                                </button>
                              </div>
                            )}
                          </div>
                        </td>

                        <td className="py-4 px-4 align-top">
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={item.is_published}
                              disabled={isBusy || item.is_confidential}
                              onCheckedChange={(checked) => handleTogglePublish(item, checked)}
                              className="data-[state=checked]:bg-[#18392f] cursor-pointer"
                            />
                            <Badge
                              variant={item.is_published ? 'emerald' : 'secondary'}
                              className="text-[10px] font-mono uppercase"
                            >
                              {item.is_confidential
                                ? 'Private'
                                : item.is_published
                                  ? 'Live'
                                  : 'Hidden'}
                            </Badge>
                          </div>
                        </td>

                        <td className="py-4 px-5 align-top">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setViewingItem(item)}
                              className="h-8 px-2.5 rounded-none border-stone-200 cursor-pointer"
                              title="Inspect feedback"
                            >
                              <Eye size={13} />
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => openEditModal(item)}
                              className="h-8 px-2.5 rounded-none border-stone-200 cursor-pointer"
                              title="Edit feedback"
                            >
                              <Pencil size={13} />
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => handleDelete(item)}
                              className="h-8 px-2.5 rounded-none border-stone-200 text-red-600 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                              title="Delete feedback"
                            >
                              <Trash2 size={13} />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {/* ── MODAL: INSPECT & MODERATE FEEDBACK ─────────────────── */}
      {viewingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-white border border-stone-200 p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-stone-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#c4a35a]">
                    {viewingItem.source === 'admin' ? 'Curated Content' : 'Visitor Submission'} #
                    {viewingItem.id}
                  </span>
                  <span
                    className={`px-2 py-0.5 text-[10px] font-mono uppercase border ${statusMeta(viewingItem.status).style}`}
                  >
                    {statusMeta(viewingItem.status).label}
                  </span>
                </div>
                <h2 className="text-xl font-medium text-stone-900 mt-1">{viewingItem.name}</h2>
                {viewingItem.position && (
                  <p className="text-xs text-stone-500">{viewingItem.position}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setViewingItem(null)}
                className="p-1 text-stone-400 hover:text-stone-900 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {viewingItem.is_confidential && (
              <div className="p-3 bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2">
                <Lock size={14} className="shrink-0" />
                <span>
                  This note was marked <strong>Confidential</strong> for internal executive review
                  only and cannot be published publicly.
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#faf8f6] border border-stone-200/80 p-4 text-xs">
              <div className="flex items-center gap-2 text-stone-700 break-all">
                <Mail size={13} className="text-[#c4a35a] shrink-0" />
                <span>{viewingItem.email || 'No email'}</span>
              </div>
              <div className="flex items-center gap-2 text-stone-700">
                <Building2 size={13} className="text-[#c4a35a] shrink-0" />
                <span>{viewingItem.hotel_visited || 'General'}</span>
              </div>
              <div className="flex items-center gap-2 text-stone-700">
                <Calendar size={13} className="text-[#c4a35a] shrink-0" />
                <span>{viewingItem.visit_period || formatDate(viewingItem.created_at)}</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase tracking-widest text-stone-500">
                  Feedback Message
                </span>
                <span className="text-[11px] font-mono text-[#c4a35a]">
                  {viewingItem.rating_label ||
                    (viewingItem.rating ? `${viewingItem.rating} / 5 Stars` : 'No Rating')}
                </span>
              </div>
              <div className="p-5 bg-[#faf8f6] border border-stone-200/80 text-sm text-stone-800 font-light leading-relaxed whitespace-pre-line">
                &ldquo;{viewingItem.message}&rdquo;
              </div>
            </div>

            <div className="pt-4 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {!viewingItem.is_confidential && (
                  <Button
                    type="button"
                    size="sm"
                    disabled={busyItemId === viewingItem.id}
                    onClick={() =>
                      handleModerate(
                        viewingItem,
                        { status: 'approved', is_published: true },
                        `Approved and published feedback from ${viewingItem.name}.`
                      )
                    }
                    className="rounded-none bg-[#18392f] text-white text-xs cursor-pointer"
                  >
                    <Check size={13} className="mr-1.5" />
                    Approve &amp; Publish
                  </Button>
                )}

                {viewingItem.status !== 'approved' && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={busyItemId === viewingItem.id}
                    onClick={() =>
                      handleModerate(
                        viewingItem,
                        { status: 'approved', is_published: false },
                        `Approved feedback from ${viewingItem.name} (kept unpublished).`
                      )
                    }
                    className="rounded-none text-xs border-emerald-300 text-emerald-800 hover:bg-emerald-50 cursor-pointer"
                  >
                    Approve Only
                  </Button>
                )}

                {viewingItem.status !== 'rejected' && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={busyItemId === viewingItem.id}
                    onClick={() =>
                      handleModerate(
                        viewingItem,
                        { status: 'rejected', is_published: false },
                        `Rejected feedback from ${viewingItem.name}.`
                      )
                    }
                    className="rounded-none text-xs border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    Reject
                  </Button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => openEditModal(viewingItem)}
                  className="rounded-none text-xs cursor-pointer"
                >
                  <Pencil size={13} className="mr-1.5" />
                  Edit
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setViewingItem(null)}
                  className="rounded-none text-xs cursor-pointer"
                >
                  Close
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: CREATE / EDIT FEEDBACK ──────────────────────── */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-white border border-stone-200">
            <div className="sticky top-0 bg-white border-b border-stone-200 px-6 py-4 flex items-center justify-between z-10">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#c4a35a]">
                  {editingItem ? 'Edit Feedback' : 'Create Curated Testimonial'}
                </span>
                <h2 className="text-lg font-medium text-stone-900">
                  {editingItem ? editingItem.name : 'New Feedback Entry'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="p-1 text-stone-400 hover:text-stone-900 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-5">
              {formError && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
                  <AlertCircle size={14} className="shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs">Customer / Guest Name *</Label>
                  <Input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. S. & M. Vannak"
                    className="rounded-none text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Position or Company</Label>
                  <Input
                    value={form.position}
                    onChange={(e) => setForm({ ...form, position: e.target.value })}
                    placeholder="e.g. Residence Owner, BKK1"
                    className="rounded-none text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs">Related Project / Residence</Label>
                  <Input
                    list="feedback-projects-list"
                    value={form.hotel_visited}
                    onChange={(e) => setForm({ ...form, hotel_visited: e.target.value })}
                    placeholder="Select or type residence name"
                    className="rounded-none text-xs"
                  />
                  <datalist id="feedback-projects-list">
                    {projectNames.map((title) => (
                      <option key={title} value={title} />
                    ))}
                  </datalist>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Category</Label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full h-9 px-3 bg-white border border-stone-200 text-xs rounded-none focus:outline-none focus:border-[#18392f]"
                  >
                    {FEEDBACK_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs">Rating (1–5)</Label>
                  <select
                    value={form.rating}
                    onChange={(e) => setForm({ ...form, rating: e.target.value })}
                    className="w-full h-9 px-3 bg-white border border-stone-200 text-xs rounded-none focus:outline-none focus:border-[#18392f]"
                  >
                    <option value="">None</option>
                    <option value="5">5 — Outstanding</option>
                    <option value="4">4 — Great</option>
                    <option value="3">3 — Good</option>
                    <option value="2">2 — Fair</option>
                    <option value="1">1 — Needs Attention</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Impression Label</Label>
                  <select
                    value={form.rating_label}
                    onChange={(e) => setForm({ ...form, rating_label: e.target.value })}
                    className="w-full h-9 px-3 bg-white border border-stone-200 text-xs rounded-none focus:outline-none focus:border-[#18392f]"
                  >
                    {RATING_LABELS.map((label) => (
                      <option key={label} value={label}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Visit / Stay Period</Label>
                  <Input
                    value={form.visit_period}
                    onChange={(e) => setForm({ ...form, visit_period: e.target.value })}
                    placeholder="e.g. November 2026"
                    className="rounded-none text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs">Email (Internal — never exposed publicly)</Label>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="guest@domain.com"
                    className="rounded-none text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Avatar Image URL or Upload</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="url"
                      value={form.avatar_url}
                      onChange={(e) => setForm({ ...form, avatar_url: e.target.value })}
                      placeholder="https://..."
                      className="rounded-none text-xs"
                    />
                    <label className="h-9 px-3 border border-stone-200 bg-[#faf8f6] hover:border-[#18392f] inline-flex items-center gap-1.5 text-xs text-stone-700 cursor-pointer shrink-0">
                      {uploadingAvatar ? (
                        <Loader2 size={13} className="animate-spin" />
                      ) : (
                        <Upload size={13} />
                      )}
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Feedback Message *</Label>
                <Textarea
                  required
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Write or refine the customer reflection..."
                  className="rounded-none text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center pt-3 border-t border-stone-100">
                <div className="space-y-1.5">
                  <Label className="text-xs">Moderation Status</Label>
                  <select
                    value={form.status}
                    onChange={(e) => {
                      const nextStatus = e.target.value as FeedbackStatus
                      setForm((prev) => ({
                        ...prev,
                        status: nextStatus,
                        is_published: nextStatus === 'approved' ? prev.is_published : false,
                      }))
                    }}
                    className="w-full h-9 px-3 bg-white border border-stone-200 text-xs rounded-none focus:outline-none focus:border-[#18392f]"
                  >
                    {FEEDBACK_STATUSES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2.5 pt-5">
                  <Switch
                    id="feedback-confidential"
                    checked={form.is_confidential}
                    onCheckedChange={(checked) =>
                      setForm((prev) => ({
                        ...prev,
                        is_confidential: checked,
                        is_published: checked ? false : prev.is_published,
                      }))
                    }
                    className="data-[state=checked]:bg-amber-700 cursor-pointer"
                  />
                  <Label htmlFor="feedback-confidential" className="text-xs cursor-pointer">
                    Confidential
                  </Label>
                </div>

                <div className="flex items-center gap-2.5 pt-5">
                  <Switch
                    id="feedback-published"
                    checked={form.is_published}
                    disabled={form.status !== 'approved' || form.is_confidential}
                    onCheckedChange={(checked) => setForm({ ...form, is_published: checked })}
                    className="data-[state=checked]:bg-[#18392f] cursor-pointer"
                  />
                  <Label htmlFor="feedback-published" className="text-xs cursor-pointer">
                    Publish Live
                  </Label>
                </div>
              </div>

              <div className="pt-4 border-t border-stone-100 flex items-center justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditorOpen(false)}
                  className="rounded-none text-xs cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={saving || uploadingAvatar}
                  className="rounded-none bg-[#18392f] text-white hover:bg-[#18392f]/90 text-xs uppercase tracking-widest px-6 cursor-pointer"
                >
                  {saving ? (
                    <span className="flex items-center gap-2">
                      <Loader2 size={13} className="animate-spin" />
                      Saving...
                    </span>
                  ) : editingItem ? (
                    'Save Changes'
                  ) : (
                    'Create Feedback'
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}