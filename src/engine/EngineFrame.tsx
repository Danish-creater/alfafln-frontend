import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, type Tokens } from '../api/client'
import { CONSOLE_ROLES } from '../api/types'
import type { User } from '../api/types'
import { homeFor, useAuth } from '../auth/AuthContext'
import { setLang } from '../i18n'
import i18n from '../i18n'

/**
 * Runs the ALfA prototype (public/proto/engine.html, built by tools/proto/build_engine.py) full screen,
 * so teachers and children see exactly the prototype's screens, colours and animations.
 * The engine's storage is backed by the API per signed-in user (GET/PUT /me/app-state).
 * See docs/08-teaching-engine.md.
 */
type Mode = 'auth' | 'teacher' | 'student'
type Boot = Record<string, unknown> & { mode: Mode; state: Record<string, string>; start: string }
declare global {
  interface Window { __ALFA_BOOT?: Boot }
}

const today = () => new Date().toDateString()

/** The prototype's teacher profile, filled from the account; classes are kept from the engine's own saves. */
function profileFor(u: User, saved: string | undefined) {
  let prev: { cls?: unknown[] } | null = null
  try { prev = saved ? JSON.parse(saved) : null } catch { prev = null }
  return JSON.stringify({
    ...(prev ?? {}),
    name: u.name,
    mobile: u.mobile,
    email: u.email ?? '',
    school: { name: u.school_name ?? '', udise: u.udise_code ?? '', d: u.district_name ?? '', b: u.block_name ?? '', kids: 0 },
    cls: Array.isArray(prev?.cls) && prev!.cls.length ? prev!.cls : [1, 2, 3].map((c) => ({ c, s: 'A', sub: ['all'] })),
  })
}

type DbKid = { uid: string; name: string; name_en: string | null; cls: number; sec: string; mobile: string | null }
type EngineKid = Record<string, unknown> & { uid?: string }

/**
 * The database is the source of truth for which children a teacher has; the engine keeps its own
 * per-child practice details. Children saved in the API but missing locally are added with zero
 * progress; local ones the API no longer has (removed elsewhere) are dropped.
 */
function mergeKids(saved: string | undefined, db: DbKid[]): string {
  let local: EngineKid[] = []
  try { local = saved ? JSON.parse(saved) : [] } catch { local = [] }
  const byUid = new Map(local.filter((k) => k.uid).map((k) => [k.uid as string, k]))
  return JSON.stringify(db.map((d) => {
    const k = byUid.get(d.uid)
    const base = { uid: d.uid, n: [d.name, d.name_en || d.name], cls: d.cls, sec: d.sec, pm: d.mobile ?? '' }
    return k ? { ...k, ...base } : { ...base, z: 0, days: [0, 0, 0, 0, 0, 0, 0], d: 0, today: 1, games: [], lv: { hin: 1, num: 1, eng: 1 }, q: { hin: 0, num: 0, eng: 0 } }
  }))
}

/**
 * A new teacher's starting values. Without them the prototype seeds its demo story
 * (3/9 steps, 110 points, levels 1–4 taught, 36 sample children).
 */
function freshTeacher(): Record<string, string> {
  const none = (n: number) => ({ t: Array(n).fill(false), s: Array(n).fill(false), q: Array(n).fill(false) })
  return {
    alfa27_seed: '1', alfa27_gpseed: '1', alfa27_gp: '[]',
    alfa21_done: JSON.stringify({ hin: 0, num: 0, eng: 0 }),
    alfa26_lv: JSON.stringify({ hin: none(8), num: none(8), eng: none(6) }),
  }
}

export default function EngineFrame({ mode }: { mode: Mode }) {
  const { user, login, logout, adoptTokens } = useAuth()
  const nav = useNavigate()
  const [ready, setReady] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const queue = useRef<{ set: Record<string, string>; del: Set<string> }>({ set: {}, del: new Set() })
  const timer = useRef<number | null>(null)
  const kidsTimer = useRef<number | null>(null)
  const evTimer = useRef<number | null>(null)

  useEffect(() => {
    let live = true
    const flush = (keepalive = false) => {
      const q = queue.current
      if (!Object.keys(q.set).length && !q.del.size) return
      const body = { set: q.set, del: [...q.del] }
      queue.current = { set: {}, del: new Set() }
      api.put('/me/app-state', body).catch(() => {
        // offline or server busy: put the changes back and try again shortly
        queue.current.set = { ...body.set, ...queue.current.set }
        body.del.forEach((k) => queue.current.del.add(k))
        if (!keepalive) schedule(5000)
      })
    }
    const schedule = (ms = 1200) => {
      if (timer.current) clearTimeout(timer.current)
      timer.current = window.setTimeout(() => flush(), ms)
    }
    // events (practice rounds, quizzes, lesson steps, send home): kept in this browser until the API has them
    const EVQ = 'alfa_evq_' + (user?.id ?? 0)
    const readQ = (): unknown[] => { try { return JSON.parse(localStorage.getItem(EVQ) || '[]') } catch { return [] } }
    const writeQ = (q: unknown[]) => { try { localStorage.setItem(EVQ, JSON.stringify(q.slice(-500))) } catch { /* storage full or blocked */ } }
    const sendEvents = () => {
      const q = readQ()
      if (!q.length) return
      const batch = q.slice(0, 50)
      api.post('/me/events', { events: batch })
        .then(() => { writeQ(readQ().slice(batch.length)); if (q.length > batch.length) scheduleEvents(300) })
        .catch(() => scheduleEvents(15000))
    }
    const scheduleEvents = (ms = 1500) => {
      if (evTimer.current) clearTimeout(evTimer.current)
      evTimer.current = window.setTimeout(sendEvents, ms)
    }
    const signOut = () => {
      flush(true)
      sendEvents()
      void logout().then(() => nav('/login', { replace: true }))
    }
    const base = {
      onLang: (l: string) => { if (l !== i18n.language && (l === 'hi' || l === 'en')) setLang(l) },
      logout: signOut,
      save: (k: string, v: string | null) => {
        if (mode === 'auth') return
        if (v === null) { queue.current.del.add(k); delete queue.current.set[k] } else { queue.current.set[k] = v; queue.current.del.delete(k) }
        schedule()
      },
    }

    ;(async () => {
      try {
        let boot: Boot
        if (mode === 'auth') {
          boot = {
            ...base, mode, start: 'login', state: { alfa2_lang: i18n.language },
            login: async (m: string, p: string) => { const u = await login(m, p); nav(homeFor(u.role), { replace: true }) },
            forgot: (m: string) => api.post('/auth/forgot-password', { mobile: m }, false),
            reset: (m: string, otp: string, p: string) => api.post('/auth/reset-password', { mobile: m, otp, password: p }, false),
          }
        } else {
          if (!user) return
          const [state, content] = await Promise.all([
            api.get<Record<string, string>>('/me/app-state'),
            // the teaching content the admin edits; without it the engine uses its built-in copy
            api.get<Record<string, unknown>>('/content').catch(() => null),
          ])
          state.alfa2_lang = state.alfa2_lang ?? i18n.language
          // every account sees the prototype's screens, starting at zero rather than the demo story
          state.alfa26_prof = profileFor(user, state.alfa26_prof)
          // (accounts other than teachers may still hold demo values from before v0.3.3: reset them once)
          if (!state.alfa27_seed || (!state.alfa_fresh && user.role !== 'teacher')) Object.assign(state, freshTeacher())
          state.alfa_fresh = '1'
          const dbKids: DbKid[] = mode === 'student'
            ? (user.children ?? []).map((c) => ({ uid: c.uuid, name: c.name, name_en: c.name, cls: 1, sec: 'A', mobile: user.mobile }))
            : await api.get<DbKid[]>('/me/kids')
          state.alfa26_kids = mergeKids(state.alfa26_kids, dbKids)
          const start = mode === 'student' ? 'games' // overrides.js then shows the pick-your-child screen
            : !state.alfa26_intro ? 'intro'
            : state.alfa23_wel !== today() ? 'welcome' : 'home'
          boot = {
            ...base, mode, state, start, content,
            user, children: user.children ?? [],
            event: (e: Record<string, unknown>) => { writeQ([...readQ(), e]); scheduleEvents() },
            console: CONSOLE_ROLES.includes(user.role),
            openConsole: () => { flush(true); nav('/console') },
            // only teachers and principals add children (they belong to a school)
            syncKids: !['teacher', 'principal'].includes(user.role) ? () => undefined : (kids: unknown[]) => {
              if (kidsTimer.current) clearTimeout(kidsTimer.current)
              kidsTimer.current = window.setTimeout(() => { api.put('/me/kids', { kids }).catch(() => undefined) }, 1500)
            },
            adoptTokens: (t: Tokens) => adoptTokens(t),
          }
        }
        if (!live) return
        // make sure the starting values are stored too, not only shown
        if (mode !== 'auth') for (const k of ['alfa26_prof', 'alfa_fresh', ...Object.keys(freshTeacher())]) if (boot.state[k] != null) queue.current.set[k] = boot.state[k]
        window.__ALFA_BOOT = boot
        if (mode !== 'auth') scheduleEvents(2000) // anything left from last time
        setReady(true)
      } catch (e) {
        if (live) setErr(e instanceof Error ? e.message : String(e))
      }
    })()

    const onHide = () => { flush(true); if (mode !== 'auth') sendEvents() }
    window.addEventListener('pagehide', onHide)
    return () => {
      live = false
      window.removeEventListener('pagehide', onHide)
      flush(true)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, user?.id])

  if (err) return <div className="empty"><div className="alert err">{err}</div><button className="btn" onClick={() => location.reload()}>Retry</button></div>
  if (!ready) return <div className="engine-wait" aria-busy="true"><span className="tile">ALfA</span></div>
  return <iframe className="engine" title="ALfA" src="/proto/engine.html" allow="microphone; camera; autoplay; fullscreen" />
}
