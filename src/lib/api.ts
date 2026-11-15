const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1'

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
    adminLogout()
    if (!window.location.pathname.startsWith('/admin/login')) {
      window.location.href = '/admin/login'
    }
    throw new ApiError('Session expired. Please sign in again.', 401)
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

function sanitizeNewsPayload(payload: NewsArticlePayload): NewsArticlePayload {
  return {
    title: payload.title.trim(),
    category: payload.category.trim(),
    excerpt: payload.excerpt?.trim() ? payload.excerpt.trim() : null,
    content: payload.content?.trim() ? payload.content.trim() : null,
    image_url: payload.image_url?.trim() ? payload.image_url.trim() : null,
    date_string: payload.date_string?.trim() ? payload.date_string.trim() : null,
    is_published: Boolean(payload.is_published),
  }
}

export async function fetchAdminNews(): Promise<AdminNewsArticle[]> {
  const res = await adminFetch<{ data: AdminNewsArticle[] }>('/admin/news')
  return res.data ?? []
}

export async function fetchAdminNewsItem(id: number): Promise<AdminNewsArticle> {
  const res = await adminFetch<{ data: AdminNewsArticle }>(`/admin/news/${id}`)
  return res.data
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
  return res.data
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
  return res.data
}

export async function deleteAdminNews(id: number): Promise<void> {
  await adminFetch<{ message: string }>(`/admin/news/${id}`, {
    method: 'DELETE',
  })
}