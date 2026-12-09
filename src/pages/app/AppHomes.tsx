import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { Blobs, Brand, LangToggle, TinaToto } from '../../components/ui'

function Bar() {
  const { t } = useTranslation()
  const { logout } = useAuth()
  const nav = useNavigate()
  return (
    <header className="topbar">
      <Brand small />
      <span className="sp" />
      <LangToggle />
      <button className="btn ghost small" onClick={() => void logout().then(() => nav('/login', { replace: true }))}>{t('auth.sign_out')}</button>
    </header>
  )
}

/** Teacher landing — the full teaching app (prototype 3.4 port) is built here in Phase 2–5. */
export function TeacherHome() {
  const { t } = useTranslation()
  const { user } = useAuth()
  if (!user) return null
  return (
    <>
      <Blobs />
      <div className="layer">
      <Bar />
      <div className="apphome">
        <div className="hello">
          <h1>{t('teacher.title', { name: user.name.split(' ')[0] })}</h1>
          <p>{t('teacher.school')}: {user.school_name}{user.udise_code ? ` · UDISE ${user.udise_code}` : ''}</p>
        </div>
        <TinaToto>{t('teacher.soon')}</TinaToto>
        <Link className="btn ghost" to="/teach/account">{t('account.change_pw')}</Link>
      </div>
      </div>
    </>
  )
}

/** Family login on the parent's mobile: pick which child is practising. */
export function StudentHome() {
  const { t } = useTranslation()
  const { user } = useAuth()
  if (!user) return null
  const kids = user.children ?? []
  return (
    <>
      <Blobs />
      <div className="layer">
      <Bar />
      <div className="apphome">
        <div className="hello"><h1>{t('student.title')}</h1><p>{user.school_name}</p></div>
        {kids.length ? (
          <div className="kids">{kids.map((k) => <button key={k.uuid} className="kid"><span className="av">{k.name[0]}</span>{k.name}</button>)}</div>
        ) : <div className="alert info">{t('student.none')}</div>}
        <TinaToto>{t('student.soon')}</TinaToto>
      </div>
      </div>
    </>
  )
}
