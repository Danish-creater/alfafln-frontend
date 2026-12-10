import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Blobs, Brand, LangToggle } from '../components/ui'

const MASTERS = ['states', 'districts', 'blocks', 'clusters', 'schools', 'programmes', 'subjects', 'academic-years'] as const

/** Line icons in the prototype's style (1.8 stroke, rounded). */
const I = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
)
const ICONS: Record<string, ReactNode> = {
  reports: <I d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  users: <I d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" />,
  map: <I d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14" />,
  school: <I d="M3 10 12 4l9 6M5 10v10h14V10M10 20v-5h4v5" />,
  list: <I d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />,
  key: <I d="M15 7a4 4 0 1 1-3.9 5H3v4h3v-2h2v2h3.1A4 4 0 0 1 15 7z" />,
  book: <I d="M2 4h7a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H2zM22 4h-7a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h8z" />,
  game: <I d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.3 9.3a2.8 2.8 0 1 1 3.9 2.6c-.8.4-1.2 1-1.2 1.8v.5M12 17.2h.01" />,
  house: <I d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  chat: <I d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />,
}
/** Teaching content the super admin edits (docs/06-content-migration.md). */
const CONTENT_NAV: [string, string, ReactNode][] = [
  ['books', 'content.books', ICONS.book], ['levels', 'content.levels', ICONS.list], ['page-notes', 'content.page_notes', ICONS.list],
  ['activities', 'content.activities', ICONS.list], ['demo-lines', 'content.demo_lines', ICONS.chat], ['games', 'content.games', ICONS.game],
  ['quiz-sets', 'content.quiz_sets', ICONS.game], ['house-parts', 'content.house', ICONS.house], ['lines', 'content.lines', ICONS.chat],
]
const MASTER_ICON: Record<string, ReactNode> = {
  states: ICONS.map, districts: ICONS.map, blocks: ICONS.map, clusters: ICONS.map, schools: ICONS.school,
  programmes: ICONS.list, subjects: ICONS.list, 'academic-years': ICONS.list,
}

const pad = (n: number) => String(n).padStart(2, '0')

/** Side rail for superadmin, officers and principals. */
export default function Console() {
  const { t, i18n } = useTranslation()
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  const nav = useNavigate()
  if (!user) return null
  const isSuper = user.role === 'superadmin'
  const isPrincipal = user.role === 'principal'
  const place = user.school_name ?? user.cluster_name ?? user.block_name ?? user.district_name ?? user.state_name
  const now = new Date()
  const today = `${now.toLocaleDateString(i18n.language === 'hi' ? 'hi-IN' : 'en-IN', { weekday: 'long' })}, ${pad(now.getDate())}-${pad(now.getMonth() + 1)}-${now.getFullYear()}`

  const close = () => setOpen(false)
  return (
    <div className="console">
      <Blobs />
      <div className={`scrim${open ? ' open' : ''}`} onClick={close} />
      <nav className={`side${open ? ' open' : ''}`} aria-label="Main" onClick={(e) => (e.target as HTMLElement).closest('a') && close()}>
        <Brand small />
        <NavLink to="/console/reports">{ICONS.reports}{t('nav.dashboard')}</NavLink>
        <NavLink to="/console/users">{ICONS.users}{t('nav.users')}</NavLink>
        {!isPrincipal && <>
          <div className="grp">{t('nav.masters')}</div>
          {MASTERS.filter((m) => isSuper || ['states', 'districts', 'blocks', 'clusters', 'schools'].includes(m)).map((m) => (
            <NavLink key={m} to={`/console/masters/${m}`}>{MASTER_ICON[m]}{t(`nav.${m.replace('-', '_')}`)}</NavLink>
          ))}
        </>}
        {isPrincipal && <NavLink to="/console/masters/schools">{ICONS.school}{t('levels.school')}</NavLink>}
        {isSuper && <>
          <div className="grp">{t('content.title')}</div>
          {CONTENT_NAV.map(([k, label, icon]) => <NavLink key={k} to={`/console/content/${k}`}>{icon}{t(label)}</NavLink>)}
        </>}
        <div className="grp" />
        <NavLink to="/console/account">{ICONS.key}{t('nav.account')}</NavLink>
        <div className="me">
          <b>{user.name}</b>
          <span>{t(`roles.${user.role}`)}{place ? ` · ${place}` : ''}</span>
        </div>
      </nav>
      <div className="main">
        <header className="topbar">
          <button className="menu" aria-label="Menu" onClick={() => setOpen(true)}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          </button>
          <div className="hi">
            <small>{today}</small>
            <b>{t('common.hello', { name: user.name.split(' ')[0] })}</b>
          </div>
          <span className="sp" />
          <LangToggle />
          <button className="btn ghost small" onClick={() => void logout().then(() => nav('/login', { replace: true }))}>{t('auth.sign_out')}</button>
        </header>
        <main className="content" key={loc.pathname}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
