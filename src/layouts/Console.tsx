import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Blobs, Brand, LangToggle } from '../components/ui'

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
  gear: <I d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />,
  out: <I d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />,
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
const chev = <svg className="chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>

type Item = { to: string; label: string; icon: ReactNode }
type Group = { key: string; label: string; icon: ReactNode; items: Item[] }

/** One top-bar entry that opens a list of pages (Places, Teaching content, Settings). */
function Dropdown({ g, open, setOpen }: { g: Group; open: boolean; setOpen: (k: string | null) => void }) {
  const loc = useLocation()
  const here = g.items.some((i) => loc.pathname.startsWith(i.to))
  return (
    <div className={`dd${open ? ' open' : ''}`} onMouseLeave={() => open && setOpen(null)}>
      <button type="button" className={`tn${here ? ' active' : ''}`} aria-haspopup="menu" aria-expanded={open}
        onClick={() => setOpen(open ? null : g.key)}>
        {g.icon}<span>{g.label}</span>{chev}
      </button>
      {open && (
        <div className="dd-list" role="menu">
          {g.items.map((i) => <NavLink key={i.to} to={i.to} role="menuitem" onClick={() => setOpen(null)}>{i.icon}{i.label}</NavLink>)}
        </div>
      )}
    </div>
  )
}

/** Admin panel for the super admin, officers and principals: menu across the top, with dropdowns. */
export default function Console() {
  const { t, i18n } = useTranslation()
  const { user, logout } = useAuth()
  const [drawer, setDrawer] = useState(false)
  const [dd, setDd] = useState<string | null>(null)
  const loc = useLocation()
  const nav = useNavigate()
  const bar = useRef<HTMLElement>(null)

  // close an open dropdown on outside click / Escape / page change
  useEffect(() => { setDd(null); setDrawer(false) }, [loc.pathname])
  useEffect(() => {
    if (!dd) return
    const out = (e: MouseEvent) => { if (bar.current && !bar.current.contains(e.target as Node)) setDd(null) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setDd(null) }
    document.addEventListener('mousedown', out)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('mousedown', out); document.removeEventListener('keydown', esc) }
  }, [dd])

  if (!user) return null
  const isSuper = user.role === 'superadmin'
  const isPrincipal = user.role === 'principal'
  const place = user.school_name ?? user.cluster_name ?? user.block_name ?? user.district_name ?? user.state_name
  const now = new Date()
  const today = `${now.toLocaleDateString(i18n.language === 'hi' ? 'hi-IN' : 'en-IN', { weekday: 'long' })}, ${pad(now.getDate())}-${pad(now.getMonth() + 1)}-${now.getFullYear()}`
  const signOut = () => void logout().then(() => nav('/login', { replace: true }))

  const m = (k: string, label = `nav.${k.replace('-', '_')}`): Item => ({ to: `/console/masters/${k}`, label: t(label), icon: MASTER_ICON[k] })
  const top: Item[] = [
    { to: '/console/reports', label: t('nav.dashboard'), icon: ICONS.reports },
    { to: '/console/users', label: t('nav.users'), icon: ICONS.users },
    ...(isPrincipal ? [m('schools', 'levels.school')] : []),
  ]
  const groups: Group[] = [
    ...(!isPrincipal ? [{ key: 'places', label: t('nav.places'), icon: ICONS.map, items: ['states', 'districts', 'blocks', 'clusters', 'schools'].map((k) => m(k)) }] : []),
    ...(isSuper ? [{ key: 'content', label: t('content.title'), icon: ICONS.book, items: CONTENT_NAV.map(([k, label, icon]) => ({ to: `/console/content/${k}`, label: t(label), icon })) }] : []),
    { key: 'settings', label: t('nav.settings'), icon: ICONS.gear, items: [
      ...(isSuper ? ['programmes', 'subjects', 'academic-years'].map((k) => m(k)) : []),
      { to: '/console/account', label: t('nav.account'), icon: ICONS.key },
    ] },
  ]

  return (
    <div className="console top">
      <Blobs />
      <header className="topnav" ref={bar}>
        <button className="menu" aria-label="Menu" onClick={() => setDrawer(true)}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        </button>
        <Brand small />
        <nav className="tnav" aria-label="Main">
          {top.map((i) => <NavLink key={i.to} to={i.to} className="tn">{i.icon}<span>{i.label}</span></NavLink>)}
          {groups.map((g) => <Dropdown key={g.key} g={g} open={dd === g.key} setOpen={setDd} />)}
        </nav>
        <span className="sp" />
        <LangToggle />
        <div className={`dd me${dd === 'me' ? ' open' : ''}`}>
          <button type="button" className="mebtn" aria-haspopup="menu" aria-expanded={dd === 'me'} onClick={() => setDd(dd === 'me' ? null : 'me')}>
            <i>{user.name.trim().charAt(0).toUpperCase()}</i>
            <span><b>{user.name}</b><small>{t(`roles.${user.role}`)}</small></span>{chev}
          </button>
          {dd === 'me' && (
            <div className="dd-list right" role="menu">
              <div className="who"><b>{user.name}</b><small>{t(`roles.${user.role}`)}{place ? ` · ${place}` : ''}</small><small>{user.mobile}</small></div>
              <NavLink to="/console/account" role="menuitem">{ICONS.key}{t('nav.account')}</NavLink>
              <button type="button" role="menuitem" className="danger" onClick={signOut}>{ICONS.out}{t('auth.sign_out')}</button>
            </div>
          )}
        </div>
      </header>

      {/* phones: the same menu as a drawer */}
      <div className={`scrim${drawer ? ' open' : ''}`} onClick={() => setDrawer(false)} />
      <aside className={`drawer${drawer ? ' open' : ''}`} aria-label="Menu">
        <div className="drawer-head"><Brand small /><button className="btn ghost small icon" aria-label="Close" onClick={() => setDrawer(false)}>✕</button></div>
        {top.map((i) => <NavLink key={i.to} to={i.to}>{i.icon}{i.label}</NavLink>)}
        {groups.map((g) => (
          <div key={g.key} className="dgrp">
            <div className="dgrp-h">{g.label}</div>
            {g.items.map((i) => <NavLink key={i.to} to={i.to}>{i.icon}{i.label}</NavLink>)}
          </div>
        ))}
        <div className="drawer-me"><b>{user.name}</b><small>{t(`roles.${user.role}`)}{place ? ` · ${place}` : ''}</small>
          <button className="btn ghost small" onClick={signOut}>{t('auth.sign_out')}</button></div>
      </aside>

      <div className="greet">
        <small>{today}</small>
        <b>{t('common.hello', { name: user.name.split(' ')[0] })}</b>
      </div>
      <main className="content" key={loc.pathname}>
        <Outlet />
      </main>
    </div>
  )
}
