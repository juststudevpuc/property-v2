import React, { useState, useEffect, useMemo, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  ExternalLink,
  Check,
  AlertCircle,
  Loader2,
  Building2,
  Image as ImageIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import KeyStatsEditor from '@/components/admin/projects/KeyStatsEditor'
import HouseTypesEditor from '@/components/admin/projects/HouseTypesEditor'
import AmenitiesEditor from '@/components/admin/projects/AmenitiesEditor'
import GalleryEditor from '@/components/admin/projects/GalleryEditor'
import ProjectMonographPreview from '@/components/admin/projects/ProjectMonographPreview'
import ImageUrlField from '@/components/admin/ImageUrlField'
import {
  fetchAdminProjects,
  createAdminProject,
  updateAdminProject,
  deleteAdminProject,
  ApiError,
  type AdminProject,
  type ProjectPayload,
} from '@/lib/api'

/* ─── Helpers ────────────────────────────────────────────── */

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

const CATEGORY_OPTIONS = ['Condominium', 'Detached House', 'Super Luxury Residence']

const EMPTY_PROJECT_FORM: ProjectPayload = {
  title: '',
  slug: '',
  category: 'Condominium',
  tagline: '',
  starting_price: '',
  cover_image: '',
  video_url: '',
  overview: '',
  design_approach: '',
  key_stats: [],
  house_types: [],
  amenities: [],
  gallery_images: [],
  progress_text: 'Construction of the residence project is completed',
  progress_percent: 100,
  audit_label: 'DEVELOPMENT AUDIT VERIFIED',
  is_published: true,
}

type WriteSubTab = 'hero' | 'philosophy' | 'typologies' | 'amenities' | 'milestone'

/**
 * ProjectManagerPage
 * ─────────────────────────────────────────────────────────────
 * Standalone Admin Residence & Project CMS Management module.
 * Provides live search, category/status filters, inline publish
 * toggles, modular 5-tab write editor, and an interactive monograph
 * preview matching the public ProjectDetailPage.
 */
export default function ProjectManagerPage() {
  const [projects, setProjects] = useState<AdminProject[]>([])
  const [loading, setLoading] = useState(true)
  const [pageError, setPageError] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  // Filters
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL')
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PUBLISHED' | 'DRAFT'>('ALL')

  // Drawer / Form State
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [drawerMode, setDrawerMode] = useState<'write' | 'preview'>('write')
  const [activeWriteTab, setActiveWriteTab] = useState<WriteSubTab>('hero')
  const [editingProject, setEditingProject] = useState<AdminProject | null>(null)
  const [form, setForm] = useState<ProjectPayload>(EMPTY_PROJECT_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false)

  // Inline Delete & Toggle Trackers
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [togglingId, setTogglingId] = useState<number | null>(null)

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev))
    }, 3500)
  }

  /* ─── Data Loading ────────────────────────────────────────── */

  const loadProjects = async () => {
    setLoading(true)
    setPageError(null)
    try {
      const data = await fetchAdminProjects()
      setProjects(data)
    } catch (err) {
      setPageError(err instanceof Error ? err.message : 'Failed to load projects.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProjects()
  }, [])

  /* ─── Filtered Residence Set ──────────────────────────────── */

  const filteredProjects = useMemo(() => {
    return projects.filter((item) => {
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
        (item.tagline ?? '').toLowerCase().includes(q) ||
        (item.starting_price ?? '').toLowerCase().includes(q)

      return matchesCategory && matchesStatus && matchesSearch
    })
  }, [projects, categoryFilter, statusFilter, searchQuery])

  const publishedCount = projects.filter((p) => p.is_published).length
  const draftCount = projects.length - publishedCount

  /* ─── Track Unsaved Changes ───────────────────────────────── */

  const isDirty = useMemo(() => {
    if (editingProject) {
      return (
        form.title !== editingProject.title ||
        form.category !== editingProject.category ||
        (form.tagline ?? '') !== (editingProject.tagline ?? '') ||
        (form.starting_price ?? '') !== (editingProject.starting_price ?? '') ||
        (form.cover_image ?? '') !== (editingProject.cover_image ?? '') ||
        (form.video_url ?? '') !== (editingProject.video_url ?? '') ||
        (form.overview ?? '') !== (editingProject.overview ?? '') ||
        (form.design_approach ?? '') !== (editingProject.design_approach ?? '') ||
        (form.progress_text ?? '') !== (editingProject.progress_text ?? '') ||
        form.progress_percent !== editingProject.progress_percent ||
        (form.audit_label ?? '') !== (editingProject.audit_label ?? '') ||
        form.is_published !== editingProject.is_published ||
        JSON.stringify(form.key_stats) !== JSON.stringify(editingProject.key_stats) ||
        JSON.stringify(form.house_types) !== JSON.stringify(editingProject.house_types) ||
        JSON.stringify(form.amenities) !== JSON.stringify(editingProject.amenities) ||
        JSON.stringify(form.gallery_images) !== JSON.stringify(editingProject.gallery_images)
      )
    }
    return Boolean(
      form.title.trim() !== '' ||
      (form.tagline && form.tagline.trim() !== '') ||
      (form.cover_image && form.cover_image.trim() !== '') ||
      (form.overview && form.overview.trim() !== '') ||
      form.key_stats.length > 0 ||
      form.house_types.length > 0 ||
      form.amenities.length > 0 ||
      form.gallery_images.length > 0
    )
  }, [form, editingProject])

  /* ─── Drawer Open / Close Handlers ───────────────────────── */

  const openCreateDrawer = () => {
    setEditingProject(null)
    setForm({ ...EMPTY_PROJECT_FORM })
    setDrawerMode('write')
    setActiveWriteTab('hero')
    setHasAttemptedSubmit(false)
    setFormError(null)
    setFieldErrors({})
    setIsDrawerOpen(true)
  }

  const openEditDrawer = (project: AdminProject) => {
    setEditingProject(project)
    setForm({
      title: project.title,
      slug: project.slug,
      category: project.category || 'Condominium',
      tagline: project.tagline ?? '',
      starting_price: project.starting_price ?? '',
      cover_image: project.cover_image ?? '',
      video_url: project.video_url ?? '',
      overview: project.overview ?? '',
      design_approach: project.design_approach ?? '',
      key_stats: Array.isArray(project.key_stats) ? [...project.key_stats] : [],
      house_types: Array.isArray(project.house_types) ? [...project.house_types] : [],
      amenities: Array.isArray(project.amenities) ? [...project.amenities] : [],
      gallery_images: Array.isArray(project.gallery_images) ? [...project.gallery_images] : [],
      progress_text: project.progress_text ?? 'Construction of the residence project is completed',
      progress_percent: project.progress_percent ?? 100,
      audit_label: project.audit_label ?? 'DEVELOPMENT AUDIT VERIFIED',
      is_published: Boolean(project.is_published),
    })
    setDrawerMode('write')
    setActiveWriteTab('hero')
    setHasAttemptedSubmit(false)
    setFormError(null)
    setFieldErrors({})
    setIsDrawerOpen(true)
  }

  const handleRequestClose = () => {
    if (submitting) return
    if (isDirty) {
      const confirmed = window.confirm(
        'You have unsaved changes in this residence monograph. Discard changes and close?'
      )
      if (!confirmed) return
    }
    setIsDrawerOpen(false)
    setEditingProject(null)
    setDrawerMode('write')
    setHasAttemptedSubmit(false)
    setFormError(null)
    setFieldErrors({})
  }

  // Keyboard Escape listener
  useEffect(() => {
    if (!isDrawerOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleRequestClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isDrawerOpen, isDirty, submitting])

  /* ─── Inline Publish Toggle ──────────────────────────────── */

  const handleTogglePublish = async (project: AdminProject) => {
    setTogglingId(project.id)
    try {
      const updated = await updateAdminProject(project.id, {
        ...project,
        is_published: !project.is_published,
      })
      setProjects((prev) => prev.map((p) => (p.id === project.id ? updated : p)))
      showToast(
        updated.is_published
          ? `"${project.title}" published to live portfolio.`
          : `"${project.title}" moved to draft archive.`
      )
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update publication status.')
    } finally {
      setTogglingId(null)
    }
  }

  /* ─── Delete Residence ───────────────────────────────────── */

  const handleDelete = async (id: number) => {
    setDeletingId(id)
    try {
      await deleteAdminProject(id)
      setProjects((prev) => prev.filter((p) => p.id !== id))
      setConfirmDeleteId(null)
      showToast('Residence permanently deleted.')
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete residence.')
    } finally {
      setDeletingId(null)
    }
  }

  /* ─── Form Submission ────────────────────────────────────── */

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setHasAttemptedSubmit(true)
    setFormError(null)
    setFieldErrors({})

    if (!form.title.trim()) {
      setFieldErrors({ title: ['Residence title is required.'] })
      setFormError('Please resolve the required title field.')
      setActiveWriteTab('hero')
      return
    }

    setSubmitting(true)
    try {
      const payload: ProjectPayload = {
        ...form,
        title: form.title.trim(),
        slug: slugify(form.title),
      }

      if (editingProject) {
        const updated = await updateAdminProject(editingProject.id, payload)
        setProjects((prev) => prev.map((p) => (p.id === editingProject.id ? updated : p)))
        showToast('Residence monograph successfully updated.')
      } else {
        const created = await createAdminProject(payload)
        setProjects((prev) => [created, ...prev])
        showToast('New residence monograph published.')
      }
      setIsDrawerOpen(false)
      setEditingProject(null)
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message)
        if (err.errors) setFieldErrors(err.errors)
      } else {
        setFormError(err instanceof Error ? err.message : 'Failed to save residence.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 p-6 md:p-8 bg-[#faf8f6] min-h-screen font-sans text-stone-900 select-none">
      {/* ── Toast Notification ── */}
      {toast && (
        <div className="fixed top-6 right-6 z-50 bg-[#18392f] text-white px-5 py-3 shadow-none border border-stone-800 text-xs uppercase tracking-widest flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <Check className="w-4 h-4 text-[#c4a35a]" />
          <span>{toast}</span>
        </div>
      )}

      {/* ── Top Header Banner & Stats ── */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-stone-200/80">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="w-6 h-[1px] bg-[#c4a35a]" />
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#c4a35a] font-medium">
              PORTFOLIO MONOGRAPH CMS
            </span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-light text-stone-900 tracking-tight">
            Residences &amp; Projects
          </h1>
          <p className="text-xs text-stone-500 font-light mt-1">
            Manage architectural monograph pages, residence typologies, amenities, and structural milestones.
          </p>
        </div>

        {/* Counter Badges & Action */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white px-3 py-2 border border-stone-200/80 text-xs">
            <span className="text-stone-400 uppercase tracking-widest text-[10px]">Total</span>
            <span className="font-mono font-medium text-stone-800">{projects.length}</span>
            <span className="text-stone-300">|</span>
            <span className="text-emerald-700 uppercase tracking-widest text-[10px]">Published</span>
            <span className="font-mono font-medium text-emerald-800">{publishedCount}</span>
            <span className="text-stone-300">|</span>
            <span className="text-amber-700 uppercase tracking-widest text-[10px]">Drafts</span>
            <span className="font-mono font-medium text-amber-800">{draftCount}</span>
          </div>

          <Button
            type="button"
            onClick={openCreateDrawer}
            className="rounded-none bg-[#18392f] hover:bg-[#122b23] text-white text-xs uppercase tracking-[0.2em] font-medium px-5 py-2.5 shadow-none"
          >
            <Plus className="w-3.5 h-3.5 mr-1.5 text-[#c4a35a]" />
            New Residence
          </Button>
        </div>
      </div>

      {/* ── Filters & Search Bar ── */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-stretch sm:items-center bg-white p-4 border border-stone-200/80">
        <div className="flex flex-wrap items-center gap-2">
          {/* Category Pills */}
          {['ALL', 'Condominium', 'Detached House'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 text-[11px] uppercase tracking-wider font-medium border transition-colors cursor-pointer rounded-none ${
                categoryFilter === cat
                  ? 'bg-stone-900 text-white border-stone-900'
                  : 'bg-white text-stone-600 border-stone-200 hover:border-stone-400'
              }`}
            >
              {cat}
            </button>
          ))}

          <span className="text-stone-300 mx-1">|</span>

          {/* Status Pills */}
          {(['ALL', 'PUBLISHED', 'DRAFT'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-2.5 py-1 text-[10px] uppercase tracking-widest font-medium border transition-colors cursor-pointer rounded-none ${
                statusFilter === st
                  ? 'bg-[#18392f] text-white border-[#18392f]'
                  : 'bg-transparent text-stone-500 border-stone-200 hover:border-stone-400'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {/* Live Search */}
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search residences..."
            className="pl-8 text-xs rounded-none border-stone-300 focus-visible:border-stone-900"
          />
        </div>
      </div>

      {/* ── Main Residence Table ── */}
      {loading ? (
        <div className="py-24 text-center border border-stone-200 bg-white space-y-3">
          <Loader2 className="w-6 h-6 animate-spin mx-auto text-stone-600" />
          <p className="text-xs uppercase tracking-widest text-stone-400">Loading Portfolio Archive...</p>
        </div>
      ) : pageError ? (
        <div className="p-8 border border-red-200 bg-red-50/50 text-center space-y-3">
          <AlertCircle className="w-6 h-6 text-red-600 mx-auto" />
          <p className="text-xs text-red-700 font-medium">{pageError}</p>
          <Button
            type="button"
            onClick={loadProjects}
            variant="outline"
            size="sm"
            className="rounded-none border-red-300 text-red-800"
          >
            Retry Connection
          </Button>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="py-20 text-center border border-dashed border-stone-300 bg-white space-y-3">
          <Building2 className="w-8 h-8 text-stone-300 mx-auto" />
          <p className="text-xs uppercase tracking-[0.2em] text-stone-400">
            No residences found matching criteria.
          </p>
          <Button
            type="button"
            onClick={openCreateDrawer}
            variant="outline"
            size="sm"
            className="rounded-none border-stone-300 text-stone-800 text-[10px] uppercase tracking-wider"
          >
            + Create First Residence
          </Button>
        </div>
      ) : (
        <div className="bg-white border border-stone-200/80">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">Visual</TableHead>
                <TableHead>Residence &amp; Public Route</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Valuation / Price</TableHead>
                <TableHead className="text-center">Published</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProjects.map((project) => (
                <TableRow key={project.id} className="hover:bg-stone-50/70 transition-colors">
                  {/* Thumbnail */}
                  <TableCell>
                    <div className="relative aspect-[16/10] w-14 bg-stone-100 border border-stone-200 overflow-hidden flex items-center justify-center">
                      {project.cover_image ? (
                        <img
                          src={project.cover_image}
                          alt={project.title}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            ;(e.target as HTMLElement).style.display = 'none'
                          }}
                        />
                      ) : (
                        <ImageIcon className="w-3.5 h-3.5 text-stone-300" />
                      )}
                    </div>
                  </TableCell>

                  {/* Title & Route */}
                  <TableCell>
                    <div className="space-y-0.5">
                      <span className="font-serif text-sm font-medium text-stone-900 block leading-tight">
                        {project.title}
                      </span>
                      <span className="font-mono text-[10px] text-stone-400 block">
                        /project/{project.slug}
                      </span>
                      {project.tagline && (
                        <span className="text-[11px] text-stone-500 font-light block line-clamp-1 italic">
                          {project.tagline}
                        </span>
                      )}
                    </div>
                  </TableCell>

                  {/* Category */}
                  <TableCell>
                    <Badge variant={project.category === 'Detached House' ? 'gold' : 'emerald'}>
                      {project.category}
                    </Badge>
                  </TableCell>

                  {/* Price */}
                  <TableCell>
                    <span className="font-mono text-xs text-stone-700">
                      {project.starting_price || '—'}
                    </span>
                  </TableCell>

                  {/* Publish Switch */}
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center">
                      <Switch
                        checked={project.is_published}
                        disabled={togglingId === project.id}
                        onCheckedChange={() => handleTogglePublish(project)}
                      />
                    </div>
                  </TableCell>

                  {/* Actions */}
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {/* Public Preview */}
                      <Link
                        to={`/project/${project.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        title="View Public Page"
                        className="p-1.5 border border-stone-200 text-stone-500 hover:text-stone-900 hover:border-stone-400 transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>

                      {/* Edit */}
                      <button
                        type="button"
                        onClick={() => openEditDrawer(project)}
                        title="Edit Residence Monograph"
                        className="p-1.5 border border-stone-200 text-stone-600 hover:text-stone-900 hover:border-stone-900 transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>

                      {/* Delete */}
                      {confirmDeleteId === project.id ? (
                        <div className="flex items-center gap-1 animate-in fade-in">
                          <button
                            type="button"
                            disabled={deletingId === project.id}
                            onClick={() => handleDelete(project.id)}
                            className="px-2 py-1 bg-red-700 text-white text-[10px] uppercase tracking-wider hover:bg-red-800 cursor-pointer"
                          >
                            {deletingId === project.id ? '...' : 'Confirm'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-1.5 py-1 border border-stone-200 text-stone-500 text-[10px] hover:text-stone-800 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(project.id)}
                          title="Delete Residence"
                          className="p-1.5 border border-stone-200 text-stone-400 hover:text-red-700 hover:border-red-300 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* ── Slide-Over Editor Drawer ── */}
      {isDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleRequestClose()
          }}
        >
          <div className="w-full max-w-4xl bg-white h-full flex flex-col shadow-2xl border-l border-stone-300 animate-in slide-in-from-right duration-300">
            {/* Drawer Header */}
            <div className="px-6 py-4 bg-[#faf8f6] border-b border-stone-200/80 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                {/* Write / Preview Tab Switcher */}
                <div className="inline-flex border border-stone-300 bg-stone-100 p-0.5">
                  <button
                    type="button"
                    onClick={() => setDrawerMode('write')}
                    className={`px-3 py-1 text-xs uppercase tracking-wider font-medium transition-colors cursor-pointer ${
                      drawerMode === 'write'
                        ? 'bg-stone-900 text-white'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    Write Mode
                  </button>
                  <button
                    type="button"
                    onClick={() => setDrawerMode('preview')}
                    className={`px-3 py-1 text-xs uppercase tracking-wider font-medium transition-colors cursor-pointer ${
                      drawerMode === 'preview'
                        ? 'bg-stone-900 text-white'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    Preview Monograph
                  </button>
                </div>

                <div className="hidden sm:block">
                  <span className="text-xs font-serif font-light text-stone-800">
                    {editingProject ? `Editing: ${editingProject.title}` : 'Drafting New Residence'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleRequestClose}
                  className="p-1.5 border border-stone-200 text-stone-500 hover:text-stone-900 hover:border-stone-400 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Error Banner */}
            {formError && (
              <div className="px-6 py-2.5 bg-red-50 border-b border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {/* Drawer Body */}
            <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0">
              <div className="flex-1 overflow-y-auto">
                {drawerMode === 'preview' ? (
                  /* ── Preview Mode: Interactive Monograph ── */
                  <ProjectMonographPreview form={form} />
                ) : (
                  /* ── Write Mode: 5 Clean Sub-Tabs ── */
                  <div className="p-6 md:p-8 space-y-6">
                    <Tabs
                      value={activeWriteTab}
                      onValueChange={(val) => setActiveWriteTab(val as WriteSubTab)}
                    >
                      <TabsList className="w-full flex justify-between overflow-x-auto pb-1 mb-6">
                        <TabsTrigger value="hero">1. Identity &amp; Hero</TabsTrigger>
                        <TabsTrigger value="philosophy">2. Philosophy &amp; Stats</TabsTrigger>
                        <TabsTrigger value="typologies">3. Typologies ({form.house_types.length})</TabsTrigger>
                        <TabsTrigger value="amenities">4. Amenities &amp; Gallery</TabsTrigger>
                        <TabsTrigger value="milestone">5. Milestone</TabsTrigger>
                      </TabsList>

                      {/* ── Sub-Tab 1: Identity & Hero ── */}
                      <TabsContent value="hero" className="space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* Title */}
                          <div className="space-y-1.5">
                            <Label className="text-xs uppercase tracking-wider text-stone-600 font-medium">
                              Residence Title *
                            </Label>
                            <Input
                              type="text"
                              value={form.title}
                              onChange={(e) => setForm({ ...form, title: e.target.value })}
                              placeholder="e.g. CIRA Residences"
                              className={`rounded-none border-stone-300 text-xs ${
                                fieldErrors.title ? 'border-red-400 focus-visible:border-red-500' : ''
                              }`}
                            />
                            {form.title && (
                              <span className="font-mono text-[10px] text-stone-400 block">
                                Live URL: /project/{slugify(form.title)}
                              </span>
                            )}
                          </div>

                          {/* Category */}
                          <div className="space-y-1.5">
                            <Label className="text-xs uppercase tracking-wider text-stone-600 font-medium">
                              Category
                            </Label>
                            <select
                              value={form.category}
                              onChange={(e) => setForm({ ...form, category: e.target.value })}
                              className="w-full px-3 py-2 bg-white border border-stone-300 rounded-none text-xs text-stone-900 focus:outline-none focus:border-stone-900"
                            >
                              {CATEGORY_OPTIONS.map((cat) => (
                                <option key={cat} value={cat}>
                                  {cat}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* Tagline */}
                          <div className="space-y-1.5">
                            <Label className="text-xs uppercase tracking-wider text-stone-600 font-medium">
                              Tagline / Monograph Subtitle
                            </Label>
                            <Input
                              type="text"
                              value={form.tagline || ''}
                              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                              placeholder="e.g. Super Luxury Detached House"
                              className="rounded-none border-stone-300 text-xs"
                            />
                          </div>

                          {/* Starting Price */}
                          <div className="space-y-1.5">
                            <Label className="text-xs uppercase tracking-wider text-stone-600 font-medium">
                              Starting Valuation / Price
                            </Label>
                            <Input
                              type="text"
                              value={form.starting_price || ''}
                              onChange={(e) => setForm({ ...form, starting_price: e.target.value })}
                              placeholder="e.g. 125 MB*"
                              className="rounded-none border-stone-300 text-xs font-mono"
                            />
                          </div>
                        </div>

                        {/* Cover Image URL + Live Preview */}
                        <div className="pt-2 border-t border-stone-200/80">
                          <ImageUrlField
                            label="Hero Cover Image URL (HTTPS)"
                            value={form.cover_image || ''}
                            onChange={(url) => setForm({ ...form, cover_image: url })}
                            placeholder="https://images.unsplash.com/..."
                            aspectRatio="21/9"
                            helpText="Recommended: 2400×1400px high-resolution architectural photograph."
                          />
                        </div>

                        {/* Architectural Film URL */}
                        <div className="space-y-1.5">
                          <Label className="text-xs uppercase tracking-wider text-stone-600 font-medium">
                            Optional Architectural Film Video URL
                          </Label>
                          <Input
                            type="url"
                            value={form.video_url || ''}
                            onChange={(e) => setForm({ ...form, video_url: e.target.value })}
                            placeholder="https://youtube.com/... or https://..."
                            className="rounded-none border-stone-300 text-xs"
                          />
                        </div>

                        {/* Publish Switch */}
                        <div className="p-4 bg-stone-50 border border-stone-200/80 flex items-center justify-between">
                          <div>
                            <span className="text-xs font-medium text-stone-900 block">
                              Publish Immediately to Portfolio
                            </span>
                            <span className="text-[11px] text-stone-500 font-light">
                              When enabled, this residence appears live in `/projects` and navigation.
                            </span>
                          </div>
                          <Switch
                            checked={form.is_published}
                            onCheckedChange={(checked) => setForm({ ...form, is_published: checked })}
                          />
                        </div>
                      </TabsContent>

                      {/* ── Sub-Tab 2: Philosophy & Stats ── */}
                      <TabsContent value="philosophy" className="space-y-6">
                        <div className="space-y-1.5">
                          <Label className="text-xs uppercase tracking-wider text-stone-600 font-medium">
                            Spatial Philosophy — Paragraph 1 (Overview)
                          </Label>
                          <Textarea
                            rows={4}
                            value={form.overview || ''}
                            onChange={(e) => setForm({ ...form, overview: e.target.value })}
                            placeholder="Conceived as a sanctuary of understated grandeur, each villa harmonizes monolithic forms with natural privacy..."
                            className="rounded-none border-stone-300 text-xs leading-relaxed"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <Label className="text-xs uppercase tracking-wider text-stone-600 font-medium">
                            Spatial Philosophy — Paragraph 2 (Design Approach)
                          </Label>
                          <Textarea
                            rows={4}
                            value={form.design_approach || ''}
                            onChange={(e) => setForm({ ...form, design_approach: e.target.value })}
                            placeholder="Designed for generational legacy, the interiors prioritize grand entertaining volumes alongside secluded private retreats..."
                            className="rounded-none border-stone-300 text-xs leading-relaxed"
                          />
                        </div>

                        {/* Repeatable Key Proportions */}
                        <div className="pt-2 border-t border-stone-200/80">
                          <KeyStatsEditor
                            stats={form.key_stats}
                            onChange={(stats) => setForm({ ...form, key_stats: stats })}
                          />
                        </div>
                      </TabsContent>

                      {/* ── Sub-Tab 3: Residence Typologies ── */}
                      <TabsContent value="typologies" className="space-y-6">
                        <HouseTypesEditor
                          houseTypes={form.house_types}
                          onChange={(houseTypes) => setForm({ ...form, house_types: houseTypes })}
                        />
                      </TabsContent>

                      {/* ── Sub-Tab 4: Amenities & Gallery ── */}
                      <TabsContent value="amenities" className="space-y-8">
                        <AmenitiesEditor
                          amenities={form.amenities}
                          onChange={(amenities) => setForm({ ...form, amenities })}
                        />

                        <div className="pt-4 border-t border-stone-200/80">
                          <GalleryEditor
                            gallery={form.gallery_images}
                            onChange={(gallery_images) => setForm({ ...form, gallery_images })}
                          />
                        </div>
                      </TabsContent>

                      {/* ── Sub-Tab 5: Milestone ── */}
                      <TabsContent value="milestone" className="space-y-5">
                        <div className="space-y-1.5">
                          <Label className="text-xs uppercase tracking-wider text-stone-600 font-medium">
                            Construction / Structural Execution Progress Text
                          </Label>
                          <Input
                            type="text"
                            value={form.progress_text || ''}
                            onChange={(e) => setForm({ ...form, progress_text: e.target.value })}
                            placeholder="Construction of the residence project is completed"
                            className="rounded-none border-stone-300 text-xs"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                              <Label className="text-xs uppercase tracking-wider text-stone-600 font-medium">
                                Completion Percentage (0–100%)
                              </Label>
                              <span className="font-mono text-xs font-medium text-stone-800">
                                {form.progress_percent}%
                              </span>
                            </div>
                            <Input
                              type="number"
                              min={0}
                              max={100}
                              value={form.progress_percent}
                              onChange={(e) =>
                                setForm({ ...form, progress_percent: Number(e.target.value) || 0 })
                              }
                              className="rounded-none border-stone-300 text-xs font-mono"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <Label className="text-xs uppercase tracking-wider text-stone-600 font-medium">
                              Audit / Certification Label
                            </Label>
                            <Input
                              type="text"
                              value={form.audit_label || ''}
                              onChange={(e) => setForm({ ...form, audit_label: e.target.value })}
                              placeholder="DEVELOPMENT AUDIT VERIFIED"
                              className="rounded-none border-stone-300 text-xs"
                            />
                          </div>
                        </div>

                        {/* Progress Preview Bar */}
                        <div className="p-4 bg-stone-50 border border-stone-200/80 space-y-2 mt-4">
                          <span className="text-[10px] uppercase tracking-wider text-stone-400 block font-medium">
                            Milestone Execution Bar Preview
                          </span>
                          <div className="w-full h-2.5 bg-stone-200 border border-stone-300 overflow-hidden">
                            <div
                              className="h-full bg-[#18392f] transition-all duration-300"
                              style={{ width: `${Math.min(100, Math.max(0, form.progress_percent))}%` }}
                            />
                          </div>
                        </div>
                      </TabsContent>
                    </Tabs>
                  </div>
                )}
              </div>

              {/* Drawer Footer Actions */}
              <div className="px-6 py-4 bg-[#faf8f6] border-t border-stone-200/80 flex items-center justify-between shrink-0">
                <div>
                  {drawerMode === 'preview' ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setDrawerMode('write')}
                      className="rounded-none border-stone-300 text-stone-700 text-xs uppercase tracking-wider"
                    >
                      ← Back to Write
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setDrawerMode('preview')}
                      className="rounded-none border-stone-300 text-stone-700 text-xs uppercase tracking-wider"
                    >
                      Preview Mode →
                    </Button>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={submitting}
                    onClick={handleRequestClose}
                    className="rounded-none border-stone-300 text-stone-700 text-xs uppercase tracking-widest hover:bg-stone-100"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="rounded-none bg-[#18392f] hover:bg-[#122b23] text-white text-xs uppercase tracking-[0.2em] font-medium px-6 py-2.5"
                  >
                    {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />}
                    <span>{editingProject ? 'Save Changes' : 'Publish Residence'}</span>
                  </Button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
