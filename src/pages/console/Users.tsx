import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { api, ApiError, type Page } from '../../api/client'
import { ROLE_ANCHOR, type Level, type Role, type User } from '../../api/types'
import { useAuth } from '../../auth/AuthContext'
import HierarchyPicker, { type Chain } from '../../components/HierarchyPicker'
import { Confirm, Input, Modal, RowMenu, Select, useToast } from '../../components/ui'
import { fmtDate } from '../../lib/date'
import ImportSchools from './ImportSchools'

type RoleOpt = { role: Role; label: string; anchor: `${Level}_id` | null }
const LEVELS: Level[] = ['state', 'district', 'block', 'cluster', 'school']
const DEFAULT_PW = 'alfafln'

export default function Users() {
  const { t } = useTranslation()
  const { user: me } = useAuth()
  const toast = useToast()
  const [sp, setSp] = useSearchParams()
  const [rows, setRows] = useState<User[]>([])
  const [total, setTotal] = useState(0)
  const [roles, setRoles] = useState<RoleOpt[]>([])
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState<string | null>(null)
  const [q, setQ] = useState(sp.get('q') ?? '')
  const [editing, setEditing] = useState<User | 'new' | null>(null)
  const [ask, setAsk] = useState<{ kind: 'reset' | 'remove' | 'suspend' | 'activate'; u: User } | null>(null)
  const [importing, setImporting] = useState(false)
  const [bulkAsk, setBulkAsk] = useState(false)
  const page = Number(sp.get('page') ?? 1)
  const per = 25
  const chain: Chain = useMemo(() => Object.fromEntries(LEVELS.map((l) => [`${l}_id`, sp.get(`${l}_id`) ? Number(sp.get(`${l}_id`)) : null])), [sp])

  useEffect(() => void api.get<RoleOpt[]>('/users/roles').then(setRoles).catch(() => setRoles([])), [])

  const load = useCallback(async () => {
    setLoading(true)
    setErr(null)
    try {
      const r: Page<User> = await api.page<User>('/users', {
        ...chain, role: sp.get('role') ?? '', q: sp.get('q') ?? '', default_password: sp.get('dp') ?? '', status: sp.get('st') ?? '', page, per_page: per,
      } as Record<string, string | number>)
      setRows(r.data)
      setTotal(r.meta.total)
    } catch (x) {
      setErr(x instanceof ApiError ? x.message : String(x))
    } finally {
      setLoading(false)
    }
  }, [chain, sp, page])
  useEffect(() => void load(), [load])

  useEffect(() => {
    const id = setTimeout(() => { if ((sp.get('q') ?? '') !== q) setParams({ q, page: '' }) }, 350)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q])

  function setParams(p: Record<string, string | number | null | undefined>) {
    const n = new URLSearchParams(sp)
    for (const [k, v] of Object.entries(p)) { if (v === '' || v == null) n.delete(k); else n.set(k, String(v)) }
    setSp(n, { replace: true })
  }

  async function act() {
    if (!ask) return
    const { kind, u } = ask
    setAsk(null)
    try {
      if (kind === 'reset') {
        await api.post(`/users/${u.id}/reset-password`)
        toast(t('users.reset_pw_done', { pw: DEFAULT_PW }))
      } else if (kind === 'remove') {
        await api.del(`/users/${u.id}`)
        toast(t('common.saved'))
      } else {
        await api.put(`/users/${u.id}`, { status: kind === 'suspend' ? 'suspended' : 'active' })
        toast(t('common.saved'))
      }
      void load()
    } catch (x) {
      toast(x instanceof ApiError ? x.message : String(x), 'err')
    }
  }

  // all accounts shown (switched off, one district or school) can be switched on together
  const canBulk = sp.get('st') === 'suspended' && total > 0 && (!!chain.district_id || !!chain.school_id || (me?.role === 'superadmin' && !!chain.state_id))
  async function switchOnAll() {
    setBulkAsk(false)
    try {
      const r = await api.post<{ changed: number }>('/users/bulk-status', { status: 'active', role: sp.get('role') ?? '', ...chain })
      toast(t('users.switch_on_done', { count: r.changed }))
      void load()
    } catch (x) {
      toast(x instanceof ApiError ? x.message : String(x), 'err')
    }
  }

  const pages = Math.max(1, Math.ceil(total / per))
  const cell = (v?: string | null) => v || <span className="dim">—</span>

  return (
    <>
      <div className="ph">
        <div style={{ flex: 1 }}>
          <h1>{t('users.title')}</h1>
          <p>{t('users.default_pw_note', { pw: DEFAULT_PW })}</p>
        </div>
        <div className="ph-acts">
          {me?.role === 'superadmin' && <button className="btn ghost" onClick={() => setImporting(true)}>⇪ {t('users.import')}</button>}
          {roles.length > 0 && <button className="btn" onClick={() => setEditing('new')}>＋ {t('users.add')}</button>}
        </div>
      </div>
      <section className="card">
        <div className="toolbar">
          <Input label={t('common.search')} value={q} onChange={(e) => setQ(e.target.value)} placeholder={`${t('fields.name')} / ${t('auth.mobile')}`} />
          <Select label={t('fields.role')} value={sp.get('role') ?? ''} onChange={(e) => setParams({ role: e.target.value, page: '' })}>
            <option value="">{t('users.filter_role')}</option>
            {roles.map((r) => <option key={r.role} value={r.role}>{t(`roles.${r.role}`)}</option>)}
          </Select>
          <HierarchyPicker deepest="school" value={chain} allLabel skipCluster
            onChange={(c) => setParams({ ...Object.fromEntries(LEVELS.map((l) => [`${l}_id`, c[`${l}_id`] ?? ''])), page: '' })} />
          <Select label={t('users.default_pw')} value={sp.get('dp') ?? ''} onChange={(e) => setParams({ dp: e.target.value, page: '' })}>
            <option value="">{t('common.all')}</option>
            <option value="1">{t('users.still_default')}</option>
          </Select>
          <Select label={t('users.status')} value={sp.get('st') ?? ''} onChange={(e) => setParams({ st: e.target.value, page: '' })}>
            <option value="">{t('common.all')}</option>
            <option value="active">{t('users.switched_on')}</option>
            <option value="suspended">{t('users.switched_off')}</option>
          </Select>
          {sp.get('st') === 'suspended' && total > 0 && (
            <div className="field bulk">
              <span>&nbsp;</span>
              <button className="btn" disabled={!canBulk} title={canBulk ? '' : t('users.pick_district')} onClick={() => setBulkAsk(true)}>{t('users.switch_on_all', { count: total.toLocaleString('en-IN') })}</button>
              {!canBulk && <small className="hint">{t('users.pick_district')}</small>}
            </div>
          )}
        </div>
        {err ? <div className="empty"><div className="alert err">{err}</div></div> : (
          <div className="tblwrap">
            <table className="tbl stack users">
              <thead><tr>
                <th>{t('fields.name')} / {t('auth.mobile')}</th><th>{t('fields.role')}</th>
                <th>{t('levels.state')}</th><th>{t('levels.district')}</th><th>{t('levels.block')}</th><th>{t('levels.cluster')}</th><th>{t('levels.school')}</th>
                <th>{t('fields.last_login')}</th><th className="num">{t('common.actions')}</th>
              </tr></thead>
              <tbody>
                {loading && !rows.length && <tr><td colSpan={10} className="empty">{t('common.loading')}</td></tr>}
                {!loading && !rows.length && <tr><td colSpan={10} className="empty">{t('common.none')}</td></tr>}
                {rows.map((u) => {
                  const self = u.id === me?.id
                  return (
                    <tr key={u.id} style={{ opacity: loading ? 0.6 : 1 }}>
                      <td data-l={t('fields.name')}>
                        <b>{u.name}</b>
                        <small className="mono">{u.mobile}</small>
                        <small>
                          {u.status === 'suspended' && <span className="chip red">{t('users.switched_off')}</span>}{' '}
                          {u.default_password && <span className="chip amber">{t('users.still_default')}</span>}
                        </small>
                      </td>
                      <td data-l={t('fields.role')}><span className="chip green">{t(`roles.${u.role}`)}</span></td>
                      <td data-l={t('levels.state')}>{cell(u.state_name)}</td>
                      <td data-l={t('levels.district')}>{cell(u.district_name)}</td>
                      <td data-l={t('levels.block')}>{cell(u.block_name)}</td>
                      <td data-l={t('levels.cluster')}>{cell(u.cluster_name)}</td>
                      <td data-l={t('levels.school')}>{cell(u.school_name)}{u.udise_code && <small>UDISE {u.udise_code}</small>}</td>
                      <td data-l={t('fields.last_login')} className="nowrap">{fmtDate(u.last_login_at, t('fields.never'))}</td>
                      <td data-l={t('common.actions')} className="num">
                        {!self && (
                          <div className="acts">
                            <button className="btn ghost small" onClick={() => setEditing(u)}>{t('common.edit')}</button>
                            <RowMenu items={[
                              { label: t('users.reset_pw'), onClick: () => setAsk({ kind: 'reset', u }) },
                              { label: u.status === 'active' ? t('users.suspend') : t('users.activate'), onClick: () => setAsk({ kind: u.status === 'active' ? 'suspend' : 'activate', u }) },
                              { label: t('common.delete'), onClick: () => setAsk({ kind: 'remove', u }), danger: true },
                            ]} />
                          </div>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
        <div className="pager">
          <span>{t('common.total', { count: total })} · {t('common.page_of', { page, pages })}</span>
          <div className="btns">
            <button className="btn ghost small" disabled={page <= 1} onClick={() => setParams({ page: page - 1 })}>← {t('common.prev')}</button>
            <button className="btn ghost small" disabled={page >= pages} onClick={() => setParams({ page: page + 1 })}>{t('common.next')} →</button>
          </div>
        </div>
      </section>

      {editing && <UserForm roles={roles} row={editing === 'new' ? null : editing} onClose={() => setEditing(null)}
        onSaved={(msg) => { setEditing(null); toast(msg); void load() }} />}
      {ask && <Confirm danger={ask.kind === 'remove' || ask.kind === 'suspend'}
        text={ask.kind === 'reset' ? t('users.reset_pw_q', { name: ask.u.name }) : ask.kind === 'remove' ? t('users.remove_q', { name: ask.u.name }) : `${ask.kind === 'suspend' ? t('users.suspend') : t('users.activate')}: ${ask.u.name}?`}
        onNo={() => setAsk(null)} onYes={() => void act()} />}
      {bulkAsk && <Confirm text={t('users.switch_on_q', { count: total.toLocaleString('en-IN') })} onNo={() => setBulkAsk(false)} onYes={() => void switchOnAll()} />}
      {importing && <ImportSchools kind="teachers" onClose={() => setImporting(false)} onDone={() => void load()} />}
    </>
  )
}

function UserForm({ roles, row, onClose, onSaved }: { roles: RoleOpt[]; row: User | null; onClose: () => void; onSaved: (msg: string) => void }) {
  const { t } = useTranslation()
  const [role, setRole] = useState<Role>(row?.role ?? roles[roles.length - 2]?.role ?? roles[0]?.role)
  const [name, setName] = useState(row?.name ?? '')
  const [mobile, setMobile] = useState(row?.mobile ?? '')
  const [email, setEmail] = useState(row?.email ?? '')
  const [lang, setLang] = useState(row?.preferred_lang ?? 'hi')
  const [chain, setChain] = useState<Chain>(() => (row ? { state_id: row.state_id, district_id: row.district_id, block_id: row.block_id, cluster_id: row.cluster_id, school_id: row.school_id } : {}))
  const [errs, setErrs] = useState<Record<string, string>>({})
  const [err, setErr] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const anchor = ROLE_ANCHOR[role]

  async function save() {
    setErr(null)
    setErrs({})
    const lowest = anchor ? `${anchor}_id` as const : null
    const body: Record<string, unknown> = { role, name, mobile, email, preferred_lang: lang }
    if (lowest) {
      if (!chain[lowest]) return setErrs({ [lowest]: t('common.required') })
      // the lowest chosen level decides the whole chain on the server
      body[lowest] = chain[lowest]
      if (anchor === 'school') body.school_id = chain.school_id
    }
    setBusy(true)
    try {
      if (row) {
        await api.put(`/users/${row.id}`, body)
        onSaved(t('common.saved'))
      } else {
        await api.post('/users', body)
        onSaved(t('users.created', { mobile, pw: DEFAULT_PW }))
      }
    } catch (x) {
      if (x instanceof ApiError) {
        setErr(x.message)
        setErrs(x.fields)
      } else setErr(String(x))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title={row ? `${t('common.edit')} · ${row.name}` : t('users.add')} onClose={onClose}
      footer={<><button className="btn ghost" onClick={onClose}>{t('common.cancel')}</button><button className="btn" disabled={busy} onClick={() => void save()}>{t('common.save')}</button></>}>
      <div className="grid2">
        <Select label={t('fields.role') + ' *'} value={role} onChange={(e) => setRole(e.target.value as Role)} error={errs.role}>
          {roles.map((r) => <option key={r.role} value={r.role}>{t(`roles.${r.role}`)}</option>)}
        </Select>
        <Input label={t('fields.name') + ' *'} value={name} onChange={(e) => setName(e.target.value)} error={errs.name} />
        <Input label={t('auth.mobile') + ' *'} value={mobile} inputMode="numeric" maxLength={10} error={errs.mobile}
          hint={role === 'student' ? `${t('auth.username_hint')} (parent)` : t('auth.username_hint')}
          onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))} />
        <Input label={t('fields.email')} type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errs.email} />
        <Select label="Language / भाषा" value={lang} onChange={(e) => setLang(e.target.value as 'hi' | 'en')}>
          <option value="hi">हिंदी</option><option value="en">English</option>
        </Select>
      </div>
      {anchor && (
        <div className="grid2">
          <HierarchyPicker deepest={anchor} value={chain} onChange={setChain} required={anchor} errors={errs} skipCluster />
        </div>
      )}
      {!row && <div className="alert info">{t('users.default_pw_note', { pw: DEFAULT_PW })}</div>}
      {err && <div className="alert err">{err}</div>}
    </Modal>
  )
}
