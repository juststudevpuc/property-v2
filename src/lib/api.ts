import type { NewsItem } from '@/types'

export interface NewsSubImage {
  url: string
  caption: string
}

export type PublicNewsArticle = NewsItem & {
  imageCaption?: string
  subImages: NewsSubImage[]
}

export type { NewsItem }

const rawApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim()

if (import.meta.env.PROD && !rawApiBaseUrl) {
  throw new Error('Missing VITE_API_BASE_URL in production environment.')
}

const API_BASE_URL = (rawApiBaseUrl || 'http://127.0.0.1:8000/api/v1').replace(/\/+$/, '')

const TOKEN_KEY = 'greyon_admin_token'
const USER_KEY = 'greyon_admin_user'

export interface AdminUser {
  id: number
  name: string
  email: string
  role: string | null
}

export interface AdminNewsArticle {
  id: number
  title: string
  slug: string
  category: string
  excerpt: string | null
  content: string | null
  image_url: string | null
  image_caption: string | null
  sub_images: NewsSubImage[]
  date_string: string | null
  is_published: boolean
  created_at?: string
  updated_at?: string
}

export interface NewsArticlePayload {
  title: string
  category: string
  excerpt: string | null
  content: string | null
  image_url: string | null
  image_caption: string | null
  sub_images: NewsSubImage[]
  date_string: string | null
  is_published: boolean
}

export interface MediaAsset {
  id: number
  cloudinary_public_id: string
  secure_url: string
  resource_type: string
  format: string | null
  width: number | null
  height: number | null
  bytes: number | null
  alt_text: string | null
}

/* ─── Auth Storage Helpers ───────────────────────────────── */

export function getAdminToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function getAdminUser(): AdminUser | null {
  const raw = localStorage.getItem(USER_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as AdminUser
  } catch {
    return null
  }
}

export function setAdminAuth(token: string, user: AdminUser): void {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function adminLogout(): void {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

/* ─── Core Authenticated Request Wrapper ─────────────────── */

export class ApiError extends Error {
  status: number
  errors?: Record<string, string[]>

  constructor(message: string, status: number, errors?: Record<string, string[]>) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

export async function adminFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAdminToken()
  const isFormData = options.body instanceof FormData

  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(!isFormData ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers as Record<string, string> | undefined),
  }

  const normalizedPath = endpoint.startsWith('/') ? endpoint : `/${endpoint}`
  const response = await fetch(`${API_BASE_URL}${normalizedPath}`, {
    ...options,
    headers,
  })

  if (response.status === 401) {
    const json = await response.json().catch(() => ({}))
    const isLoginRequest = normalizedPath === '/admin/login'

    if (!isLoginRequest) {
      adminLogout()
      if (!window.location.pathname.startsWith('/admin/login')) {
        window.location.href = '/admin/login'
      }
    }

    throw new ApiError(
      json.message ||
      (isLoginRequest
        ? 'Invalid email or password.'
        : 'Session expired. Please sign in again.'),
      401,
      json.errors
    )
  }

  const json = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new ApiError(
      json.message || `Request failed with status ${response.status}`,
      response.status,
      json.errors
    )
  }

  return json as T
}

/* ─── Auth Endpoints ─────────────────────────────────────── */

export async function adminLogin(email: string, password: string) {
  const res = await adminFetch<{
    message: string
    token: string
    user: AdminUser
  }>('/admin/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  setAdminAuth(res.token, res.user)
  return res
}

export async function adminLogoutApi() {
  try {
    await adminFetch<{ message: string }>('/admin/logout', { method: 'POST' })
  } finally {
    adminLogout()
  }
}

/* ─── Cloudinary Media Upload Helper ─────────────────────── */

export async function uploadAdminMedia(
  file: File,
  subfolder = 'news',
  altText?: string
): Promise<MediaAsset> {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('subfolder', subfolder)
  if (altText?.trim()) {
    formData.append('alt_text', altText.trim())
  }

  const res = await adminFetch<{ message: string; data: MediaAsset }>(
    '/admin/media/upload',
    {
      method: 'POST',
      body: formData,
    }
  )
  return res.data
}

/* ─── Admin News CRUD Endpoints (/api/v1/admin/news) ─────── */

export function normalizeAdminNewsArticle(raw: any): AdminNewsArticle {
  const rawSubImages = raw?.sub_images ?? raw?.subImages
  let subImages: NewsSubImage[] = []
  if (Array.isArray(rawSubImages)) {
    subImages = rawSubImages
      .filter((item: any) => item && typeof item === 'object' && item.url && String(item.url).trim())
      .map((item: any) => ({
        url: String(item.url).trim(),
        caption: typeof item.caption === 'string' ? item.caption.trim() : '',
      }))
  } else if (typeof rawSubImages === 'string') {
    try {
      const parsed = JSON.parse(rawSubImages)
      if (Array.isArray(parsed)) {
        subImages = parsed
          .filter((item: any) => item && typeof item === 'object' && item.url && String(item.url).trim())
          .map((item: any) => ({
            url: String(item.url).trim(),
            caption: typeof item.caption === 'string' ? item.caption.trim() : '',
          }))
      }
    } catch {
      subImages = []
    }
  }

  return {
    ...raw,
    image_caption:
      typeof raw?.image_caption === 'string' && raw.image_caption.trim()
        ? raw.image_caption.trim()
        : typeof raw?.imageCaption === 'string' && raw.imageCaption.trim()
          ? raw.imageCaption.trim()
          : null,
    sub_images: subImages,
  }
}

function sanitizeNewsPayload(payload: NewsArticlePayload): NewsArticlePayload {
  return {
    title: payload.title.trim(),
    category: payload.category.trim(),
    excerpt: payload.excerpt?.trim() ? payload.excerpt.trim() : null,
    content: payload.content?.trim() ? payload.content.trim() : null,
    image_url: payload.image_url?.trim() ? payload.image_url.trim() : null,
    image_caption: payload.image_caption?.trim() ? payload.image_caption.trim() : null,
    sub_images: Array.isArray(payload.sub_images)
      ? payload.sub_images
        .filter((item) => item && typeof item.url === 'string' && item.url.trim())
        .map((item) => ({
          url: item.url.trim(),
          caption: typeof item.caption === 'string' ? item.caption.trim() : '',
        }))
      : [],
    date_string: payload.date_string?.trim() ? payload.date_string.trim() : null,
    is_published: Boolean(payload.is_published),
  }
}

export async function fetchAdminNews(): Promise<AdminNewsArticle[]> {
  const res = await adminFetch<{ data: AdminNewsArticle[] }>('/admin/news')
  return (res.data ?? []).map(normalizeAdminNewsArticle)
}

export async function fetchAdminNewsItem(id: number): Promise<AdminNewsArticle> {
  const res = await adminFetch<{ data: AdminNewsArticle }>(`/admin/news/${id}`)
  return normalizeAdminNewsArticle(res.data)
}

export async function createAdminNews(
  payload: NewsArticlePayload
): Promise<AdminNewsArticle> {
  const res = await adminFetch<{ message: string; data: AdminNewsArticle }>(
    '/admin/news',
    {
      method: 'POST',
      body: JSON.stringify(sanitizeNewsPayload(payload)),
    }
  )
  return normalizeAdminNewsArticle(res.data)
}

export async function updateAdminNews(
  id: number,
  payload: Partial<NewsArticlePayload>
): Promise<AdminNewsArticle> {
  const clean: Record<string, unknown> = { ...payload }
  if ('title' in clean && typeof clean.title === 'string') {
    clean.title = clean.title.trim()
  }
  if ('image_url' in clean) {
    clean.image_url =
      typeof clean.image_url === 'string' && clean.image_url.trim()
        ? clean.image_url.trim()
        : null
  }
  if ('image_caption' in clean) {
    clean.image_caption =
      typeof clean.image_caption === 'string' && clean.image_caption.trim()
        ? clean.image_caption.trim()
        : null
  }
  if ('sub_images' in clean) {
    clean.sub_images = Array.isArray(clean.sub_images)
      ? (clean.sub_images as NewsSubImage[])
        .filter((item) => item && typeof item.url === 'string' && item.url.trim())
        .map((item) => ({
          url: item.url.trim(),
          caption: typeof item.caption === 'string' ? item.caption.trim() : '',
        }))
      : []
  }
  if ('excerpt' in clean) {
    clean.excerpt =
      typeof clean.excerpt === 'string' && clean.excerpt.trim()
        ? clean.excerpt.trim()
        : null
  }
  if ('content' in clean) {
    clean.content =
      typeof clean.content === 'string' && clean.content.trim()
        ? clean.content.trim()
        : null
  }
  if ('date_string' in clean) {
    clean.date_string =
      typeof clean.date_string === 'string' && clean.date_string.trim()
        ? clean.date_string.trim()
        : null
  }

  const res = await adminFetch<{ message: string; data: AdminNewsArticle }>(
    `/admin/news/${id}`,
    {
      method: 'PUT',
      body: JSON.stringify(clean),
    }
  )
  return normalizeAdminNewsArticle(res.data)
}

export async function deleteAdminNews(id: number): Promise<void> {
  await adminFetch<{ message: string }>(`/admin/news/${id}`, {
    method: 'DELETE',
  })
}

/* ─── Public Unauthenticated Request Wrapper ──────────────── */

export async function publicFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  }

  const normalizedPath = endpoint.startsWith('/') ? endpoint : `/${endpoint}`
  const response = await fetch(`${API_BASE_URL}${normalizedPath}`, {
    ...options,
    headers,
  })

  if (response.status === 404) {
    throw new ApiError('Resource not found', 404)
  }

  const json = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new ApiError(
      json.message || `Request failed with status ${response.status}`,
      response.status,
      json.errors
    )
  }

  return json as T
}

/* ─── Public News Normalizer & Endpoints ─────────────────── */

export function normalizePublicNewsItem(raw: any): PublicNewsArticle {
  const id = String(raw?.id ?? raw?.slug ?? '')
  const slug = String(raw?.slug ?? raw?.id ?? '')
  const title = String(raw?.title ?? '')
  const excerpt = String(raw?.excerpt ?? '')
  const coverImage = String(
    raw?.coverImage ?? raw?.image_url ?? raw?.image ?? ''
  )
  const imageCaption =
    typeof raw?.imageCaption === 'string' && raw.imageCaption.trim()
      ? raw.imageCaption.trim()
      : typeof raw?.image_caption === 'string' && raw.image_caption.trim()
        ? raw.image_caption.trim()
        : undefined

  const rawSubImages = raw?.subImages ?? raw?.sub_images
  let subImages: NewsSubImage[] = []
  if (Array.isArray(rawSubImages)) {
    subImages = rawSubImages
      .filter((item: any) => item && typeof item === 'object' && item.url && String(item.url).trim())
      .map((item: any) => ({
        url: String(item.url).trim(),
        caption: typeof item.caption === 'string' ? item.caption.trim() : '',
      }))
  } else if (typeof rawSubImages === 'string') {
    try {
      const parsed = JSON.parse(rawSubImages)
      if (Array.isArray(parsed)) {
        subImages = parsed
          .filter((item: any) => item && typeof item === 'object' && item.url && String(item.url).trim())
          .map((item: any) => ({
            url: String(item.url).trim(),
            caption: typeof item.caption === 'string' ? item.caption.trim() : '',
          }))
      }
    } catch {
      subImages = []
    }
  }

  const date = String(raw?.date ?? raw?.date_string ?? '')
  const category = raw?.category ? String(raw.category) : undefined
  const tag = raw?.tag ? String(raw.tag) : undefined
  const author = raw?.author ? String(raw.author) : undefined
  const quote = raw?.quote ? String(raw.quote) : undefined
  const gallery = Array.isArray(raw?.gallery)
    ? raw.gallery.filter((g: any) => typeof g === 'string' && g.trim())
    : undefined
  const readTime = raw?.readTime ? String(raw.readTime) : undefined
  const content = raw?.content ?? undefined

  return {
    id,
    slug,
    title,
    excerpt,
    date,
    coverImage,
    imageCaption,
    subImages,
    tag,
    category,
    readTime,
    author,
    content,
    quote,
    gallery,
  }
}

export async function fetchPublicNews(): Promise<PublicNewsArticle[]> {
  const res = await publicFetch<{ data?: any[] } | any[]>('/news')
  const rawList = Array.isArray(res)
    ? res
    : Array.isArray(res?.data)
      ? res.data
      : []
  return rawList.map(normalizePublicNewsItem)
}

export async function fetchPublicNewsDetail(
  slugOrId: string | number
): Promise<PublicNewsArticle | null> {
  try {
    const res = await publicFetch<{ data?: any } | any>(`/news/${slugOrId}`)
    const item =
      res && typeof res === 'object' && 'data' in res && res.data
        ? res.data
        : res
    if (!item || !item.title) return null
    return normalizePublicNewsItem(item)
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      return null
    }
    throw err
  }
}

/* ─── Project Interfaces & Contracts ─────────────────────── */

export interface ProjectKeyStat {
  value: string
  label: string
}

export interface ProjectHouseSpecs {
  landArea: string
  usableArea: string
  bedroom: string
  bathroom: string
  powderRoom: string
  parking: string
}

export interface ProjectHouseType {
  name: string
  subtitle: string
  image: string
  specs: ProjectHouseSpecs
}

export interface ProjectAmenity {
  name: string
  image: string
}

export interface ProjectGalleryItem {
  url: string
  caption: string
}

export interface AdminProject {
  id: number
  title: string
  slug: string
  category: string
  tagline: string | null
  starting_price: string | null
  cover_image: string | null
  video_url: string | null
  overview: string | null
  design_approach: string | null
  key_stats: ProjectKeyStat[]
  house_types: ProjectHouseType[]
  amenities: ProjectAmenity[]
  gallery_images: ProjectGalleryItem[]
  progress_text: string | null
  progress_percent: number
  audit_label: string | null
  is_published: boolean
  created_at?: string
  updated_at?: string
}

export interface ProjectPayload {
  title: string
  slug?: string
  category: string
  tagline: string | null
  starting_price: string | null
  cover_image: string | null
  video_url: string | null
  overview: string | null
  design_approach: string | null
  key_stats: ProjectKeyStat[]
  house_types: ProjectHouseType[]
  amenities: ProjectAmenity[]
  gallery_images: ProjectGalleryItem[]
  progress_text: string | null
  progress_percent: number
  audit_label: string | null
  is_published: boolean
}

export interface PublicProject {
  id: string
  slug: string
  name: string
  category: string
  tagline: string
  startingPrice: string
  coverImage: string
  videoUrl: string
  conceptText: string[]
  keyStats: ProjectKeyStat[]
  houseTypes: ProjectHouseType[]
  amenities: ProjectAmenity[]
  gallery: ProjectGalleryItem[]
  progressText: string
  progressPercent: number
  auditLabel: string
}

/* ─── Project Sanitizers & Normalizers ───────────────────── */

export function sanitizeProjectPayload(payload: ProjectPayload): ProjectPayload {
  return {
    title: payload.title.trim(),
    slug: payload.slug?.trim() ? payload.slug.trim() : undefined,
    category: payload.category.trim() || 'Condominium',
    tagline: payload.tagline?.trim() ? payload.tagline.trim() : null,
    starting_price: payload.starting_price?.trim() ? payload.starting_price.trim() : null,
    cover_image: payload.cover_image?.trim() ? payload.cover_image.trim() : null,
    video_url: payload.video_url?.trim() ? payload.video_url.trim() : null,
    overview: payload.overview?.trim() ? payload.overview.trim() : null,
    design_approach: payload.design_approach?.trim() ? payload.design_approach.trim() : null,
    key_stats: Array.isArray(payload.key_stats)
      ? payload.key_stats
        .filter((s) => s && (s.value?.trim() || s.label?.trim()))
        .map((s) => ({ value: s.value?.trim() || '', label: s.label?.trim() || '' }))
      : [],
    house_types: Array.isArray(payload.house_types)
      ? payload.house_types
        .filter((h) => h && h.name?.trim())
        .map((h) => ({
          name: h.name.trim(),
          subtitle: h.subtitle?.trim() || '',
          image: h.image?.trim() || '',
          specs: {
            landArea: h.specs?.landArea?.trim() || '',
            usableArea: h.specs?.usableArea?.trim() || '',
            bedroom: h.specs?.bedroom?.trim() || '',
            bathroom: h.specs?.bathroom?.trim() || '',
            powderRoom: h.specs?.powderRoom?.trim() || '',
            parking: h.specs?.parking?.trim() || '',
          },
        }))
      : [],
    amenities: Array.isArray(payload.amenities)
      ? payload.amenities
        .filter((a) => a && a.name?.trim())
        .map((a) => ({
          name: a.name.trim(),
          image: a.image?.trim() || '',
        }))
      : [],
    gallery_images: Array.isArray(payload.gallery_images)
      ? payload.gallery_images
        .filter((g) => g && g.url?.trim())
        .map((g) => ({
          url: g.url.trim(),
          caption: g.caption?.trim() || '',
        }))
      : [],
    progress_text: payload.progress_text?.trim() ? payload.progress_text.trim() : null,
    progress_percent:
      typeof payload.progress_percent === 'number'
        ? Math.min(100, Math.max(0, payload.progress_percent))
        : 100,
    audit_label: payload.audit_label?.trim() ? payload.audit_label.trim() : null,
    is_published: Boolean(payload.is_published),
  }
}

export function normalizeAdminProject(raw: any): AdminProject {
  const parseJsonSafe = (val: any, fallback: any) => {
    if (typeof val === 'string') {
      try {
        return JSON.parse(val)
      } catch {
        return fallback
      }
    }
    return val ?? fallback
  }

  const rawKeyStats = parseJsonSafe(raw?.key_stats ?? raw?.keyStats, [])
  const rawHouseTypes = parseJsonSafe(raw?.house_types ?? raw?.houseTypes, [])
  const rawAmenities = parseJsonSafe(raw?.amenities, [])
  const rawGallery = parseJsonSafe(raw?.gallery_images ?? raw?.gallery, [])

  return {
    id: Number(raw?.id ?? 0),
    title: String(raw?.title ?? raw?.name ?? ''),
    slug: String(raw?.slug ?? ''),
    category: String(raw?.category ?? 'Condominium'),
    tagline: raw?.tagline ? String(raw.tagline) : null,
    starting_price:
      raw?.starting_price ?? raw?.startingPrice
        ? String(raw.starting_price ?? raw.startingPrice)
        : null,
    cover_image:
      raw?.cover_image ?? raw?.coverImage ?? raw?.image
        ? String(raw.cover_image ?? raw.coverImage ?? raw.image)
        : null,
    video_url: raw?.video_url ?? raw?.videoUrl ? String(raw.video_url ?? raw.videoUrl) : null,
    overview: raw?.overview ? String(raw.overview) : null,
    design_approach:
      raw?.design_approach ?? raw?.designApproach
        ? String(raw.design_approach ?? raw.designApproach)
        : null,
    key_stats: Array.isArray(rawKeyStats)
      ? rawKeyStats.map((s: any) => ({
        value: String(s?.value ?? ''),
        label: String(s?.label ?? ''),
      }))
      : [],
    house_types: Array.isArray(rawHouseTypes)
      ? rawHouseTypes.map((h: any) => ({
        name: String(h?.name ?? ''),
        subtitle: String(h?.subtitle ?? ''),
        image: String(h?.image ?? ''),
        specs: {
          landArea: String(h?.specs?.landArea ?? ''),
          usableArea: String(h?.specs?.usableArea ?? ''),
          bedroom: String(h?.specs?.bedroom ?? ''),
          bathroom: String(h?.specs?.bathroom ?? ''),
          powderRoom: String(h?.specs?.powderRoom ?? ''),
          parking: String(h?.specs?.parking ?? ''),
        },
      }))
      : [],
    amenities: Array.isArray(rawAmenities)
      ? rawAmenities.map((a: any) =>
        typeof a === 'string'
          ? { name: a, image: '' }
          : { name: String(a?.name ?? ''), image: String(a?.image ?? '') }
      )
      : [],
    gallery_images: Array.isArray(rawGallery)
      ? rawGallery.map((g: any) =>
        typeof g === 'string'
          ? { url: g, caption: '' }
          : { url: String(g?.url ?? ''), caption: String(g?.caption ?? '') }
      )
      : [],
    progress_text:
      raw?.progress_text ?? raw?.progressText
        ? String(raw.progress_text ?? raw.progressText)
        : null,
    progress_percent:
      typeof raw?.progress_percent === 'number'
        ? raw.progress_percent
        : typeof raw?.progressPercent === 'number'
          ? raw.progressPercent
          : 100,
    audit_label:
      raw?.audit_label ?? raw?.auditLabel ? String(raw.audit_label ?? raw.auditLabel) : null,
    is_published: Boolean(raw?.is_published),
    created_at: raw?.created_at,
    updated_at: raw?.updated_at,
  }
}

export function normalizePublicProject(raw: any): PublicProject {
  const admin = normalizeAdminProject(raw)
  const conceptText = [admin.overview, admin.design_approach].filter((t): t is string =>
    Boolean(t && t.trim())
  )

  return {
    id: String(admin.id || admin.slug),
    slug: admin.slug,
    name: admin.title,
    category: admin.category,
    tagline: admin.tagline || '',
    startingPrice: admin.starting_price || '',
    coverImage: admin.cover_image || '',
    videoUrl: admin.video_url || '',
    conceptText,
    keyStats: admin.key_stats,
    houseTypes: admin.house_types,
    amenities: admin.amenities,
    gallery: admin.gallery_images,
    progressText: admin.progress_text || 'Construction of the residence project is completed',
    progressPercent: admin.progress_percent ?? 100,
    auditLabel: admin.audit_label || '',
  }
}

/* ─── Admin Projects Endpoints ───────────────────────────── */

export async function fetchAdminProjects(): Promise<AdminProject[]> {
  const res = await adminFetch<{ data: any[] }>('/admin/projects')
  const rawList = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : []
  return rawList.map(normalizeAdminProject)
}

export async function fetchAdminProjectItem(id: number): Promise<AdminProject> {
  const res = await adminFetch<{ data: any }>(`/admin/projects/${id}`)
  const raw = res && typeof res === 'object' && 'data' in res && res.data ? res.data : res
  return normalizeAdminProject(raw)
}

export async function createAdminProject(payload: ProjectPayload): Promise<AdminProject> {
  const clean = sanitizeProjectPayload(payload)
  const res = await adminFetch<{ message: string; data: any }>('/admin/projects', {
    method: 'POST',
    body: JSON.stringify(clean),
  })
  return normalizeAdminProject(res.data)
}

export async function updateAdminProject(
  id: number,
  payload: Partial<ProjectPayload>
): Promise<AdminProject> {
  // If full form payload is passed, sanitize everything; if partial (e.g. publish toggle), only send provided fields
  const clean: Record<string, unknown> =
    'title' in payload && typeof payload.title === 'string'
      ? sanitizeProjectPayload(payload as ProjectPayload)
      : { ...payload }

  const res = await adminFetch<{ message: string; data: any }>(`/admin/projects/${id}`, {
    method: 'PUT',
    body: JSON.stringify(clean),
  })
  return normalizeAdminProject(res.data)
}

export async function deleteAdminProject(id: number): Promise<void> {
  await adminFetch<{ message: string }>(`/admin/projects/${id}`, {
    method: 'DELETE',
  })
}

/* ─── Public Projects Endpoints ──────────────────────────── */

export async function fetchPublicProjects(): Promise<PublicProject[]> {
  const res = await publicFetch<{ data?: any[] } | any[]>('/projects')
  const rawList = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : []
  return rawList.map(normalizePublicProject)
}

export async function fetchPublicProjectDetail(
  slugOrId: string | number
): Promise<PublicProject | null> {
  try {
    const res = await publicFetch<{ data?: any } | any>(`/projects/${slugOrId}`)
    const item =
      res && typeof res === 'object' && 'data' in res && res.data
        ? res.data
        : res
    if (!item || (!item.title && !item.name)) return null
    return normalizePublicProject(item)
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      return null
    }
    throw err
  }
}

/* ─── Services Contracts & Types ─────────────────────────── */

export type ServiceSectionType = 'care_slide' | 'brokerage_protocol'

export interface CareServiceContact {
  desk: string
  phone: string
  email: string
  hours: string
}

export interface AdminServiceItem {
  id: number
  section_type: ServiceSectionType
  sort_order: number
  tab_name: string | null
  title: string
  subtitle: string | null
  intro: string | null
  bullets: string[]
  footnote: string | null
  image_url: string | null
  contact_desk: string | null
  contact_phone: string | null
  contact_email: string | null
  contact_hours: string | null
  is_published: boolean
  created_at?: string
  updated_at?: string
}

export interface ServicePayload {
  section_type: ServiceSectionType
  sort_order?: number
  tab_name?: string | null
  title: string
  subtitle?: string | null
  intro?: string | null
  bullets?: string[]
  footnote?: string | null
  image_url?: string | null
  contact_desk?: string | null
  contact_phone?: string | null
  contact_email?: string | null
  contact_hours?: string | null
  is_published?: boolean
}

export interface PublicServiceItem {
  id: number | string
  section_type: ServiceSectionType
  sort_order: number
  tabName: string
  title: string
  subtitle: string
  intro: string
  bullets: string[]
  footnote: string
  image: string
  contact: CareServiceContact
}

export interface PublicServicesPageSettings {
  hero_eyebrow: string
  hero_title: string
  hero_description: string
  hero_image: string
  care_banner_image: string
  tags: string[]
}

export interface PublicServicesResponse {
  page_settings: PublicServicesPageSettings
  brokerage_protocols: PublicServiceItem[]
  care_slides: PublicServiceItem[]
}

/* ─── Service Sanitizers & Normalizers ───────────────────── */

export function sanitizeServicePayload(payload: ServicePayload): ServicePayload {
  const cleanStr = (val: string | null | undefined): string | null => {
    if (typeof val !== 'string') return null
    const trimmed = val.trim()
    return trimmed.length > 0 ? trimmed : null
  }

  const cleanBullets = Array.isArray(payload.bullets)
    ? payload.bullets
      .map((b) => (typeof b === 'string' ? b.trim() : ''))
      .filter((b) => b.length > 0)
    : []

  return {
    section_type: payload.section_type || 'care_slide',
    sort_order:
      typeof payload.sort_order === 'number'
        ? Math.max(0, Math.floor(payload.sort_order))
        : 0,
    tab_name: cleanStr(payload.tab_name),
    title: (payload.title || '').trim(),
    subtitle: cleanStr(payload.subtitle),
    intro: cleanStr(payload.intro),
    bullets: cleanBullets,
    footnote: cleanStr(payload.footnote),
    image_url: cleanStr(payload.image_url),
    contact_desk: cleanStr(payload.contact_desk),
    contact_phone: cleanStr(payload.contact_phone),
    contact_email: cleanStr(payload.contact_email),
    contact_hours: cleanStr(payload.contact_hours),
    is_published: payload.is_published !== undefined ? Boolean(payload.is_published) : true,
  }
}

export function normalizeAdminServiceItem(raw: any): AdminServiceItem {
  let bullets: string[] = []
  if (Array.isArray(raw?.bullets)) {
    bullets = raw.bullets.map((b: any) => String(b ?? ''))
  } else if (typeof raw?.bullets === 'string') {
    try {
      const parsed = JSON.parse(raw.bullets)
      if (Array.isArray(parsed)) {
        bullets = parsed.map((b: any) => String(b ?? ''))
      }
    } catch {
      bullets = raw.bullets ? [raw.bullets] : []
    }
  }

  return {
    id: Number(raw?.id || 0),
    section_type:
      raw?.section_type === 'brokerage_protocol' ? 'brokerage_protocol' : 'care_slide',
    sort_order: typeof raw?.sort_order === 'number' ? raw.sort_order : Number(raw?.sort_order || 0),
    tab_name: raw?.tab_name ? String(raw.tab_name) : null,
    title: String(raw?.title || ''),
    subtitle: raw?.subtitle ? String(raw.subtitle) : null,
    intro: raw?.intro ? String(raw.intro) : null,
    bullets,
    footnote: raw?.footnote ? String(raw.footnote) : null,
    image_url: raw?.image_url ? String(raw.image_url) : null,
    contact_desk: raw?.contact_desk ? String(raw.contact_desk) : null,
    contact_phone: raw?.contact_phone ? String(raw.contact_phone) : null,
    contact_email: raw?.contact_email ? String(raw.contact_email) : null,
    contact_hours: raw?.contact_hours ? String(raw.contact_hours) : null,
    is_published: Boolean(raw?.is_published),
    created_at: raw?.created_at,
    updated_at: raw?.updated_at,
  }
}

export function normalizePublicServiceItem(raw: any): PublicServiceItem {
  let bullets: string[] = []
  if (Array.isArray(raw?.bullets)) {
    bullets = raw.bullets.map((b: any) => String(b ?? ''))
  } else if (typeof raw?.bullets === 'string') {
    try {
      const parsed = JSON.parse(raw.bullets)
      if (Array.isArray(parsed)) {
        bullets = parsed.map((b: any) => String(b ?? ''))
      }
    } catch {
      bullets = raw.bullets ? [raw.bullets] : []
    }
  }

  const rawContact = raw?.contact || {}
  const contact: CareServiceContact = {
    desk: String(rawContact?.desk ?? raw?.contact_desk ?? ''),
    phone: String(rawContact?.phone ?? raw?.contact_phone ?? ''),
    email: String(rawContact?.email ?? raw?.contact_email ?? ''),
    hours: String(rawContact?.hours ?? raw?.contact_hours ?? ''),
  }

  return {
    id: raw?.id ?? '',
    section_type:
      raw?.section_type === 'brokerage_protocol' ? 'brokerage_protocol' : 'care_slide',
    sort_order: Number(raw?.sort_order || 0),
    tabName: String(raw?.tabName ?? raw?.tab_name ?? ''),
    title: String(raw?.title ?? ''),
    subtitle: String(raw?.subtitle ?? ''),
    intro: String(raw?.intro ?? ''),
    bullets,
    footnote: String(raw?.footnote ?? ''),
    image: String(raw?.image ?? raw?.image_url ?? ''),
    contact,
  }
}

/* ─── Admin Services Endpoints ───────────────────────────── */

export async function fetchAdminServices(): Promise<AdminServiceItem[]> {
  const res = await adminFetch<{ data: any[] }>('/admin/services')
  const rawList = Array.isArray(res?.data) ? res.data : []
  return rawList.map(normalizeAdminServiceItem)
}

export async function fetchAdminServiceItem(id: number): Promise<AdminServiceItem> {
  const res = await adminFetch<{ data: any }>(`/admin/services/${id}`)
  return normalizeAdminServiceItem(res.data)
}

export async function createAdminService(payload: ServicePayload): Promise<AdminServiceItem> {
  const clean = sanitizeServicePayload(payload)
  const res = await adminFetch<{ message: string; data: any }>('/admin/services', {
    method: 'POST',
    body: JSON.stringify(clean),
  })
  return normalizeAdminServiceItem(res.data)
}

export async function updateAdminService(
  id: number,
  payload: ServicePayload
): Promise<AdminServiceItem> {
  const clean = sanitizeServicePayload(payload)
  const res = await adminFetch<{ message: string; data: any }>(`/admin/services/${id}`, {
    method: 'PUT',
    body: JSON.stringify(clean),
  })
  return normalizeAdminServiceItem(res.data)
}

export async function deleteAdminService(id: number): Promise<void> {
  await adminFetch<{ message: string }>(`/admin/services/${id}`, {
    method: 'DELETE',
  })
}

/* ─── Site Settings Endpoints ────────────────────────────── */

export async function fetchAdminSiteSettings(): Promise<Record<string, string | null>> {
  const res = await adminFetch<{ data: Record<string, string | null> }>('/admin/settings')
  return res.data || {}
}

export async function updateAdminSiteSettings(
  settings: Record<string, string | null>
): Promise<void> {
  await adminFetch<{ message: string }>('/admin/settings', {
    method: 'POST',
    body: JSON.stringify(settings),
  })
}

/* ─── Public Services Endpoints ──────────────────────────── */

export async function fetchPublicServices(): Promise<PublicServicesResponse> {
  const res = await publicFetch<{ data?: any } | any>('/services')
  const payload =
    res && typeof res === 'object' && 'data' in res && res.data ? res.data : res

  const rawSettings = payload?.page_settings || {}
  const page_settings: PublicServicesPageSettings = {
    hero_eyebrow: String(rawSettings.hero_eyebrow || 'Asset Stewardship & Hospitality'),
    hero_title: String(rawSettings.hero_title || 'Preserving Value,\nElevating Living'),
    hero_description: String(
      rawSettings.hero_description ||
      'At GREYON, asset management extends beyond handover. Through dedicated brokerage, leasing advisory, and precision home health audits, we preserve the architectural integrity and long-term yield of every residence while ensuring an effortless ownership experience.'
    ),
    hero_image: String(
      rawSettings.hero_image ||
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=2400&q=85'
    ),
    care_banner_image: String(
      rawSettings.care_banner_image ||
      'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=2400&q=85'
    ),
    tags: Array.isArray(rawSettings.tags)
      ? rawSettings.tags.map((t: any) => String(t))
      : ['Rental', 'Cleaning', 'Laundry', 'Decoration', 'Resales'],
  }

  const rawProtocols = Array.isArray(payload?.brokerage_protocols)
    ? payload.brokerage_protocols
    : []
  const rawSlides = Array.isArray(payload?.care_slides) ? payload.care_slides : []

  return {
    page_settings,
    brokerage_protocols: rawProtocols.map(normalizePublicServiceItem),
    care_slides: rawSlides.map(normalizePublicServiceItem),
  }
}

/* ─── Public Inquiries Endpoints ─────────────────────────── */

export interface ProjectInquiryPayload {
  name?: string
  email: string
  phone?: string
  project?: string
  slug?: string
  type?: 'viewing' | 'brochure' | 'general' | string
  message?: string
}

export async function submitProjectInquiry(
  payload: ProjectInquiryPayload
): Promise<{ success: boolean; message: string }> {
  return publicFetch<{ success: boolean; message: string }>('/inquiries', {
    method: 'POST',
    body: JSON.stringify(payload),
    headers: {
      'Content-Type': 'application/json',
    },
  })
}

/* ─── Public Site Settings Endpoint ──────────────────────── */

export async function fetchPublicSiteSettings(): Promise<Record<string, string | null>> {
  const res = await publicFetch<
    { data?: Record<string, string | null> } | Record<string, string | null>
  >('/settings')

  if (res && typeof res === 'object' && 'data' in res && res.data && typeof res.data === 'object') {
    return res.data
  }

  return (res as Record<string, string | null>) || {}
}

/* ─── Public Guest Feedback Endpoint (/api/v1/feedback) ──── */

// export interface GuestFeedbackPayload {
//   hotel_visited?: string
//   name: string
//   email: string
//   rating?: number
//   message: string
// }

// export async function submitGuestFeedback(
//   payload: GuestFeedbackPayload
// ): Promise<{ message: string }> {
//   return publicFetch<{ message: string }>('/feedback', {
//     method: 'POST',
//     body: JSON.stringify(payload),
//     headers: {
//       'Content-Type': 'application/json',
//     },
//   })
// }

/* ─── Public Job Openings Endpoint (/api/v1/jobs) ───────── */

// export interface PublicJobOpening {
//   id: number
//   title: string
//   department?: string | null
//   location?: string | null
//   employment_type?: string | null
//   experience_level?: string | null
//   summary?: string | null
//   description?: string | null
//   requirements?: string[] | string | null
//   benefits?: string[] | string | null
// }

// export async function fetchPublicJobs(): Promise<PublicJobOpening[]> {
//   const res = await publicFetch<{ data?: PublicJobOpening[] } | PublicJobOpening[]>('/jobs')
//   if (Array.isArray(res)) return res
//   return Array.isArray(res?.data) ? res.data : []
// }

/* ─── Career & Job Openings Contracts & Endpoints ────────── */

export interface JobOpening {
  id: number
  title: string
  slug: string | null
  department: string
  location: string
  type: string
  experience_level: string | null
  salary_range: string | null
  summary: string | null
  responsibilities: string[]
  requirements: string[]
  benefits: string[]
  application_deadline: string | null
  apply_link: string | null
  is_published: boolean
  display_order: number
  applications_count?: number
  created_at?: string
  updated_at?: string
}

export interface JobOpeningPayload {
  title: string
  slug?: string | null
  department: string
  location: string
  type: string
  experience_level?: string | null
  salary_range?: string | null
  summary?: string | null
  responsibilities?: string[]
  requirements?: string[]
  benefits?: string[]
  application_deadline?: string | null
  apply_link?: string | null
  is_published?: boolean
  display_order?: number
}

function normalizeStringArray(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.map((item) => String(item ?? '').trim()).filter(Boolean)
  }
  if (typeof raw === 'string' && raw.trim()) {
    try {
      const parsed: unknown = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        return parsed.map((item) => String(item ?? '').trim()).filter(Boolean)
      }
    } catch {
      return raw
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
    }
  }
  return []
}

function normalizeJobOpening(raw: Record<string, unknown>): JobOpening {
  return {
    id: Number(raw.id ?? 0),
    title: String(raw.title ?? ''),
    slug: typeof raw.slug === 'string' && raw.slug.trim() ? raw.slug.trim() : null,
    department: String(raw.department ?? ''),
    location: String(raw.location ?? ''),
    type: String(raw.type ?? 'Full-Time'),
    experience_level:
      typeof raw.experience_level === 'string' && raw.experience_level.trim()
        ? raw.experience_level.trim()
        : null,
    salary_range:
      typeof raw.salary_range === 'string' && raw.salary_range.trim()
        ? raw.salary_range.trim()
        : null,
    summary:
      typeof raw.summary === 'string' && raw.summary.trim() ? raw.summary.trim() : null,
    responsibilities: normalizeStringArray(raw.responsibilities),
    requirements: normalizeStringArray(raw.requirements),
    benefits: normalizeStringArray(raw.benefits),
    application_deadline:
      typeof raw.application_deadline === 'string' && raw.application_deadline.trim()
        ? raw.application_deadline.slice(0, 10)
        : null,
    apply_link:
      typeof raw.apply_link === 'string' && raw.apply_link.trim()
        ? raw.apply_link.trim()
        : null,
    is_published: Boolean(raw.is_published),
    display_order: Number(raw.display_order ?? 0),
    applications_count:
      raw.applications_count !== undefined ? Number(raw.applications_count) : undefined,
    created_at: typeof raw.created_at === 'string' ? raw.created_at : undefined,
    updated_at: typeof raw.updated_at === 'string' ? raw.updated_at : undefined,
  }
}

export async function fetchPublicJobs(): Promise<JobOpening[]> {
  const res = await publicFetch<{ data?: Record<string, unknown>[] } | Record<string, unknown>[]>(
    '/jobs'
  )
  const list = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : []
  return list.map(normalizeJobOpening)
}

export async function fetchPublicJobDetail(
  identifier: string | number
): Promise<JobOpening | null> {
  try {
    const res = await publicFetch<{ data?: Record<string, unknown> } | Record<string, unknown>>(
      `/jobs/${identifier}`
    )
    const item =
      res && typeof res === 'object' && 'data' in res && res.data
        ? (res.data as Record<string, unknown>)
        : (res as Record<string, unknown>)
    return item && item.id ? normalizeJobOpening(item) : null
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null
    throw err
  }
}

export async function fetchAdminJobs(): Promise<JobOpening[]> {
  const res = await adminFetch<{ data?: Record<string, unknown>[] }>('/admin/jobs')
  const list = Array.isArray(res?.data) ? res.data : []
  return list.map(normalizeJobOpening)
}

export async function createAdminJob(payload: JobOpeningPayload): Promise<JobOpening> {
  const res = await adminFetch<{ message: string; data: Record<string, unknown> }>('/admin/jobs', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
  return normalizeJobOpening(res.data)
}

export async function updateAdminJob(
  id: number,
  payload: Partial<JobOpeningPayload>
): Promise<JobOpening> {
  const res = await adminFetch<{ message: string; data: Record<string, unknown> }>(
    `/admin/jobs/${id}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    }
  )
  return normalizeJobOpening(res.data)
}

export async function deleteAdminJob(id: number): Promise<void> {
  await adminFetch<{ message: string }>(`/admin/jobs/${id}`, {
    method: 'DELETE',
  })
}

/* ─── Job Applications Contracts & Endpoints ─────────────── */

export type ApplicationStatus =
  | 'pending'
  | 'reviewing'
  | 'shortlisted'
  | 'rejected'
  | 'accepted'

export interface AdminJobApplication {
  id: number
  job_opening_id: number
  job_opening: {
    id: number
    title: string
    department: string
    location: string
    type: string
  } | null
  full_name: string
  email: string
  phone: string | null
  location: string | null
  cover_letter: string | null
  resume_url: string | null
  has_resume_file: boolean
  resume_filename: string | null
  status: ApplicationStatus
  admin_notes: string | null
  created_at: string | null
  updated_at: string | null
}

export interface JobApplicationSubmissionPayload {
  job_opening_id: number
  full_name: string
  email: string
  phone: string
  location?: string
  cover_letter?: string
  resume_url?: string
  resume?: File | null
}

export async function submitJobApplication(
  payload: JobApplicationSubmissionPayload
): Promise<{ message: string; reference_code?: string }> {
  const formData = new FormData()
  formData.append('job_opening_id', String(payload.job_opening_id))
  formData.append('full_name', payload.full_name.trim())
  formData.append('email', payload.email.trim())
  formData.append('phone', payload.phone.trim())

  if (payload.location?.trim()) {
    formData.append('location', payload.location.trim())
  }
  if (payload.cover_letter?.trim()) {
    formData.append('cover_letter', payload.cover_letter.trim())
  }
  if (payload.resume_url?.trim()) {
    formData.append('resume_url', payload.resume_url.trim())
  }
  if (payload.resume instanceof File) {
    formData.append('resume', payload.resume)
  }

  return publicFetch<{ message: string; reference_code?: string }>('/applications', {
    method: 'POST',
    body: formData,
  })
}

export async function fetchAdminApplications(filters?: {
  status?: string
  job_opening_id?: number
}): Promise<AdminJobApplication[]> {
  const params = new URLSearchParams()
  if (filters?.status && filters.status !== 'all') {
    params.set('status', filters.status)
  }
  if (filters?.job_opening_id) {
    params.set('job_opening_id', String(filters.job_opening_id))
  }
  const qs = params.toString() ? `?${params.toString()}` : ''
  const res = await adminFetch<{ data?: AdminJobApplication[] }>(`/admin/applications${qs}`)
  return Array.isArray(res?.data) ? res.data : []
}

export async function updateAdminApplication(
  id: number,
  payload: { status?: ApplicationStatus; admin_notes?: string | null }
): Promise<AdminJobApplication> {
  const res = await adminFetch<{ message: string; data: AdminJobApplication }>(
    `/admin/applications/${id}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    }
  )
  return res.data
}

export async function deleteAdminApplication(id: number): Promise<void> {
  await adminFetch<{ message: string }>(`/admin/applications/${id}`, {
    method: 'DELETE',
  })
}

export async function downloadAdminApplicationResume(
  id: number,
  fallbackFilename = 'applicant-resume.pdf'
): Promise<void> {
  const token = getAdminToken()
  const response = await fetch(`${API_BASE_URL}/admin/applications/${id}/resume`, {
    method: 'GET',
    headers: {
      Accept: 'application/octet-stream, application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  })

  if (response.status === 401) {
    adminLogout()
    if (!window.location.pathname.startsWith('/admin/login')) {
      window.location.href = '/admin/login'
    }
    throw new ApiError('Session expired. Please sign in again.', 401)
  }

  if (!response.ok) {
    const json = await response.json().catch(() => ({}))
    throw new ApiError(
      json.message || 'Unable to download resume file.',
      response.status
    )
  }

  const blob = await response.blob()
  const disposition = response.headers.get('Content-Disposition') || ''
  const match = disposition.match(/filename="?([^"]+)"?/i)
  const filename = match?.[1] || fallbackFilename

  const url = window.URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.URL.revokeObjectURL(url)
}

/* ─── Guest & Admin Feedback Contracts & Endpoints ───────── */

export type FeedbackStatus = 'pending' | 'approved' | 'rejected'
export type FeedbackSource = 'visitor' | 'admin'

export interface PublicFeedbackItem {
  id: number
  name: string
  position: string | null
  hotel_visited: string | null
  category: string | null
  message: string
  rating: number | null
  rating_label: string | null
  visit_period: string | null
  avatar_url: string | null
  created_at: string | null
}

export interface AdminFeedbackItem extends PublicFeedbackItem {
  email: string | null
  is_confidential: boolean
  source: FeedbackSource
  status: FeedbackStatus
  is_published: boolean
  updated_at?: string | null
}

export interface GuestFeedbackPayload {
  hotel_visited?: string | null
  category?: string | null
  name: string
  position?: string | null
  email: string
  message: string
  rating?: number | null
  rating_label?: string | null
  visit_period?: string | null
  is_confidential?: boolean
}

export interface AdminFeedbackPayload {
  hotel_visited?: string | null
  category?: string | null
  name: string
  position?: string | null
  email?: string | null
  message: string
  rating?: number | null
  rating_label?: string | null
  visit_period?: string | null
  avatar_url?: string | null
  is_confidential?: boolean
  status?: FeedbackStatus
  is_published?: boolean
}

export async function fetchPublicFeedback(): Promise<PublicFeedbackItem[]> {
  const res = await publicFetch<{ data?: PublicFeedbackItem[] } | PublicFeedbackItem[]>(
    '/feedback'
  )
  return Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : []
}

export async function submitGuestFeedback(
  payload: GuestFeedbackPayload
): Promise<{ message: string; reference_code?: string }> {
  return publicFetch<{ message: string; reference_code?: string }>('/feedback', {
    method: 'POST',
    body: JSON.stringify(payload),
    headers: {
      'Content-Type': 'application/json',
    },
  })
}

export async function fetchAdminFeedback(filters?: {
  source?: string
  status?: string
}): Promise<AdminFeedbackItem[]> {
  const params = new URLSearchParams()
  if (filters?.source && filters.source !== 'all') {
    params.set('source', filters.source)
  }
  if (filters?.status && filters.status !== 'all') {
    params.set('status', filters.status)
  }
  const qs = params.toString() ? `?${params.toString()}` : ''
  const res = await adminFetch<{ data?: AdminFeedbackItem[] }>(`/admin/feedback${qs}`)
  return Array.isArray(res?.data) ? res.data : []
}

export async function createAdminFeedback(
  payload: AdminFeedbackPayload
): Promise<AdminFeedbackItem> {
  const res = await adminFetch<{ message: string; data: AdminFeedbackItem }>('/admin/feedback', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
  return res.data
}

export async function updateAdminFeedback(
  id: number,
  payload: Partial<AdminFeedbackPayload>
): Promise<AdminFeedbackItem> {
  const res = await adminFetch<{ message: string; data: AdminFeedbackItem }>(
    `/admin/feedback/${id}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    }
  )
  return res.data
}

export async function deleteAdminFeedback(id: number): Promise<void> {
  await adminFetch<{ message: string }>(`/admin/feedback/${id}`, {
    method: 'DELETE',
  })
}

