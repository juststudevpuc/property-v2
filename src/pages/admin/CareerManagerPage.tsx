import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { AlertDialog } from '@base-ui/react/alert-dialog'
import {
  Briefcase,
  Users,
  Plus,
  RefreshCw,
  Search,
  Pencil,
  Trash2,
  Eye,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Download,
  ExternalLink,
  Calendar,
  MapPin,
  Mail,
  Phone,
  FileText,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import {
  ApiError,
  fetchAdminJobs,
  createAdminJob,
  updateAdminJob,
  deleteAdminJob,
  fetchAdminApplications,
  updateAdminApplication,
  deleteAdminApplication,
  downloadAdminApplicationResume,
  type JobOpening,
  type JobOpeningPayload,
  type AdminJobApplication,
  type ApplicationStatus,
} from '@/lib/api'

type ActiveTab = 'jobs' | 'applications'

const DEPARTMENTS = [
  'Architecture & Design',
  'Private Advisory',
  'Asset Stewardship',
  'Client Relations',
  'Operations & Finance',
]

const EMPLOYMENT_TYPES = ['Full-Time', 'Part-Time', 'Contract', 'Internship']

const APPLICATION_STATUSES: { value: ApplicationStatus; label: string; style: string }[] = [
  { value: 'pending', label: 'Pending', style: 'bg-amber-50 text-amber-800 border-amber-200' },
  { value: 'reviewing', label: 'Reviewing', style: 'bg-sky-50 text-sky-800 border-sky-200' },
  {
    value: 'shortlisted',
    label: 'Shortlisted',
    style: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  },
  {
    value: 'accepted',
    label: 'Accepted',
    style: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  { value: 'rejected', label: 'Rejected', style: 'bg-red-50 text-red-700 border-red-200' },
]

interface JobFormState {
  title: string
  slug: string
  department: string
  location: string
  type: string
  experience_level: string
  salary_range: string
  summary: string
  responsibilitiesText: string
  requirementsText: string
  benefitsText: string
  application_deadline: string
  apply_link: string
  display_order: string
  is_published: boolean
}

const EMPTY_JOB_FORM: JobFormState = {
  title: '',
  slug: '',
  department: 'Architecture & Design',
  location: 'Phnom Penh, Cambodia',
  type: 'Full-Time',
  experience_level: '',
  salary_range: '',
  summary: '',
  responsibilitiesText: '',
  requirementsText: '',
  benefitsText: '',
  application_deadline: '',
  apply_link: '',
  display_order: '0',
  is_published: true,
}

function linesToArray(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-•*]\s*/, '').trim())
    .filter(Boolean)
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

function statusMeta(status: ApplicationStatus) {
  return (
    APPLICATION_STATUSES.find((item) => item.value === status) ?? APPLICATION_STATUSES[0]
  )
}

export default function CareerManagerPage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('jobs')

  // Data state
  const [jobs, setJobs] = useState<JobOpening[]>([])
  const [applications, setApplications] = useState<AdminJobApplication[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  )

  // Filters
  const [jobSearch, setJobSearch] = useState('')
  const [jobDeptFilter, setJobDeptFilter] = useState('all')
  const [appStatusFilter, setAppStatusFilter] = useState<string>('all')
  const [appJobFilter, setAppJobFilter] = useState<string>('all')

  // Job Modal / Drawer state
  const [editorOpen, setEditorOpen] = useState(false)
  const [editingJob, setEditingJob] = useState<JobOpening | null>(null)
  const [viewingJob, setViewingJob] = useState<JobOpening | null>(null)
  const [jobForm, setJobForm] = useState<JobFormState>(EMPTY_JOB_FORM)
  const [savingJob, setSavingJob] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [togglingJobId, setTogglingJobId] = useState<number | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<JobOpening | null>(null)
  const [deletingJob, setDeletingJob] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  // Application Detail Modal state
  const [selectedApp, setSelectedApp] = useState<AdminJobApplication | null>(null)
  const [appStatusDraft, setAppStatusDraft] = useState<ApplicationStatus>('pending')
  const [appNotesDraft, setAppNotesDraft] = useState('')
  const [savingApp, setSavingApp] = useState(false)
  const [downloadingResumeId, setDownloadingResumeId] = useState<number | null>(null)

  const loadAll = useCallback(async () => {
    setLoading(true)
    setNotice(null)
    try {
      const [jobsData, appsData] = await Promise.all([
        fetchAdminJobs(),
        fetchAdminApplications(),
      ])
      setJobs(jobsData)
      setApplications(appsData)
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to load career CMS data.',
      })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  /* ─── Derived Metrics & Filtered Lists ─────────────────── */

  const stats = useMemo(() => {
    const publishedJobs = jobs.filter((j) => j.is_published).length
    const pendingApps = applications.filter((a) => a.status === 'pending').length
    return {
      totalJobs: jobs.length,
      publishedJobs,
      totalApps: applications.length,
      pendingApps,
    }
  }, [jobs, applications])

  const filteredJobs = useMemo(() => {
    const q = jobSearch.trim().toLowerCase()
    return jobs.filter((job) => {
      if (jobDeptFilter !== 'all' && job.department !== jobDeptFilter) return false
      if (!q) return true
      return (
        job.title.toLowerCase().includes(q) ||
        job.department.toLowerCase().includes(q) ||
        job.location.toLowerCase().includes(q)
      )
    })
  }, [jobs, jobSearch, jobDeptFilter])

  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      if (appStatusFilter !== 'all' && app.status !== appStatusFilter) return false
      if (appJobFilter !== 'all' && String(app.job_opening_id) !== appJobFilter) return false
      return true
    })
  }, [applications, appStatusFilter, appJobFilter])

  /* ─── Job Opening Handlers ─────────────────────────────── */

  const openCreateJob = () => {
    setEditingJob(null)
    setJobForm(EMPTY_JOB_FORM)
    setFormError(null)
    setEditorOpen(true)
  }

  const openEditJob = (job: JobOpening) => {
    setViewingJob(null)
    setEditingJob(job)
    setJobForm({
      title: job.title,
      slug: job.slug ?? '',
      department: job.department || 'Architecture & Design',
      location: job.location || 'Phnom Penh, Cambodia',
      type: job.type || 'Full-Time',
      experience_level: job.experience_level ?? '',
      salary_range: job.salary_range ?? '',
      summary: job.summary ?? '',
      responsibilitiesText: job.responsibilities.join('\n'),
      requirementsText: job.requirements.join('\n'),
      benefitsText: job.benefits.join('\n'),
      application_deadline: job.application_deadline ?? '',
      apply_link: job.apply_link ?? '',
      display_order: String(job.display_order ?? 0),
      is_published: job.is_published,
    })
    setFormError(null)
    setEditorOpen(true)
  }

  const handleSaveJob = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingJob(true)
    setFormError(null)

    const payload: JobOpeningPayload = {
      title: jobForm.title.trim(),
      slug: jobForm.slug.trim() || null,
      department: jobForm.department.trim(),
      location: jobForm.location.trim(),
      type: jobForm.type.trim(),
      experience_level: jobForm.experience_level.trim() || null,
      salary_range: jobForm.salary_range.trim() || null,
      summary: jobForm.summary.trim() || null,
      responsibilities: linesToArray(jobForm.responsibilitiesText),
      requirements: linesToArray(jobForm.requirementsText),
      benefits: linesToArray(jobForm.benefitsText),
      application_deadline: jobForm.application_deadline.trim() || null,
      apply_link: jobForm.apply_link.trim() || null,
      display_order: Math.max(0, Number(jobForm.display_order) || 0),
      is_published: jobForm.is_published,
    }

    try {
      if (editingJob) {
        const updated = await updateAdminJob(editingJob.id, payload)
        setJobs((prev) => prev.map((j) => (j.id === updated.id ? updated : j)))
        setNotice({ type: 'success', message: `Updated "${updated.title}".` })
      } else {
        const created = await createAdminJob(payload)
        setJobs((prev) => [created, ...prev])
        setNotice({ type: 'success', message: `Created "${created.title}".` })
      }
      setEditorOpen(false)
    } catch (err) {
      if (err instanceof ApiError && err.errors) {
        const firstMsg = Object.values(err.errors)[0]?.[0]
        setFormError(firstMsg || err.message)
      } else {
        setFormError(err instanceof Error ? err.message : 'Failed to save job opening.')
      }
    } finally {
      setSavingJob(false)
    }
  }

  const handleToggleJobPublish = async (job: JobOpening, checked: boolean) => {
    setTogglingJobId(job.id)
    setJobs((prev) => prev.map((j) => (j.id === job.id ? { ...j, is_published: checked } : j)))
    try {
      const updated = await updateAdminJob(job.id, { is_published: checked })
      setJobs((prev) => prev.map((j) => (j.id === updated.id ? updated : j)))
      setNotice({
        type: 'success',
        message: `"${job.title}" is now ${checked ? 'Published' : 'Unpublished'}.`,
      })
    } catch (err) {
      setJobs((prev) =>
        prev.map((j) => (j.id === job.id ? { ...j, is_published: !checked } : j))
      )
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to update publish status.',
      })
    } finally {
      setTogglingJobId(null)
    }
  }

  const handleDeleteJob = async () => {
    if (!deleteTarget || deletingJob) return

    const job = deleteTarget
    setDeletingJob(true)
    setDeleteError(null)
    try {
      await deleteAdminJob(job.id)
      setJobs((prev) => prev.filter((j) => j.id !== job.id))
      setApplications((prev) => prev.filter((a) => a.job_opening_id !== job.id))
      setViewingJob((prev) => (prev?.id === job.id ? null : prev))
      setDeleteTarget(null)
      setNotice({ type: 'success', message: `Deleted "${job.title}".` })
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Failed to delete job opening.')
    } finally {
      setDeletingJob(false)
    }
  }

  /* ─── Application Handlers ─────────────────────────────── */

  const openApplicationDetail = (app: AdminJobApplication) => {
    setSelectedApp(app)
    setAppStatusDraft(app.status)
    setAppNotesDraft(app.admin_notes ?? '')
  }

  const handleQuickStatusChange = async (
    app: AdminJobApplication,
    nextStatus: ApplicationStatus
  ) => {
    const prevStatus = app.status
    setApplications((prev) =>
      prev.map((a) => (a.id === app.id ? { ...a, status: nextStatus } : a))
    )
    try {
      const updated = await updateAdminApplication(app.id, { status: nextStatus })
      setApplications((prev) => prev.map((a) => (a.id === updated.id ? updated : a)))
      if (selectedApp?.id === updated.id) {
        setSelectedApp(updated)
        setAppStatusDraft(updated.status)
      }
      setNotice({
        type: 'success',
        message: `Updated ${app.full_name}'s status to ${statusMeta(nextStatus).label}.`,
      })
    } catch (err) {
      setApplications((prev) =>
        prev.map((a) => (a.id === app.id ? { ...a, status: prevStatus } : a))
      )
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to update application status.',
      })
    }
  }

  const handleSaveApplicationReview = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedApp) return
    setSavingApp(true)
    try {
      const updated = await updateAdminApplication(selectedApp.id, {
        status: appStatusDraft,
        admin_notes: appNotesDraft.trim() || null,
      })
      setApplications((prev) => prev.map((a) => (a.id === updated.id ? updated : a)))
      setSelectedApp(updated)
      setNotice({
        type: 'success',
        message: `Saved review notes and status for ${updated.full_name}.`,
      })
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to update application.',
      })
    } finally {
      setSavingApp(false)
    }
  }

  const handleDownloadResume = async (app: AdminJobApplication) => {
    setDownloadingResumeId(app.id)
    try {
      await downloadAdminApplicationResume(
        app.id,
        app.resume_filename || `${app.full_name.replace(/\s+/g, '-').toLowerCase()}-resume.pdf`
      )
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to download resume file.',
      })
    } finally {
      setDownloadingResumeId(null)
    }
  }

  const handleDeleteApplication = async (app: AdminJobApplication) => {
    const confirmed = window.confirm(
      `Permanently delete the application submitted by ${app.full_name}?`
    )
    if (!confirmed) return

    try {
      await deleteAdminApplication(app.id)
      setApplications((prev) => prev.filter((a) => a.id !== app.id))
      setJobs((prev) =>
        prev.map((j) =>
          j.id === app.job_opening_id && typeof j.applications_count === 'number'
            ? { ...j, applications_count: Math.max(0, j.applications_count - 1) }
            : j
        )
      )
      if (selectedApp?.id === app.id) setSelectedApp(null)
      setNotice({ type: 'success', message: `Deleted application from ${app.full_name}.` })
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to delete application.',
      })
    }
  }

  return (
    <div className="min-h-screen bg-[#faf8f6] text-stone-900 pb-20">
      {/* ── Header ─────────────────────────────────────────────── */}
      <header className="border-b border-stone-200/80 bg-white px-6 sm:px-10 py-8">
        <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#c4a35a] font-semibold flex items-center gap-2 mb-1">
              <Briefcase size={13} />
              Talent &amp; Recruitment CMS
            </span>
            <h1 className="font-sans text-3xl sm:text-4xl font-light text-stone-900 tracking-tight">
              Career Management
            </h1>
            <p className="text-xs sm:text-sm text-stone-500 font-light mt-1 max-w-xl">
              Publish open roles for the public Careers page and review incoming candidate
              applications.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={loadAll}
              disabled={loading}
              className="rounded-none text-xs border-stone-200 cursor-pointer"
            >
              <RefreshCw size={13} className={`mr-1.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={openCreateJob}
              className="rounded-none bg-[#18392f] text-white hover:bg-[#18392f]/90 text-xs uppercase tracking-widest px-5 cursor-pointer"
            >
              <Plus size={14} className="mr-1.5" />
              New Job Opening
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
              Total Openings
            </span>
            <p className="text-2xl font-light text-stone-900 mt-1">{stats.totalJobs}</p>
          </div>
          <div className="bg-white border border-stone-200/80 p-5">
            <span className="font-mono text-[10px] uppercase tracking-widest text-stone-400">
              Published Live
            </span>
            <p className="text-2xl font-light text-[#18392f] mt-1">{stats.publishedJobs}</p>
          </div>
          <div className="bg-white border border-stone-200/80 p-5">
            <span className="font-mono text-[10px] uppercase tracking-widest text-stone-400">
              Total Applications
            </span>
            <p className="text-2xl font-light text-stone-900 mt-1">{stats.totalApps}</p>
          </div>
          <div className="bg-white border border-stone-200/80 p-5">
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#c4a35a]">
              Pending Review
            </span>
            <p className="text-2xl font-light text-stone-900 mt-1">{stats.pendingApps}</p>
          </div>
        </div>

        {/* ── Tabs Bar ─────────────────────────────────────────── */}
        <div className="border-b border-stone-200 flex items-center gap-6">
          <button
            type="button"
            onClick={() => setActiveTab('jobs')}
            className={`pb-3 text-xs uppercase tracking-widest font-mono flex items-center gap-2 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'jobs'
                ? 'border-[#18392f] text-stone-900 font-semibold'
                : 'border-transparent text-stone-400 hover:text-stone-700'
            }`}
          >
            <Briefcase size={14} />
            <span>Job Openings ({jobs.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('applications')}
            className={`pb-3 text-xs uppercase tracking-widest font-mono flex items-center gap-2 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'applications'
                ? 'border-[#18392f] text-stone-900 font-semibold'
                : 'border-transparent text-stone-400 hover:text-stone-700'
            }`}
          >
            <Users size={14} />
            <span>Applications ({applications.length})</span>
          </button>
        </div>

        {/* ── TAB 1: JOB OPENINGS ──────────────────────────────── */}
        {activeTab === 'jobs' && (
          <section className="bg-white border border-stone-200/80">
            <div className="p-5 border-b border-stone-100 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
              <div className="relative flex-1 max-w-sm">
                <Search
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
                />
                <Input
                  value={jobSearch}
                  onChange={(e) => setJobSearch(e.target.value)}
                  placeholder="Search role title, location, or department..."
                  className="pl-9 rounded-none border-stone-200 text-xs"
                />
              </div>

              <select
                value={jobDeptFilter}
                onChange={(e) => setJobDeptFilter(e.target.value)}
                className="h-9 px-3 bg-white border border-stone-200 text-xs text-stone-700 rounded-none focus:outline-none focus:border-[#18392f]"
              >
                <option value="all">All Departments</option>
                {Array.from(new Set([...DEPARTMENTS, ...jobs.map((j) => j.department)])).map(
                  (dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  )
                )}
              </select>
            </div>

            {loading ? (
              <div className="p-12 text-center text-xs text-stone-400 flex items-center justify-center gap-2">
                <Loader2 size={15} className="animate-spin" />
                Loading job openings...
              </div>
            ) : filteredJobs.length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <p className="text-sm text-stone-500 font-light">
                  No job openings match your current filter.
                </p>
                <Button
                  type="button"
                  size="sm"
                  onClick={openCreateJob}
                  className="rounded-none bg-[#18392f] text-white text-xs cursor-pointer"
                >
                  <Plus size={13} className="mr-1.5" />
                  Create First Job Opening
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-stone-200/80 bg-[#faf8f6] text-[10px] font-mono uppercase tracking-widest text-stone-500">
                      <th className="py-3.5 px-5">Position</th>
                      <th className="py-3.5 px-4">Department</th>
                      <th className="py-3.5 px-4">Location &amp; Type</th>
                      <th className="py-3.5 px-4">Deadline</th>
                      <th className="py-3.5 px-4 text-center">Applicants</th>
                      <th className="py-3.5 px-4">Published</th>
                      <th className="py-3.5 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 text-xs">
                    {filteredJobs.map((job) => (
                      <tr key={job.id} className="hover:bg-[#faf8f6]/60 transition-colors">
                        <td className="py-4 px-5">
                          <div className="font-medium text-stone-900">{job.title}</div>
                          <div className="text-[11px] font-mono text-stone-400 mt-0.5">
                            /{job.slug || job.id}
                          </div>
                        </td>
                        <td className="py-4 px-4 text-stone-600">{job.department}</td>
                        <td className="py-4 px-4 text-stone-600">
                          <div>{job.location}</div>
                          <div className="text-[11px] text-stone-400">{job.type}</div>
                        </td>
                        <td className="py-4 px-4 font-mono text-[11px] text-stone-500">
                          {formatDate(job.application_deadline)}
                        </td>
                        <td className="py-4 px-4 text-center">
                          <button
                            type="button"
                            onClick={() => {
                              setAppJobFilter(String(job.id))
                              setActiveTab('applications')
                            }}
                            className="inline-flex items-center px-2.5 py-0.5 border border-stone-200 text-[11px] font-mono text-stone-700 hover:border-[#c4a35a] cursor-pointer"
                          >
                            {job.applications_count ?? 0}
                          </button>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={job.is_published}
                              disabled={togglingJobId === job.id}
                              onCheckedChange={(checked) => handleToggleJobPublish(job, checked)}
                              className="data-[state=checked]:bg-[#18392f] cursor-pointer"
                            />
                            <Badge
                              variant={job.is_published ? 'emerald' : 'secondary'}
                              className="text-[10px] font-mono uppercase"
                            >
                              {job.is_published ? 'Live' : 'Draft'}
                            </Badge>
                          </div>
                        </td>
                        <td className="py-4 px-5">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setViewingJob(job)}
                              className="h-8 px-2.5 rounded-none border-stone-200 cursor-pointer"
                              title="View details"
                            >
                              <Eye size={13} />
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => openEditJob(job)}
                              className="h-8 px-2.5 rounded-none border-stone-200 cursor-pointer"
                              title="Edit opening"
                            >
                              <Pencil size={13} />
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setDeleteError(null)
                                setDeleteTarget(job)
                              }}
                              className="h-8 px-2.5 rounded-none border-stone-200 text-red-600 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                              aria-label={`Delete opening ${job.title}`}
                              title="Delete opening"
                            >
                              <Trash2 size={13} />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* ── TAB 2: SUBMITTED APPLICATIONS ────────────────────── */}
        {activeTab === 'applications' && (
          <section className="bg-white border border-stone-200/80">
            <div className="p-5 border-b border-stone-100 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
              <div className="flex flex-wrap items-center gap-2">
                {(['all', ...APPLICATION_STATUSES.map((s) => s.value)] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setAppStatusFilter(status)}
                    className={`px-3 py-1.5 text-[11px] font-mono uppercase tracking-wider border transition-colors cursor-pointer ${
                      appStatusFilter === status
                        ? 'bg-[#18392f] text-white border-[#18392f]'
                        : 'bg-white text-stone-600 border-stone-200 hover:border-stone-400'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>

              <select
                value={appJobFilter}
                onChange={(e) => setAppJobFilter(e.target.value)}
                className="h-9 px-3 bg-white border border-stone-200 text-xs text-stone-700 rounded-none focus:outline-none focus:border-[#18392f]"
              >
                <option value="all">All Job Openings</option>
                {jobs.map((job) => (
                  <option key={job.id} value={String(job.id)}>
                    {job.title}
                  </option>
                ))}
              </select>
            </div>

            {loading ? (
              <div className="p-12 text-center text-xs text-stone-400 flex items-center justify-center gap-2">
                <Loader2 size={15} className="animate-spin" />
                Loading applications...
              </div>
            ) : filteredApplications.length === 0 ? (
              <div className="p-12 text-center text-sm text-stone-500 font-light">
                No candidate applications found for the selected filter.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-stone-200/80 bg-[#faf8f6] text-[10px] font-mono uppercase tracking-widest text-stone-500">
                      <th className="py-3.5 px-5">Candidate</th>
                      <th className="py-3.5 px-4">Role Applied</th>
                      <th className="py-3.5 px-4">CV / Portfolio</th>
                      <th className="py-3.5 px-4">Submitted</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 text-xs">
                    {filteredApplications.map((app) => {
                      const meta = statusMeta(app.status)
                      return (
                        <tr key={app.id} className="hover:bg-[#faf8f6]/60 transition-colors">
                          <td className="py-4 px-5">
                            <div className="font-medium text-stone-900">{app.full_name}</div>
                            <div className="text-[11px] text-stone-500">{app.email}</div>
                          </td>
                          <td className="py-4 px-4">
                            <div className="text-stone-800">
                              {app.job_opening?.title || `Opening #${app.job_opening_id}`}
                            </div>
                            <div className="text-[11px] text-stone-400">
                              {app.job_opening?.department || '—'}
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-2">
                              {app.has_resume_file && (
                                <button
                                  type="button"
                                  onClick={() => handleDownloadResume(app)}
                                  disabled={downloadingResumeId === app.id}
                                  className="inline-flex items-center gap-1 text-[11px] font-mono text-[#18392f] hover:underline cursor-pointer"
                                >
                                  <Download size={12} />
                                  <span>{downloadingResumeId === app.id ? '...' : 'CV File'}</span>
                                </button>
                              )}
                              {app.resume_url && (
                                <a
                                  href={app.resume_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[11px] font-mono text-[#c4a35a] hover:underline"
                                >
                                  <ExternalLink size={12} />
                                  <span>Link</span>
                                </a>
                              )}
                              {!app.has_resume_file && !app.resume_url && (
                                <span className="text-stone-400">—</span>
                              )}
                            </div>
                          </td>
                          <td className="py-4 px-4 font-mono text-[11px] text-stone-500">
                            {formatDate(app.created_at)}
                          </td>
                          <td className="py-4 px-4">
                            <select
                              value={app.status}
                              onChange={(e) =>
                                handleQuickStatusChange(app, e.target.value as ApplicationStatus)
                              }
                              className={`px-2.5 py-1 text-[11px] font-mono uppercase border rounded-none cursor-pointer focus:outline-none ${meta.style}`}
                            >
                              {APPLICATION_STATUSES.map((s) => (
                                <option key={s.value} value={s.value}>
                                  {s.label}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-4 px-5">
                            <div className="flex items-center justify-end gap-1.5">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => openApplicationDetail(app)}
                                className="h-8 px-2.5 rounded-none border-stone-200 cursor-pointer"
                                title="Inspect application"
                              >
                                <Eye size={13} />
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => handleDeleteApplication(app)}
                                className="h-8 px-2.5 rounded-none border-stone-200 text-red-600 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                                title="Delete application"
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
        )}
      </main>

      {/* ── MODAL: VIEW JOB DETAILS ────────────────────────────── */}
      {viewingJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white border border-stone-200 p-6 sm:p-8 space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-stone-100 pb-4">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#c4a35a]">
                  {viewingJob.department} · {viewingJob.type}
                </span>
                <h2 className="text-xl font-medium text-stone-900 mt-1">{viewingJob.title}</h2>
                <div className="flex flex-wrap gap-4 text-xs text-stone-500 mt-2">
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={12} /> {viewingJob.location}
                  </span>
                  {viewingJob.salary_range && <span>Salary: {viewingJob.salary_range}</span>}
                  {viewingJob.application_deadline && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar size={12} /> Deadline: {formatDate(viewingJob.application_deadline)}
                    </span>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewingJob(null)}
                className="p-1 text-stone-400 hover:text-stone-900 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {viewingJob.summary && (
              <div>
                <h3 className="text-[11px] font-mono uppercase tracking-widest text-stone-500 mb-1.5">
                  Summary
                </h3>
                <p className="text-xs text-stone-700 leading-relaxed whitespace-pre-line">
                  {viewingJob.summary}
                </p>
              </div>
            )}

            {viewingJob.responsibilities.length > 0 && (
              <div>
                <h3 className="text-[11px] font-mono uppercase tracking-widest text-stone-500 mb-1.5">
                  Responsibilities
                </h3>
                <ul className="list-disc pl-5 space-y-1 text-xs text-stone-700">
                  {viewingJob.responsibilities.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {viewingJob.requirements.length > 0 && (
              <div>
                <h3 className="text-[11px] font-mono uppercase tracking-widest text-stone-500 mb-1.5">
                  Requirements
                </h3>
                <ul className="list-disc pl-5 space-y-1 text-xs text-stone-700">
                  {viewingJob.requirements.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {viewingJob.benefits.length > 0 && (
              <div>
                <h3 className="text-[11px] font-mono uppercase tracking-widest text-stone-500 mb-1.5">
                  Benefits
                </h3>
                <ul className="list-disc pl-5 space-y-1 text-xs text-stone-700">
                  {viewingJob.benefits.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="pt-4 border-t border-stone-100 flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setViewingJob(null)}
                className="rounded-none text-xs cursor-pointer"
              >
                Close
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => openEditJob(viewingJob)}
                className="rounded-none bg-[#18392f] text-white text-xs cursor-pointer"
              >
                <Pencil size={13} className="mr-1.5" />
                Edit Role
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: CREATE / EDIT JOB OPENING ───────────────────── */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-3xl max-h-[92vh] overflow-y-auto bg-white border border-stone-200">
            <div className="sticky top-0 bg-white border-b border-stone-200 px-6 py-4 flex items-center justify-between z-10">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#c4a35a]">
                  {editingJob ? 'Edit Role' : 'Create Role'}
                </span>
                <h2 className="text-lg font-medium text-stone-900">
                  {editingJob ? editingJob.title : 'New Job Opening'}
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

            <form onSubmit={handleSaveJob} className="p-6 space-y-5">
              {formError && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
                  <AlertCircle size={14} className="shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs">Job Title *</Label>
                  <Input
                    required
                    value={jobForm.title}
                    onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                    placeholder="e.g. Senior Architectural Project Lead"
                    className="rounded-none text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Slug (optional — auto-generated)</Label>
                  <Input
                    value={jobForm.slug}
                    onChange={(e) => setJobForm({ ...jobForm, slug: e.target.value })}
                    placeholder="senior-architectural-project-lead"
                    className="rounded-none text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs">Department *</Label>
                  <Input
                    required
                    list="career-departments"
                    value={jobForm.department}
                    onChange={(e) => setJobForm({ ...jobForm, department: e.target.value })}
                    className="rounded-none text-xs"
                  />
                  <datalist id="career-departments">
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept} />
                    ))}
                  </datalist>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">Employment Type *</Label>
                  <select
                    value={jobForm.type}
                    onChange={(e) => setJobForm({ ...jobForm, type: e.target.value })}
                    className="w-full h-9 px-3 bg-white border border-stone-200 text-xs rounded-none focus:outline-none focus:border-[#18392f]"
                  >
                    {EMPLOYMENT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">Location *</Label>
                  <Input
                    required
                    value={jobForm.location}
                    onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                    placeholder="Phnom Penh, Cambodia"
                    className="rounded-none text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs">Experience Level</Label>
                  <Input
                    value={jobForm.experience_level}
                    onChange={(e) => setJobForm({ ...jobForm, experience_level: e.target.value })}
                    placeholder="e.g. 5+ Years"
                    className="rounded-none text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Salary Range</Label>
                  <Input
                    value={jobForm.salary_range}
                    onChange={(e) => setJobForm({ ...jobForm, salary_range: e.target.value })}
                    placeholder="e.g. Competitive / Negotiable"
                    className="rounded-none text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Application Deadline</Label>
                  <Input
                    type="date"
                    value={jobForm.application_deadline}
                    onChange={(e) =>
                      setJobForm({ ...jobForm, application_deadline: e.target.value })
                    }
                    className="rounded-none text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Role Overview / Summary</Label>
                <Textarea
                  rows={3}
                  value={jobForm.summary}
                  onChange={(e) => setJobForm({ ...jobForm, summary: e.target.value })}
                  placeholder="Concise overview of the role and impact..."
                  className="rounded-none text-xs"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs">Responsibilities (one per line)</Label>
                  <Textarea
                    rows={5}
                    value={jobForm.responsibilitiesText}
                    onChange={(e) =>
                      setJobForm({ ...jobForm, responsibilitiesText: e.target.value })
                    }
                    placeholder="Lead design coordination..."
                    className="rounded-none text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Requirements (one per line)</Label>
                  <Textarea
                    rows={5}
                    value={jobForm.requirementsText}
                    onChange={(e) => setJobForm({ ...jobForm, requirementsText: e.target.value })}
                    placeholder="Bachelor's degree in Architecture..."
                    className="rounded-none text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Benefits (one per line)</Label>
                  <Textarea
                    rows={5}
                    value={jobForm.benefitsText}
                    onChange={(e) => setJobForm({ ...jobForm, benefitsText: e.target.value })}
                    placeholder="Private health insurance..."
                    className="rounded-none text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end pt-2 border-t border-stone-100">
                <div className="space-y-1.5">
                  <Label className="text-xs">Display Order</Label>
                  <Input
                    type="number"
                    min={0}
                    value={jobForm.display_order}
                    onChange={(e) => setJobForm({ ...jobForm, display_order: e.target.value })}
                    className="rounded-none text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">External Apply URL (optional)</Label>
                  <Input
                    type="url"
                    value={jobForm.apply_link}
                    onChange={(e) => setJobForm({ ...jobForm, apply_link: e.target.value })}
                    placeholder="https://..."
                    className="rounded-none text-xs"
                  />
                </div>
                <div className="flex items-center gap-3 pb-1.5">
                  <Switch
                    id="job-is-published"
                    checked={jobForm.is_published}
                    onCheckedChange={(checked) => setJobForm({ ...jobForm, is_published: checked })}
                    className="data-[state=checked]:bg-[#18392f] cursor-pointer"
                  />
                  <Label htmlFor="job-is-published" className="text-xs cursor-pointer">
                    Publish immediately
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
                  disabled={savingJob}
                  className="rounded-none bg-[#18392f] text-white hover:bg-[#18392f]/90 text-xs uppercase tracking-widest px-6 cursor-pointer"
                >
                  {savingJob ? (
                    <span className="flex items-center gap-2">
                      <Loader2 size={13} className="animate-spin" />
                      Saving...
                    </span>
                  ) : editingJob ? (
                    'Save Changes'
                  ) : (
                    'Create Opening'
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL: APPLICATION REVIEW DETAILS ──────────────────── */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-white border border-stone-200 p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-stone-100 pb-4">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#c4a35a]">
                  Application #{selectedApp.id} · {formatDate(selectedApp.created_at)}
                </span>
                <h2 className="text-xl font-medium text-stone-900 mt-1">
                  {selectedApp.full_name}
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Applied for:{' '}
                  <span className="text-stone-900 font-medium">
                    {selectedApp.job_opening?.title || `Opening #${selectedApp.job_opening_id}`}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="p-1 text-stone-400 hover:text-stone-900 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#faf8f6] border border-stone-200/80 p-4 text-xs">
              <div className="flex items-center gap-2 text-stone-700 break-all">
                <Mail size={13} className="text-[#c4a35a] shrink-0" />
                <span>{selectedApp.email}</span>
              </div>
              <div className="flex items-center gap-2 text-stone-700">
                <Phone size={13} className="text-[#c4a35a] shrink-0" />
                <span>{selectedApp.phone || '—'}</span>
              </div>
              <div className="flex items-center gap-2 text-stone-700">
                <MapPin size={13} className="text-[#c4a35a] shrink-0" />
                <span>{selectedApp.location || '—'}</span>
              </div>
            </div>

            {/* Resume / Portfolio */}
            <div className="space-y-2">
              <h3 className="text-[11px] font-mono uppercase tracking-widest text-stone-500">
                Resume &amp; Portfolio
              </h3>
              <div className="flex flex-wrap items-center gap-3">
                {selectedApp.has_resume_file && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownloadResume(selectedApp)}
                    disabled={downloadingResumeId === selectedApp.id}
                    className="rounded-none text-xs border-[#18392f] text-[#18392f] cursor-pointer"
                  >
                    <Download size={13} className="mr-1.5" />
                    {downloadingResumeId === selectedApp.id
                      ? 'Downloading...'
                      : 'Download Uploaded CV'}
                  </Button>
                )}
                {selectedApp.resume_url && (
                  <a
                    href={selectedApp.resume_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-stone-200 text-xs text-stone-700 hover:border-[#c4a35a]"
                  >
                    <ExternalLink size={13} className="text-[#c4a35a]" />
                    <span>Open Portfolio / CV Link</span>
                  </a>
                )}
                {!selectedApp.has_resume_file && !selectedApp.resume_url && (
                  <span className="text-xs text-stone-400 italic">
                    No resume attachment or URL provided.
                  </span>
                )}
              </div>
            </div>

            {/* Cover Letter */}
            <div className="space-y-2">
              <h3 className="text-[11px] font-mono uppercase tracking-widest text-stone-500 flex items-center gap-1.5">
                <FileText size={12} />
                Cover Letter / Introduction
              </h3>
              <div className="p-4 bg-[#faf8f6] border border-stone-200/80 text-xs text-stone-700 leading-relaxed whitespace-pre-line">
                {selectedApp.cover_letter || 'No cover letter provided.'}
              </div>
            </div>

            {/* Status & Notes Review Form */}
            <form
              onSubmit={handleSaveApplicationReview}
              className="space-y-4 pt-4 border-t border-stone-100"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs">Application Status</Label>
                  <select
                    value={appStatusDraft}
                    onChange={(e) => setAppStatusDraft(e.target.value as ApplicationStatus)}
                    className="w-full h-9 px-3 bg-white border border-stone-200 text-xs rounded-none focus:outline-none focus:border-[#18392f]"
                  >
                    {APPLICATION_STATUSES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Internal Review Notes (Admin Only)</Label>
                <Textarea
                  rows={3}
                  value={appNotesDraft}
                  onChange={(e) => setAppNotesDraft(e.target.value)}
                  placeholder="Interview feedback, shortlist remarks, or follow-up notes..."
                  className="rounded-none text-xs"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleDeleteApplication(selectedApp)}
                  className="rounded-none text-xs border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 size={13} className="mr-1.5" />
                  Delete Application
                </Button>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedApp(null)}
                    className="rounded-none text-xs cursor-pointer"
                  >
                    Close
                  </Button>
                  <Button
                    type="submit"
                    disabled={savingApp}
                    className="rounded-none bg-[#18392f] text-white hover:bg-[#18392f]/90 text-xs uppercase tracking-widest px-5 cursor-pointer"
                  >
                    {savingApp ? 'Saving...' : 'Save Review'}
                  </Button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Delete Confirmation Dialog ───────────────────────── */}
      <AlertDialog.Root
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !deletingJob) setDeleteTarget(null)
        }}
      >
        <AlertDialog.Portal>
          <AlertDialog.Backdrop className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs" />
          <AlertDialog.Viewport className="fixed inset-0 z-50 flex overflow-y-auto p-4">
            <AlertDialog.Popup className="m-auto w-full max-w-md space-y-4 border border-stone-200 bg-white p-6 shadow-xl">
              <div className="border-b border-stone-100 pb-3">
                <span className="mb-1 block font-mono text-xs font-semibold uppercase tracking-widest text-red-600">
                  Permanent Removal
                </span>
                <AlertDialog.Title className="font-sans text-lg font-light tracking-tight text-stone-900">
                  Delete Job Opening?
                </AlertDialog.Title>
              </div>

              <AlertDialog.Description className="break-words text-xs leading-relaxed text-stone-600">
                Delete <strong className="font-semibold text-stone-900">"{deleteTarget?.title}"</strong>?
                Any applications linked to this opening will also be removed. This action is permanent.
              </AlertDialog.Description>

              {deleteError && (
                <p role="alert" className="text-xs text-red-700">{deleteError}</p>
              )}

              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-stone-100 pt-3">
                <AlertDialog.Close
                  render={<Button variant="outline" size="sm" className="rounded-none border-stone-200 text-xs" />}
                  disabled={deletingJob}
                >
                  Cancel
                </AlertDialog.Close>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={handleDeleteJob}
                  disabled={deletingJob}
                  className="rounded-none bg-red-600 text-xs text-white hover:bg-red-700"
                >
                  {deletingJob ? 'Deleting…' : 'Delete Permanently'}
                </Button>
              </div>
            </AlertDialog.Popup>
          </AlertDialog.Viewport>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </div>
  )
}
