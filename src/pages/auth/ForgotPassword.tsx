import { useEffect, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { api, ApiError } from '../../api/client'
import { Input, Password, TinaToto } from '../../components/ui'
import AuthShell from './AuthShell'

type Sent = { sent: boolean; expires_in: number; resend_after: number; debug_otp?: string }

/** Forgot password: mobile → OTP by SMS (MSG91) → new password. */
export default function ForgotPassword() {
  const { t } = useTranslation()
  const nav = useNavigate()
  const loc = useLocation() as { state?: { mobile?: string } }
  const [step, setStep] = useState<1 | 2>(1)
  const [mobile, setMobile] = useState(loc.state?.mobile ?? '')
  const [otp, setOtp] = useState('')
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [debugOtp, setDebugOtp] = useState<string | null>(null)
  const [wait, setWait] = useState(0)
  const [err, setErr] = useState<string | null>(null)
  const [fields, setFields] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (wait <= 0) return
    const id = setTimeout(() => setWait((w) => w - 1), 1000)
    return () => clearTimeout(id)
  }, [wait])

  async function send(e?: FormEvent) {
    e?.preventDefault()
    setErr(null)
    setBusy(true)
    try {
      const r = await api.post<Sent>('/auth/forgot-password', { mobile }, false)
      setDebugOtp(r.debug_otp ?? null)
      setWait(r.resend_after)
      setStep(2)
    } catch (x) {
      setErr(x instanceof ApiError ? x.message : String(x))
    } finally {
      setBusy(false)
    }
  }

  async function reset(e: FormEvent) {
    e.preventDefault()
    setErr(null)
    setFields({})
    if (pw.length < 6) return setFields({ password: t('auth.min6') })
    if (pw !== pw2) return setFields({ password2: t('auth.mismatch') })
    setBusy(true)
    try {
      await api.post('/auth/reset-password', { mobile, otp, password: pw }, false)
      nav('/login', { replace: true, state: { notice: t('auth.reset_done') } })
    } catch (x) {
      if (x instanceof ApiError) {
        setErr(x.message)
        setFields(x.fields)
      } else setErr(String(x))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell bubble={<TinaToto>{t('auth.forgot_lead')}</TinaToto>}>
      <h2>{t('auth.forgot_title')}</h2>
      {step === 1 ? (
        <form onSubmit={send} style={{ display: 'grid', gap: 14 }} noValidate>
          <Input label={t('auth.mobile')} value={mobile} onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))} inputMode="numeric" autoComplete="username" />
          {err && <div className="alert err" role="alert">{err}</div>}
          <button className="btn block lg" disabled={busy || mobile.length !== 10}>{t('auth.send_otp')}</button>
        </form>
      ) : (
        <form onSubmit={reset} style={{ display: 'grid', gap: 14 }} noValidate>
          <div className="alert ok">{t('auth.otp_sent', { mobile: '+91 ' + mobile })}</div>
          {debugOtp && <div className="alert info">{t('auth.debug_otp', { otp: debugOtp })}</div>}
          <Input label={t('auth.otp')} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" error={fields.otp} />
          <Password label={t('auth.new_password')} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" error={fields.password} hint={t('auth.min6')} />
          <Password label={t('auth.confirm_password')} value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" error={fields.password2} />
          {err && <div className="alert err" role="alert">{err}</div>}
          <button className="btn block lg" disabled={busy || otp.length < 6 || !pw}>{t('auth.reset')}</button>
          <button type="button" className="linkbtn" disabled={wait > 0 || busy} onClick={() => send()} style={{ justifySelf: 'start' }}>
            {wait > 0 ? t('auth.resend_in', { s: wait }) : t('auth.resend')}
          </button>
        </form>
      )}
      <Link to="/login" style={{ justifySelf: 'start', fontWeight: 600 }}>{t('auth.back_to_login')}</Link>
    </AuthShell>
  )
}
