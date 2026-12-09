import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { api, ApiError, type Tokens } from '../../api/client'
import type { User } from '../../api/types'
import { useAuth } from '../../auth/AuthContext'
import { Input, Password, useToast } from '../../components/ui'

export default function Account() {
  const { t } = useTranslation()
  const { user, adoptTokens, reload } = useAuth()
  const toast = useToast()
  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [cur, setCur] = useState('')
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [errs, setErrs] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  if (!user) return null
  const place = [user.school_name, user.cluster_name, user.block_name, user.district_name, user.state_name].filter(Boolean).join(' · ')

  async function saveProfile(e: FormEvent) {
    e.preventDefault()
    try {
      await api.patch('/me', { name, email })
      await reload()
      toast(t('common.saved'))
    } catch (x) {
      toast(x instanceof ApiError ? x.message : String(x), 'err')
    }
  }

  async function changePw(e: FormEvent) {
    e.preventDefault()
    setErrs({})
    if (pw.length < 6) return setErrs({ password: t('auth.min6') })
    if (pw !== pw2) return setErrs({ password2: t('auth.mismatch') })
    setBusy(true)
    try {
      const r = await api.post<Tokens & { user: User }>('/me/password', { current_password: cur, password: pw })
      adoptTokens(r)
      setCur(''); setPw(''); setPw2('')
      toast(t('account.changed'))
    } catch (x) {
      if (x instanceof ApiError) { setErrs(x.fields); toast(x.message, 'err') }
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div className="ph"><h1>{t('account.title')}</h1></div>
      <div className="grid2" style={{ alignItems: 'start' }}>
        <form className="card pad" onSubmit={saveProfile} style={{ display: 'grid', gap: 14 }}>
          <h2 style={{ margin: 0, fontSize: 19 }}>{t('account.profile')}</h2>
          <div><span className="chip green">{t(`roles.${user.role}`)}</span> {place && <small style={{ color: 'var(--mute)' }}>{place}</small>}</div>
          <Input label={t('auth.mobile')} value={user.mobile} disabled hint={t('auth.username_hint')} />
          <Input label={t('fields.name')} value={name} onChange={(e) => setName(e.target.value)} />
          <Input label={t('fields.email')} type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <button className="btn" style={{ justifySelf: 'start' }}>{t('common.save')}</button>
        </form>
        <form className="card pad" onSubmit={changePw} style={{ display: 'grid', gap: 14 }}>
          <h2 style={{ margin: 0, fontSize: 19 }}>{t('account.change_pw')}</h2>
          {user.default_password && <div className="alert info">{t('users.still_default')}</div>}
          <Password label={t('account.current_pw')} value={cur} onChange={(e) => setCur(e.target.value)} autoComplete="current-password" error={errs.current_password} />
          <Password label={t('auth.new_password')} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" error={errs.password} hint={t('auth.min6')} />
          <Password label={t('auth.confirm_password')} value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" error={errs.password2} />
          <button className="btn" disabled={busy || !cur || !pw} style={{ justifySelf: 'start' }}>{t('account.change_pw')}</button>
        </form>
      </div>
    </>
  )
}
