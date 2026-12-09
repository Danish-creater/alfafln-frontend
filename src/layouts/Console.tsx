import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { LangToggle, Logo } from '../components/ui'

const MASTERS = ['states', 'districts', 'blocks', 'clusters', 'schools', 'programmes', 'subjects', 'academic-years'] as const

/** Side navigation for superadmin, officers and principals. */
export default function Console() {
  const { t } = useTranslation()
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  const nav = useNavigate()
  if (!user) return null
  const isSuper = user.role === 'superadmin'
  const isPrincipal = user.role === 'principal'
  const place = user.school_name ?? user.cluster_name ?? user.block_name ?? user.district_name ?? user.state_name

  const close = () => setOpen(false)
  return (
    <div className="console">
      <div className={`scrim${open ? ' open' : ''}`} onClick={close} />
      <nav className={`side${open ? ' open' : ''}`} aria-label="Main" onClick={(e) => (e.target as HTMLElement).closest('a') && close()}>
        <span className="brand"><Logo /> ALfA FLN</span>
        <NavLink to="/console/reports">📊 {t('nav.dashboard')}</NavLink>
        <NavLink to="/console/users">👥 {t('nav.users')}</NavLink>
        {!isPrincipal && <>
          <div className="grp">{t('nav.masters')}</div>
          {MASTERS.filter((m) => isSuper || ['states', 'districts', 'blocks', 'clusters', 'schools'].includes(m)).map((m) => (
            <NavLink key={m} to={`/console/masters/${m}`}>{t(`nav.${m.replace('-', '_')}`)}</NavLink>
          ))}
        </>}
        {isPrincipal && <NavLink to="/console/masters/schools">🏫 {t('levels.school')}</NavLink>}
        <div className="grp" />
        <NavLink to="/console/account">🔑 {t('nav.account')}</NavLink>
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
