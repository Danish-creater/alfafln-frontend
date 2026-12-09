/**
 * Thin fetch wrapper for the ALfA API.
 * Envelope: { data, meta, error }. Access token in memory + localStorage, refreshed automatically once on 401.
 */
export const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ?? '/api/v1'

const KEY = 'alfafln.auth'

export type Tokens = { access_token: string; refresh_token: string; expires_in: number }

export class ApiError extends Error {
  code: string
  status: number
  fields: Record<string, string>
  constructor(code: string, message: string, status: number, fields: Record<string, string> = {}) {
    super(message)
    this.code = code
    this.status = status
    this.fields = fields
  }
}

export type Page<T> = { data: T[]; meta: { page: number; per_page: number; total: number; [k: string]: unknown } }

let tokens: Tokens | null = (() => {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Tokens) : null
  } catch {
    return null
  }
})()

let onSignedOut: (() => void) | null = null
export function setSignedOutHandler(fn: () => void) {
  onSignedOut = fn
}

export function saveTokens(t: Tokens | null) {
  tokens = t
  try {
    if (t) localStorage.setItem(KEY, JSON.stringify(t))
    else localStorage.removeItem(KEY)
  } catch {
    /* private mode: keep in memory only */
  }
}

export const hasSession = () => tokens !== null
export const refreshToken = () => tokens?.refresh_token ?? null

let refreshing: Promise<boolean> | null = null
async function tryRefresh(): Promise<boolean> {
  if (!tokens?.refresh_token) return false
  refreshing ??= (async () => {
    try {
      const r = await fetch(`${API_BASE}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ refresh_token: tokens!.refresh_token }),
      })
      if (!r.ok) return false
      const j = await r.json()
      saveTokens({ access_token: j.data.access_token, refresh_token: j.data.refresh_token, expires_in: j.data.expires_in })
      return true
    } catch {
      return false
    } finally {
      setTimeout(() => (refreshing = null), 0)
    }
  })()
  return refreshing
}

type Opts = { method?: string; body?: unknown; query?: Record<string, string | number | undefined | null>; auth?: boolean }

async function raw<T>(path: string, opts: Opts = {}, retried = false): Promise<{ data: T; meta: Record<string, unknown> }> {
  const qs = opts.query
    ? '?' +
      Object.entries(opts.query)
        .filter(([, v]) => v !== undefined && v !== null && v !== '')
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
        .join('&')
    : ''
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json'
  if (opts.auth !== false && tokens) headers.Authorization = `Bearer ${tokens.access_token}`

  let r: Response
  try {
    r = await fetch(`${API_BASE}${path}${qs === '?' ? '' : qs}`, {
      method: opts.method ?? 'GET',
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    })
  } catch {
    throw new ApiError('NETWORK', 'No connection to the server. Check the internet and try again.', 0)
  }

  if (r.status === 401 && opts.auth !== false && !retried && tokens) {
    if (await tryRefresh()) return raw<T>(path, opts, true)
    saveTokens(null)
    onSignedOut?.()
  }

  let j: { data: T; meta?: Record<string, unknown>; error?: { code: string; message: string; fields?: Record<string, string> } }
  try {
    j = await r.json()
  } catch {
    throw new ApiError('BAD_RESPONSE', `Server error (${r.status})`, r.status)
  }
  if (!r.ok || j.error) {
    const e = j.error ?? { code: 'HTTP_' + r.status, message: `Server error (${r.status})` }
    throw new ApiError(e.code, e.message, r.status, (e.fields as Record<string, string>) ?? {})
  }
  return { data: j.data, meta: j.meta ?? {} }
}

export const api = {
  get: <T>(path: string, query?: Opts['query']) => raw<T>(path, { query }).then((r) => r.data),
  page: <T>(path: string, query?: Opts['query']) => raw<T[]>(path, { query }) as unknown as Promise<Page<T>>,
  post: <T>(path: string, body?: unknown, auth = true) => raw<T>(path, { method: 'POST', body: body ?? {}, auth }).then((r) => r.data),
  put: <T>(path: string, body: unknown) => raw<T>(path, { method: 'PUT', body }).then((r) => r.data),
  patch: <T>(path: string, body: unknown) => raw<T>(path, { method: 'PATCH', body }).then((r) => r.data),
  del: <T>(path: string, query?: Opts['query']) => raw<T>(path, { method: 'DELETE', query }).then((r) => r.data),
}
