import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, hasSession, refreshToken, saveTokens, setSignedOutHandler, type Tokens } from '../api/client'
import type { User } from '../api/types'
import { setLang } from '../i18n'

type Ctx = {
  user: User | null
  ready: boolean
  login: (mobile: string, password: string) => Promise<User>
  logout: () => Promise<void>
  reload: () => Promise<void>
  adoptTokens: (t: Tokens & { user?: User }) => void
}

const AuthCtx = createContext<Ctx | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(false)

  const reload = useCallback(async () => {
    if (!hasSession()) {
      setUser(null)
      return
    }
    try {
      setUser(await api.get<User>('/me'))
    } catch {
      setUser(null)
    }
  }, [])

  useEffect(() => {
    setSignedOutHandler(() => setUser(null))
    reload().finally(() => setReady(true))
  }, [reload])

  const adoptTokens = useCallback((t: Tokens & { user?: User }) => {
    saveTokens({ access_token: t.access_token, refresh_token: t.refresh_token, expires_in: t.expires_in })
    if (t.user) setUser(t.user)
  }, [])

  const login = useCallback(async (mobile: string, password: string) => {
    const r = await api.post<Tokens & { user: User }>('/auth/login', { mobile, password }, false)
    adoptTokens(r)
    if (r.user.preferred_lang) setLang(r.user.preferred_lang)
    return r.user
  }, [adoptTokens])

  const logout = useCallback(async () => {
    const rt = refreshToken()
    saveTokens(null)
    setUser(null)
    if (rt) await api.post('/auth/logout', { refresh_token: rt }, false).catch(() => undefined)
  }, [])

  const value = useMemo(() => ({ user, ready, login, logout, reload, adoptTokens }), [user, ready, login, logout, reload, adoptTokens])
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}

export function useAuth() {
  const c = useContext(AuthCtx)
  if (!c) throw new Error('useAuth outside AuthProvider')
  return c
}

/** Where each role lands after signing in. */
export function homeFor(role: User['role']): string {
  if (role === 'teacher') return '/teach'
  if (role === 'student') return '/learn'
  return '/console'
}
