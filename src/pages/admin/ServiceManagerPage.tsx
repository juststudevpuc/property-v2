import React, { useState, useEffect, useMemo, useCallback } from 'react'
import {
  Plus,
  Search,
  Eye,
  PenSquare,
  Trash2,
  X,
  Sparkles,
  ShieldCheck,
  Building,
  Sliders,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'

import {
  fetchAdminServices,
  createAdminService,
  updateAdminService,
  deleteAdminService,
  type AdminServiceItem,
  type ServicePayload,
  type ServiceSectionType,
} from '@/lib/api'

import { BulletsListEditor } from '@/components/admin/services/BulletsListEditor'
import { ServiceLivePreview } from '@/components/admin/services/ServiceLivePreview'
import { PageBannerSettingsForm } from '@/components/admin/services/PageBannerSettingsForm'
import { ImageUrlField } from '@/components/admin/ImageUrlField'

/* ─── Default Form State ─────────────────────────────────────── */

const EMPTY_FORM: ServicePayload = {
  section_type: 'care_slide',
  sort_order: 0,
  tab_name: '',
  title: '',
  subtitle: '',
  intro: '',
  bullets: [],
  footnote: '',
  image_url: '',
  contact_desk: '',
  contact_phone: '',
  contact_email: '',
  contact_hours: '',
  is_published: true,
}

/* ─── Main Component ─────────────────────────────────────────── */

export default function ServiceManagerPage() {
  /* ─── State Management ───────────────────────────────────── */
  const [services, setServices] = useState<AdminServiceItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Top level active tab: 'care' | 'brokerage' | 'settings'
  const [activeTab, setActiveTab] = useState<'care' | 'brokerage' | 'settings'>('care')
  const [searchQuery, setSearchQuery] = useState('')

  // Slide-over drawer state
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [drawerMode, setDrawerMode] = useState<'write' | 'preview'>('write')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState<ServicePayload>(EMPTY_FORM)
  const [formInitial, setFormInitial] = useState<ServicePayload>(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [formErrors, setFormErrors] = useState<{ title?: string }>({})

  // Instant toggling state for publish switches
  const [togglingId, setTogglingId] = useState<number | null>(null)

  // Delete modal state
  const [deleteTarget, setDeleteTarget] = useState<AdminServiceItem | null>(null)
  const [deleting, setDeleting] = useState(false)

  /* ─── Data Fetching ──────────────────────────────────────── */
  const loadServices = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchAdminServices()
      setServices(data)
    } catch (err: any) {
      console.error('Failed to load services:', err)
      setError(err?.message || 'Failed to load services list from server.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadServices()
  }, [loadServices])

  /* ─── Computed Collections & Metrics ─────────────────────── */
  const careSlides = useMemo(
    () => services.filter((s) => s.section_type === 'care_slide'),
    [services]
  )

  const brokerageProtocols = useMemo(
    () => services.filter((s) => s.section_type === 'brokerage_protocol'),
    [services]
  )

  const filteredCareSlides = useMemo(() => {
    if (!searchQuery.trim()) return careSlides
    const q = searchQuery.toLowerCase()
    return careSlides.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        (s.tab_name && s.tab_name.toLowerCase().includes(q)) ||
        (s.subtitle && s.subtitle.toLowerCase().includes(q)) ||
        (s.contact_desk && s.contact_desk.toLowerCase().includes(q))
    )
  }, [careSlides, searchQuery])

  const filteredBrokerageProtocols = useMemo(() => {
    if (!searchQuery.trim()) return brokerageProtocols
    const q = searchQuery.toLowerCase()
    return brokerageProtocols.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        (s.tab_name && s.tab_name.toLowerCase().includes(q)) ||
        (s.subtitle && s.subtitle.toLowerCase().includes(q))
    )
  }, [brokerageProtocols, searchQuery])

  /* ─── Drawer Actions ─────────────────────────────────────── */
  const openCreateDrawer = (sectionType: ServiceSectionType) => {
    const nextOrder =
      sectionType === 'care_slide' ? careSlides.length : brokerageProtocols.length
    const defaultTabName =
      sectionType === 'care_slide'
        ? `0${careSlides.length + 1} / Protocol`
        : `PROTOCOL 0${brokerageProtocols.length + 1} // CODE`

    const newForm: ServicePayload = {
      ...EMPTY_FORM,
      section_type: sectionType,
      sort_order: nextOrder,
      tab_name: defaultTabName,
    }

    setEditingId(null)
    setForm(newForm)
    setFormInitial(newForm)
    setFormErrors({})
    setDrawerMode('write')
    setDrawerOpen(true)
  }

  const openEditDrawer = (item: AdminServiceItem) => {
    const editForm: ServicePayload = {
      section_type: item.section_type,
      sort_order: item.sort_order,
      tab_name: item.tab_name || '',
      title: item.title,
      subtitle: item.subtitle || '',
      intro: item.intro || '',
      bullets: item.bullets || [],
      footnote: item.footnote || '',
      image_url: item.image_url || '',
      contact_desk: item.contact_desk || '',
      contact_phone: item.contact_phone || '',
      contact_email: item.contact_email || '',
      contact_hours: item.contact_hours || '',
      is_published: item.is_published,
    }

    setEditingId(item.id)
    setForm(editForm)
    setFormInitial(editForm)
    setFormErrors({})
    setDrawerMode('write')
    setDrawerOpen(true)
  }

  const isDirty = useMemo(() => {
    return JSON.stringify(form) !== JSON.stringify(formInitial)
  }, [form, formInitial])

  const handleCloseDrawer = () => {
    if (isDirty) {
      const confirmDiscard = window.confirm(
        'You have unsaved changes. Are you sure you wish to close without saving?'
      )
      if (!confirmDiscard) return
    }
    setDrawerOpen(false)
  }

  // Keyboard shortcut: close drawer on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && drawerOpen) {
        handleCloseDrawer()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [drawerOpen, isDirty])

  /* ─── Form Submission & Validation ───────────────────────── */
  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!form.title.trim()) {
      setFormErrors({ title: 'Protocol title is required' })
      setDrawerMode('write')
      return
    }

    setSaving(true)
    setFormErrors({})
    try {
      if (editingId) {
        await updateAdminService(editingId, form)
      } else {
        await createAdminService(form)
      }
      await loadServices()
      setDrawerOpen(false)
    } catch (err: any) {
      console.error('Failed to save service protocol:', err)
      alert(err?.message || 'Failed to save protocol. Please review fields and retry.')
    } finally {
      setSaving(false)
    }
  }

  /* ─── Inline Publish Toggle ──────────────────────────────── */
  const handleTogglePublished = async (item: AdminServiceItem) => {
    setTogglingId(item.id)
    try {
      const updated = await updateAdminService(item.id, {
        ...item,
        is_published: !item.is_published,
      })
      setServices((prev) => prev.map((s) => (s.id === item.id ? updated : s)))
    } catch (err: any) {
      console.error('Failed to toggle publish status:', err)
      alert(err?.message || 'Failed to update publication status.')
    } finally {
      setTogglingId(null)
    }
  }

  /* ─── Delete Actions ─────────────────────────────────────── */
  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteAdminService(deleteTarget.id)
      setServices((prev) => prev.filter((s) => s.id !== deleteTarget.id))
      setDeleteTarget(null)
    } catch (err: any) {
      console.error('Failed to delete service protocol:', err)
      alert(err?.message || 'Failed to delete protocol.')
    } finally {
      setDeleting(false)
    }
  }

  /* ─── Render View ────────────────────────────────────────── */
  return (
    <div className="min-h-screen bg-[#faf8f6] text-stone-900 pb-20 select-none">
      {/* ── 1. Page Header & Live Counters ──────────────────────── */}
      <header className="border-b border-stone-200/80 bg-white px-6 sm:px-10 py-8">
        <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#c4a35a] font-semibold block mb-1">
              Asset Stewardship &amp; Advisory CMS
            </span>
            <h1 className="font-sans text-3xl sm:text-4xl font-light text-stone-900 tracking-tight">
              Services &amp; Stewardship
            </h1>
            <p className="text-xs sm:text-sm text-stone-500 font-light mt-1 max-w-xl">
              Curate the Architectural Home Care bi-annual protocols, 300vh sticky brokerage lifecycle blocks, and hero banner settings.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href="/services"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-stone-200 text-stone-700 hover:text-stone-900 hover:border-stone-400 text-xs font-mono tracking-wider uppercase transition-colors"
            >
              <span>Public Page</span>
              <ExternalLink size={12} />
            </a>

            {activeTab === 'care' && (
              <Button
                onClick={() => openCreateDrawer('care_slide')}
                className="rounded-none bg-[#18392f] text-white hover:bg-[#18392f]/90 text-xs uppercase tracking-widest px-5 h-9 font-medium shadow-none cursor-pointer"
              >
                <Plus size={14} className="mr-1.5" />
                New Care Protocol
              </Button>
            )}

            {activeTab === 'brokerage' && (
              <Button
                onClick={() => openCreateDrawer('brokerage_protocol')}
                className="rounded-none bg-[#18392f] text-white hover:bg-[#18392f]/90 text-xs uppercase tracking-widest px-5 h-9 font-medium shadow-none cursor-pointer"
              >
                <Plus size={14} className="mr-1.5" />
                New Brokerage Protocol
              </Button>
            )}
          </div>
        </div>

        {/* Live Counters */}
        <div className="max-w-[1440px] mx-auto grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-stone-100">
          <div className="bg-[#faf8f6] border border-stone-200/80 p-3.5">
            <span className="text-[11px] uppercase tracking-widest text-stone-400 block font-medium">
              Total Protocols
            </span>
            <span className="font-sans text-2xl font-light text-stone-900 mt-1 block">
              {services.length}
            </span>
          </div>

          <div className="bg-[#faf8f6] border border-stone-200/80 p-3.5">
            <span className="text-[11px] uppercase tracking-widest text-stone-400 block font-medium">
              Care Slides (Live)
            </span>
            <span className="font-sans text-2xl font-light text-[#18392f] mt-1 block">
              {careSlides.filter((s) => s.is_published).length}/{careSlides.length}
            </span>
          </div>

          <div className="bg-[#faf8f6] border border-stone-200/80 p-3.5">
            <span className="text-[11px] uppercase tracking-widest text-stone-400 block font-medium">
              Brokerage Lifecycle
            </span>
            <span className="font-sans text-2xl font-light text-[#c4a35a] mt-1 block">
              {brokerageProtocols.filter((s) => s.is_published).length}/
              {brokerageProtocols.length}
            </span>
          </div>

          <div className="bg-[#faf8f6] border border-stone-200/80 p-3.5">
            <span className="text-[11px] uppercase tracking-widest text-stone-400 block font-medium">
              Draft Items
            </span>
            <span className="font-sans text-2xl font-light text-stone-500 mt-1 block">
              {services.filter((s) => !s.is_published).length}
            </span>
          </div>
        </div>
      </header>

      {/* ── 2. Top-Level Workspace Tabs & Filter Bar ────────────── */}
      <main className="max-w-[1440px] mx-auto px-6 sm:px-10 py-8">
        <Tabs
          value={activeTab}
          onValueChange={(val) => {
            setActiveTab(val as 'care' | 'brokerage' | 'settings')
            setSearchQuery('')
          }}
          className="space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
            <TabsList className="bg-transparent p-0 gap-6 h-auto border-none">
              <TabsTrigger
                value="care"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#18392f] data-[state=active]:text-[#18392f] data-[state=active]:font-medium text-xs uppercase tracking-widest px-1 pb-3 pt-1 text-stone-500 transition-all cursor-pointer flex items-center gap-2"
              >
                <ShieldCheck size={14} />
                <span>Architectural Home Care ({careSlides.length})</span>
              </TabsTrigger>

              <TabsTrigger
                value="brokerage"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#18392f] data-[state=active]:text-[#18392f] data-[state=active]:font-medium text-xs uppercase tracking-widest px-1 pb-3 pt-1 text-stone-500 transition-all cursor-pointer flex items-center gap-2"
              >
                <Building size={14} />
                <span>Brokerage Lifecycle ({brokerageProtocols.length})</span>
              </TabsTrigger>

              <TabsTrigger
                value="settings"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#18392f] data-[state=active]:text-[#18392f] data-[state=active]:font-medium text-xs uppercase tracking-widest px-1 pb-3 pt-1 text-stone-500 transition-all cursor-pointer flex items-center gap-2"
              >
                <Sliders size={14} />
                <span>Hero &amp; Banner Settings</span>
              </TabsTrigger>
            </TabsList>

            {activeTab !== 'settings' && (
              <div className="relative w-full sm:w-72">
                <Search
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
                />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter protocols..."
                  className="pl-9 h-9 text-xs rounded-none border-stone-200 bg-white focus-visible:ring-1 focus-visible:ring-[#18392f]"
                />
              </div>
            )}
          </div>

          {/* ── Error Notification ── */}
          {error && (
            <div className="p-4 border border-red-200 bg-red-50 text-red-800 text-xs flex items-center justify-between">
              <span>{error}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={loadServices}
                className="rounded-none text-xs border-red-300"
              >
                Retry
              </Button>
            </div>
          )}

          {/* ── Tab 1: Architectural Home Care Table ── */}
          <TabsContent value="care" className="m-0 space-y-4">
            <div className="bg-white border border-stone-200/80 overflow-hidden">
              <Table>
                <TableHeader className="bg-[#faf8f6]">
                  <TableRow className="border-b border-stone-200">
                    <TableHead className="w-16 text-center font-mono text-[11px] uppercase tracking-wider text-stone-500">
                      Order
                    </TableHead>
                    <TableHead className="w-20">Photo</TableHead>
                    <TableHead className="w-48 font-mono text-[11px] uppercase tracking-wider text-stone-500">
                      Tab Label
                    </TableHead>
                    <TableHead className="font-mono text-[11px] uppercase tracking-wider text-stone-500">
                      Protocol Title &amp; Subtitle
                    </TableHead>
                    <TableHead className="w-48 font-mono text-[11px] uppercase tracking-wider text-stone-500">
                      Stewardship Desk
                    </TableHead>
                    <TableHead className="w-28 text-center font-mono text-[11px] uppercase tracking-wider text-stone-500">
                      Status
                    </TableHead>
                    <TableHead className="w-28 text-right font-mono text-[11px] uppercase tracking-wider text-stone-500">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {loading ? (
                    Array.from({ length: 3 }).map((_, idx) => (
                      <TableRow key={idx} className="animate-pulse border-b border-stone-100">
                        <TableCell colSpan={7} className="h-16 text-center text-xs text-stone-400">
                          Loading care protocols...
                        </TableCell>
                      </TableRow>
                    ))
                  ) : filteredCareSlides.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="h-40 text-center">
                        <div className="flex flex-col items-center justify-center space-y-2 text-stone-400">
                          <p className="text-xs uppercase tracking-widest">
                            No Architectural Home Care protocols found
                          </p>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openCreateDrawer('care_slide')}
                            className="rounded-none text-xs border-stone-200 mt-2"
                          >
                            + Add First Protocol
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredCareSlides.map((item) => (
                      <TableRow
                        key={item.id}
                        className="border-b border-stone-100 hover:bg-[#faf8f6]/50 transition-colors"
                      >
                        {/* Order */}
                        <TableCell className="text-center font-mono text-xs text-stone-500">
                          #{item.sort_order}
                        </TableCell>

                        {/* Photo */}
                        <TableCell>
                          <div className="w-14 h-10 overflow-hidden bg-stone-100 border border-stone-200">
                            {item.image_url ? (
                              <img
                                src={item.image_url}
                                alt={item.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-[9px] text-stone-300 font-mono">
                                N/A
                              </div>
                            )}
                          </div>
                        </TableCell>

                        {/* Tab Label */}
                        <TableCell className="font-mono text-xs font-medium text-[#c4a35a]">
                          {item.tab_name || '—'}
                        </TableCell>

                        {/* Title & Subtitle */}
                        <TableCell>
                          <div className="space-y-0.5">
                            <span className="font-sans text-sm font-medium text-stone-900 block">
                              {item.title}
                            </span>
                            {item.subtitle && (
                              <span className="text-xs text-stone-500 font-light block">
                                {item.subtitle}
                              </span>
                            )}
                          </div>
                        </TableCell>

                        {/* Stewardship Desk */}
                        <TableCell className="text-xs text-stone-600 font-light">
                          {item.contact_desk || '—'}
                        </TableCell>

                        {/* Published Switch */}
                        <TableCell className="text-center">
                          <div className="inline-flex items-center gap-2">
                            <Switch
                              checked={item.is_published}
                              disabled={togglingId === item.id}
                              onCheckedChange={() => handleTogglePublished(item)}
                              className="data-[state=checked]:bg-[#18392f]"
                            />
                            <Badge
                              variant={item.is_published ? 'emerald' : 'secondary'}
                              className="text-[10px] uppercase font-mono tracking-wider py-0"
                            >
                              {item.is_published ? 'Live' : 'Draft'}
                            </Badge>
                          </div>
                        </TableCell>

                        {/* Actions */}
                        <TableCell className="text-right">
                          <div className="inline-flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openEditDrawer(item)}
                              className="rounded-none text-xs text-stone-600 hover:text-stone-900 h-8 px-2"
                              title="Edit Protocol"
                            >
                              <PenSquare size={13} />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setDeleteTarget(item)}
                              className="rounded-none text-xs text-stone-400 hover:text-red-600 h-8 px-2"
                              title="Delete Protocol"
                            >
                              <Trash2 size={13} />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          {/* ── Tab 2: Brokerage Lifecycle Table ── */}
          <TabsContent value="brokerage" className="m-0 space-y-4">
            <div className="bg-white border border-stone-200/80 overflow-hidden">
              <Table>
                <TableHeader className="bg-[#faf8f6]">
                  <TableRow className="border-b border-stone-200">
                    <TableHead className="w-16 text-center font-mono text-[11px] uppercase tracking-wider text-stone-500">
                      Order
                    </TableHead>
                    <TableHead className="w-56 font-mono text-[11px] uppercase tracking-wider text-stone-500">
                      Protocol Eyebrow
                    </TableHead>
                    <TableHead className="font-mono text-[11px] uppercase tracking-wider text-stone-500">
                      Title &amp; Subtitle
                    </TableHead>
                    <TableHead className="w-28 text-center font-mono text-[11px] uppercase tracking-wider text-stone-500">
                      Status
                    </TableHead>
                    <TableHead className="w-28 text-right font-mono text-[11px] uppercase tracking-wider text-stone-500">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {loading ? (
                    Array.from({ length: 4 }).map((_, idx) => (
                      <TableRow key={idx} className="animate-pulse border-b border-stone-100">
                        <TableCell colSpan={5} className="h-16 text-center text-xs text-stone-400">
                          Loading brokerage protocols...
                        </TableCell>
                      </TableRow>
                    ))
                  ) : filteredBrokerageProtocols.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="h-40 text-center">
                        <div className="flex flex-col items-center justify-center space-y-2 text-stone-400">
                          <p className="text-xs uppercase tracking-widest">
                            No Brokerage Lifecycle protocols found
                          </p>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openCreateDrawer('brokerage_protocol')}
                            className="rounded-none text-xs border-stone-200 mt-2"
                          >
                            + Add First Protocol
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredBrokerageProtocols.map((item) => (
                      <TableRow
                        key={item.id}
                        className="border-b border-stone-100 hover:bg-[#faf8f6]/50 transition-colors"
                      >
                        {/* Order */}
                        <TableCell className="text-center font-mono text-xs text-stone-500">
                          #{item.sort_order}
                        </TableCell>

                        {/* Protocol Eyebrow */}
                        <TableCell className="font-mono text-xs font-semibold text-[#c4a35a]">
                          {item.tab_name || 'PROTOCOL'}
                        </TableCell>

                        {/* Title & Subtitle */}
                        <TableCell>
                          <div className="space-y-0.5">
                            <span className="font-sans text-sm font-medium text-stone-900 block">
                              {item.title}
                            </span>
                            {item.subtitle && (
                              <span className="text-xs text-stone-500 font-light block">
                                {item.subtitle}
                              </span>
                            )}
                          </div>
                        </TableCell>

                        {/* Published Switch */}
                        <TableCell className="text-center">
                          <div className="inline-flex items-center gap-2">
                            <Switch
                              checked={item.is_published}
                              disabled={togglingId === item.id}
                              onCheckedChange={() => handleTogglePublished(item)}
                              className="data-[state=checked]:bg-[#18392f]"
                            />
                            <Badge
                              variant={item.is_published ? 'emerald' : 'secondary'}
                              className="text-[10px] uppercase font-mono tracking-wider py-0"
                            >
                              {item.is_published ? 'Live' : 'Draft'}
                            </Badge>
                          </div>
                        </TableCell>

                        {/* Actions */}
                        <TableCell className="text-right">
                          <div className="inline-flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openEditDrawer(item)}
                              className="rounded-none text-xs text-stone-600 hover:text-stone-900 h-8 px-2"
                              title="Edit Protocol"
                            >
                              <PenSquare size={13} />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setDeleteTarget(item)}
                              className="rounded-none text-xs text-stone-400 hover:text-red-600 h-8 px-2"
                              title="Delete Protocol"
                            >
                              <Trash2 size={13} />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          {/* ── Tab 3: Hero & Banner Settings ── */}
          <TabsContent value="settings" className="m-0">
            <PageBannerSettingsForm />
          </TabsContent>
        </Tabs>
      </main>

      {/* ── 3. Slide-Over Editor Drawer ─────────────────────────── */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={handleCloseDrawer}
          />

          {/* Slide-over panel */}
          <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-3xl bg-[#faf8f6] shadow-2xl flex flex-col border-l border-stone-200">
              {/* Drawer Top Header with Write / Preview Mode Switcher */}
              <div className="p-6 bg-white border-b border-stone-200/80 flex items-center justify-between gap-4">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-widest text-[#c4a35a] font-semibold block mb-0.5">
                    {form.section_type === 'care_slide'
                      ? 'Architectural Home Care'
                      : 'Brokerage Lifecycle'}
                  </span>
                  <h2 className="font-sans text-xl font-light text-stone-900 tracking-tight">
                    {editingId ? 'Edit Protocol' : 'Create New Protocol'}
                  </h2>
                </div>

                <div className="flex items-center gap-3">
                  {/* Mode switcher tabs */}
                  <div className="flex items-center border border-stone-200 bg-[#faf8f6] p-0.5">
                    <button
                      type="button"
                      onClick={() => setDrawerMode('write')}
                      className={`px-3 py-1 text-xs font-mono tracking-wider uppercase transition-colors cursor-pointer ${
                        drawerMode === 'write'
                          ? 'bg-white text-stone-900 font-semibold shadow-xs'
                          : 'text-stone-500 hover:text-stone-900'
                      }`}
                    >
                      Write
                    </button>
                    <button
                      type="button"
                      onClick={() => setDrawerMode('preview')}
                      className={`px-3 py-1 text-xs font-mono tracking-wider uppercase transition-colors cursor-pointer flex items-center gap-1.5 ${
                        drawerMode === 'preview'
                          ? 'bg-white text-stone-900 font-semibold shadow-xs'
                          : 'text-stone-500 hover:text-stone-900'
                      }`}
                    >
                      <Eye size={12} />
                      Preview
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleCloseDrawer}
                    className="p-1.5 text-stone-400 hover:text-stone-700 transition-colors cursor-pointer"
                    aria-label="Close drawer"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              {/* Drawer Body Content */}
              <div className="flex-1 overflow-y-auto p-6 md:p-8">
                {drawerMode === 'preview' ? (
                  <div className="space-y-6">
                    <div className="p-3 bg-amber-50/70 border border-amber-200/80 text-amber-800 text-xs">
                      Live interactive preview of how this protocol appears on the public Services page.
                    </div>
                    <ServiceLivePreview item={form} />
                  </div>
                ) : (
                  <form onSubmit={handleSave} className="space-y-6">
                    {/* General Identification */}
                    <div className="bg-white border border-stone-200/80 p-5 space-y-4">
                      <h4 className="text-xs uppercase tracking-widest text-stone-700 font-medium border-b border-stone-100 pb-2">
                        1. Identification &amp; Positioning
                      </h4>

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                        <div className="sm:col-span-8 space-y-1.5">
                          <Label className="text-xs text-stone-600 font-medium">
                            Tab Eyebrow / Code Label
                          </Label>
                          <Input
                            value={form.tab_name || ''}
                            onChange={(e) => setForm({ ...form, tab_name: e.target.value })}
                            placeholder={
                              form.section_type === 'care_slide'
                                ? 'e.g. 01 / Home Check-Up'
                                : 'e.g. PROTOCOL 01 // SUBSIDIARY'
                            }
                            className="rounded-none border-stone-200 text-xs font-mono focus-visible:ring-1 focus-visible:ring-[#18392f]"
                          />
                        </div>

                        <div className="sm:col-span-4 space-y-1.5">
                          <Label className="text-xs text-stone-600 font-medium">
                            Display Sort Order
                          </Label>
                          <Input
                            type="number"
                            min={0}
                            max={999}
                            value={form.sort_order ?? 0}
                            onChange={(e) =>
                              setForm({ ...form, sort_order: Number(e.target.value) })
                            }
                            className="rounded-none border-stone-200 text-xs font-mono focus-visible:ring-1 focus-visible:ring-[#18392f]"
                          />
                        </div>

                        <div className="sm:col-span-12 space-y-1.5">
                          <Label className="text-xs text-stone-600 font-medium">
                            Protocol Title <span className="text-red-500">*</span>
                          </Label>
                          <Input
                            value={form.title}
                            onChange={(e) => {
                              setForm({ ...form, title: e.target.value })
                              if (formErrors.title) setFormErrors({})
                            }}
                            placeholder={
                              form.section_type === 'care_slide'
                                ? 'e.g. Precision Home Inspection'
                                : 'e.g. Asset Management'
                            }
                            className={`rounded-none text-xs focus-visible:ring-1 ${
                              formErrors.title
                                ? 'border-red-400 focus-visible:ring-red-500'
                                : 'border-stone-200 focus-visible:ring-[#18392f]'
                            }`}
                          />
                          {formErrors.title && (
                            <p className="text-[11px] text-red-600">{formErrors.title}</p>
                          )}
                        </div>

                        <div className="sm:col-span-12 space-y-1.5">
                          <Label className="text-xs text-stone-600 font-medium">
                            Subtitle / Focus Area
                          </Label>
                          <Input
                            value={form.subtitle || ''}
                            onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                            placeholder={
                              form.section_type === 'care_slide'
                                ? 'e.g. Structural Assurance & Performance'
                                : 'e.g. Protecting Interests, Sustaining Yield'
                            }
                            className="rounded-none border-stone-200 text-xs focus-visible:ring-1 focus-visible:ring-[#18392f]"
                          />
                        </div>

                        <div className="sm:col-span-12 space-y-1.5">
                          <Label className="text-xs text-stone-600 font-medium">
                            Introductory Narrative
                          </Label>
                          <Textarea
                            value={form.intro || ''}
                            onChange={(e) => setForm({ ...form, intro: e.target.value })}
                            rows={3}
                            placeholder="Detail the scope and purpose of this protocol..."
                            className="rounded-none border-stone-200 text-xs focus-visible:ring-1 focus-visible:ring-[#18392f] resize-none leading-relaxed"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Repeatable Bullets Editor */}
                    <div className="bg-white border border-stone-200/80 p-5">
                      <BulletsListEditor
                        bullets={form.bullets || []}
                        onChange={(next) => setForm({ ...form, bullets: next })}
                        max={15}
                      />
                    </div>

                    {/* Care Slide Specific Fields */}
                    {form.section_type === 'care_slide' && (
                      <>
                        {/* Image URL & Preview */}
                        <div className="bg-white border border-stone-200/80 p-5 space-y-4">
                          <h4 className="text-xs uppercase tracking-widest text-stone-700 font-medium border-b border-stone-100 pb-2">
                            2. Photographic Exhibition Frame
                          </h4>

                          <ImageUrlField
                            label="Direct Image HTTPS URL"
                            value={form.image_url || ''}
                            onChange={(url) => setForm({ ...form, image_url: url })}
                            placeholder="https://images.unsplash.com/photo-..."
                            aspectRatio="16/10"
                            helpText="High-resolution architectural photography (aspect ratio ~16/10)."
                          />
                        </div>

                        {/* Dedicated Stewardship Desk Contact */}
                        <div className="bg-white border border-stone-200/80 p-5 space-y-4">
                          <h4 className="text-xs uppercase tracking-widest text-stone-700 font-medium border-b border-stone-100 pb-2">
                            3. Dedicated Stewardship Desk Contact
                          </h4>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                              <Label className="text-xs text-stone-600 font-medium">
                                Desk Name
                              </Label>
                              <Input
                                value={form.contact_desk || ''}
                                onChange={(e) =>
                                  setForm({ ...form, contact_desk: e.target.value })
                                }
                                placeholder="e.g. Engineering & Technical Audit Desk"
                                className="rounded-none border-stone-200 text-xs focus-visible:ring-1 focus-visible:ring-[#18392f]"
                              />
                            </div>

                            <div className="space-y-1.5">
                              <Label className="text-xs text-stone-600 font-medium">
                                Operating Hours
                              </Label>
                              <Input
                                value={form.contact_hours || ''}
                                onChange={(e) =>
                                  setForm({ ...form, contact_hours: e.target.value })
                                }
                                placeholder="e.g. Mon – Sat · 08:30 – 18:00"
                                className="rounded-none border-stone-200 text-xs focus-visible:ring-1 focus-visible:ring-[#18392f]"
                              />
                            </div>

                            <div className="space-y-1.5">
                              <Label className="text-xs text-stone-600 font-medium">
                                Direct Phone Number
                              </Label>
                              <Input
                                value={form.contact_phone || ''}
                                onChange={(e) =>
                                  setForm({ ...form, contact_phone: e.target.value })
                                }
                                placeholder="e.g. +855 (0) 23 901 888"
                                className="rounded-none border-stone-200 text-xs font-mono focus-visible:ring-1 focus-visible:ring-[#18392f]"
                              />
                            </div>

                            <div className="space-y-1.5">
                              <Label className="text-xs text-stone-600 font-medium">
                                Direct Email Address
                              </Label>
                              <Input
                                type="email"
                                value={form.contact_email || ''}
                                onChange={(e) =>
                                  setForm({ ...form, contact_email: e.target.value })
                                }
                                placeholder="e.g. engineering@greyon.com"
                                className="rounded-none border-stone-200 text-xs font-mono focus-visible:ring-1 focus-visible:ring-[#18392f]"
                              />
                            </div>

                            <div className="sm:col-span-2 space-y-1.5 pt-2">
                              <Label className="text-xs text-stone-600 font-medium">
                                Footnote Legal Disclaimer
                              </Label>
                              <Input
                                value={form.footnote || ''}
                                onChange={(e) =>
                                  setForm({ ...form, footnote: e.target.value })
                                }
                                placeholder="e.g. *Terms, inspection schedules, and warranty scope apply per residential agreement."
                                className="rounded-none border-stone-200 text-xs focus-visible:ring-1 focus-visible:ring-[#18392f]"
                              />
                            </div>
                          </div>
                        </div>
                      </>
                    )}

                    {/* Publication Status */}
                    <div className="bg-white border border-stone-200/80 p-5 flex items-center justify-between">
                      <div>
                        <span className="text-xs uppercase tracking-widest text-stone-700 font-medium block">
                          Publication Status
                        </span>
                        <p className="text-[11px] text-stone-400 font-light mt-0.5">
                          When published, this protocol is actively displayed on the public Services page.
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <Badge
                          variant={form.is_published ? 'emerald' : 'secondary'}
                          className="text-[10px] uppercase font-mono tracking-wider py-0"
                        >
                          {form.is_published ? 'Published' : 'Draft'}
                        </Badge>
                        <Switch
                          checked={Boolean(form.is_published)}
                          onCheckedChange={(checked) =>
                            setForm({ ...form, is_published: checked })
                          }
                          className="data-[state=checked]:bg-[#18392f]"
                        />
                      </div>
                    </div>
                  </form>
                )}
              </div>

              {/* Drawer Bottom Action Bar */}
              <div className="p-5 bg-white border-t border-stone-200/80 flex items-center justify-between gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCloseDrawer}
                  disabled={saving}
                  className="rounded-none border-stone-200 text-xs tracking-wider uppercase h-10 px-5"
                >
                  Cancel
                </Button>

                <div className="flex items-center gap-3">
                  {drawerMode === 'write' ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setDrawerMode('preview')}
                      className="rounded-none border-stone-200 text-xs tracking-wider uppercase h-10 px-4"
                    >
                      <Eye size={13} className="mr-1.5" />
                      Live Preview
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setDrawerMode('write')}
                      className="rounded-none border-stone-200 text-xs tracking-wider uppercase h-10 px-4"
                    >
                      Back to Write
                    </Button>
                  )}

                  <Button
                    type="button"
                    onClick={() => handleSave()}
                    disabled={saving}
                    className="rounded-none bg-[#18392f] text-white hover:bg-[#18392f]/90 text-xs uppercase tracking-widest px-8 h-10 shadow-none font-medium cursor-pointer"
                  >
                    {saving ? (
                      <span className="flex items-center gap-2">
                        <Sparkles size={14} className="animate-spin" />
                        Saving...
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <CheckCircle2 size={14} />
                        {editingId ? 'Update Protocol' : 'Create Protocol'}
                      </span>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── 4. Delete Confirmation Dialog ───────────────────────── */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-stone-200 max-w-md w-full p-6 space-y-4 rounded-none shadow-xl">
            <div className="border-b border-stone-100 pb-3">
              <span className="font-mono text-xs uppercase tracking-widest text-red-600 font-semibold block mb-1">
                Permanent Removal
              </span>
              <h3 className="font-sans text-lg font-light text-stone-900 tracking-tight">
                Delete Service Protocol?
              </h3>
            </div>

            <p className="text-xs text-stone-600 font-light leading-relaxed">
              Are you sure you wish to delete{' '}
              <strong className="font-semibold text-stone-900">
                "{deleteTarget.title}"
              </strong>{' '}
              ({deleteTarget.tab_name || 'No Code'})? This action is permanent and cannot be reversed.
            </p>

            <div className="pt-3 flex items-center justify-end gap-3 border-t border-stone-100">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="rounded-none text-xs border-stone-200"
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleDeleteConfirm}
                disabled={deleting}
                className="rounded-none text-xs text-white bg-red-600 hover:bg-red-700"
              >
                {deleting ? 'Deleting...' : 'Delete Permanently'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
