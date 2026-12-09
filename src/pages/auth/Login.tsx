import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ApiError } from '../../api/client'
import { homeFor, useAuth } from '../../auth/AuthContext'
import { Input, Password, TinaToto } from '../../components/ui'
import AuthShell from './AuthShell'

export default function Login() {
  const { t } = useTranslation()
  const { login } = useAuth()
  const nav = useNavigate()
  const loc = useLocation() as { state?: { from?: string; notice?: string } }
  const [mobile, setMobile] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setErr(null)
    setBusy(true)
    try {
      const u = await login(mobile, password)
      nav(loc.state?.from && loc.state.from !== '/' ? loc.state.from : homeFor(u.role), { replace: true })
    } catch (x) {
      setErr(x instanceof ApiError ? x.message : String(x))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell bubble={<TinaToto>{t('auth.bubble')}</TinaToto>}>
      {loc.state?.notice && <div className="alert ok">{loc.state.notice}</div>}
      <form onSubmit={submit} style={{ display: 'grid', gap: 14 }} noValidate>
        <Input label={t('auth.mobile')} value={mobile} onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
          inputMode="numeric" autoComplete="username" placeholder="98XXXXXXXX" hint={t('auth.username_hint')} required />
        <Password label={t('auth.password')} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        {err && <div className="alert err" role="alert">{err}</div>}
        <button className="btn block lg" disabled={busy || mobile.length !== 10 || !password}>{busy ? t('auth.signing_in') : t('auth.sign_in')}</button>
      </form>
      <Link to="/forgot-password" state={{ mobile }} style={{ justifySelf: 'start', fontWeight: 600 }}>{t('auth.forgot')}</Link>
    </AuthShell>
  )
}
