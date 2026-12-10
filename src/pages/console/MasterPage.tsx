import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { api, ApiError, type Page } from '../../api/client'
import type { Level, Option } from '../../api/types'
import { useAuth } from '../../auth/AuthContext'
import HierarchyPicker, { type Chain } from '../../components/HierarchyPicker'
import { Confirm, fmt, Input, Modal, RowMenu, Select, TextArea, useToast } from '../../components/ui'
import { CONTENT, MASTERS, type MasterDef, type Row } from './masters'
import ImportSchools from './ImportSchools'
import { fmtDate, parseDate } from '../../lib/date'

const LEVELS: Level[] = ['state', 'district', 'block', 'cluster', 'school']

/** Masters (/console/masters/:res) and teaching content (/console/content/:res) share this list + form. */
export default function MasterPage({ content = false }: { content?: boolean }) {
  const { res = 'states' } = useParams()
  const def = content ? CONTENT[res] : MASTERS[res]
  if (!def) return <div className="alert err">Unknown list</div>
  return <MasterList key={res} def={def} base={content ? '/console/content' : '/console/masters'} />
}

function MasterList({ def, base }: { def: MasterDef; base: string }) {
  const { t } = useTranslation()
  const { user } = useAuth()
  const toast = useToast()
  const canWrite = user?.role === 'superadmin'
  const [sp, setSp] = useSearchParams()
  const [rows, setRows] = useState<Row[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState<string | null>(null)
  const [q, setQ] = useState(sp.get('q') ?? '')
  const [editing, setEditing] = useState<Row | 'new' | null>(null)
  const [confirm, setConfirm] = useState<Row | null>(null)
  const [del, setDel] = useState<Row | null>(null)
  const [importing, setImporting] = useState(false)
  const [fopts, setFopts] = useState<Record<string, Option[]>>({})
  const canCreate = canWrite && def.canCreate !== false
  const page = Number(sp.get('page') ?? 1)
  const per = 25

  const filters: Chain = useMemo(() => {
    const c: Chain = {}
    for (const l of def.parents) {
      const v = sp.get(`${l}_id`)
      if (v) c[`${l}_id`] = Number(v)
    }
    return c
  }, [sp, def.parents])
  const active = sp.get('active') ?? ''
  const extra = useMemo(() => Object.fromEntries((def.filters ?? []).map((f) => [f.param, sp.get(f.param) ?? ''])), [sp, def.filters])
  useEffect(() => {
    for (const f of def.filters ?? []) if (f.lookup) void api.get<Option[]>(`/lookups/${f.lookup}`).then((o) => setFopts((x) => ({ ...x, [f.param]: o })))
  }, [def.filters])

  const load = useCallback(async () => {
    setLoading(true)
    setErr(null)
    try {
      const r: Page<Row> = await api.page<Row>(def.api, { ...filters, ...extra, q: sp.get('q') ?? '', page, per_page: per, active } as Record<string, string | number>)
      setRows(r.data)
      setTotal(r.meta.total)
    } catch (x) {
      setErr(x instanceof ApiError ? x.message : String(x))
    } finally {
      setLoading(false)
    }
  }, [def.api, filters, extra, sp, page, active])
  useEffect(() => void load(), [load])

  // debounce search into the URL
  useEffect(() => {
    const id = setTimeout(() => {
      if ((sp.get('q') ?? '') !== q) setParams({ q, page: '' })
    }, 350)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q])

  function setParams(p: Record<string, string | number | null | undefined>) {
    const n = new URLSearchParams(sp)
    for (const [k, v] of Object.entries(p)) {
      if (v === '' || v == null) n.delete(k)
      else n.set(k, String(v))
    }
    setSp(n, { replace: true })
  }

  async function deactivate(row: Row) {
    setConfirm(null)
    try {
      await api.del(`${def.api}/${row.id}`)
      toast(t('common.saved'))
      void load()
    } catch (x) {
      toast(x instanceof ApiError ? x.message : String(x), 'err')
    }
  }

  async function remove(row: Row) {
    setDel(null)
    try {
      await api.del(`${def.api}/${row.id}`)
      toast(t('common.saved'))
      void load()
    } catch (x) {
      toast(x instanceof ApiError ? x.message : String(x), 'err')
    }
  }

  const pages = Math.max(1, Math.ceil(total / per))
  const what = t(def.singularKey)

  return (
    <>
      <div className="ph">
        <div style={{ flex: 1 }}>
          <h1>{t(def.navKey)}</h1>
          <p>{t('common.total', { count: total })}</p>
        </div>
        <div className="ph-acts">
          {canWrite && def.key === 'schools' && <button className="btn ghost" onClick={() => setImporting(true)}>⇪ {t('import.button')}</button>}
          {canCreate && <button className="btn" onClick={() => setEditing('new')}>＋ {t('masters.add', { what })}</button>}
        </div>
      </div>
      {!canWrite && <div className="alert info">{t('masters.readonly')}</div>}
      {def.note && <div className="alert info">{t(def.note)}</div>}

      <section className="card">
        <div className="toolbar">
          <Input label={t('common.search')} className="" value={q} onChange={(e) => setQ(e.target.value)} placeholder={def.key === 'schools' ? 'Name / UDISE' : ''} />
          {def.parents.length > 0 && (
            <HierarchyPicker deepest={def.parents[def.parents.length - 1]} value={filters} allLabel
              onChange={(c) => setParams({ ...Object.fromEntries(LEVELS.map((l) => [`${l}_id`, c[`${l}_id`] ?? ''])), page: '' })} />
          )}
          {(def.filters ?? []).map((f) => (
            <Select key={f.param} label={t(f.label)} value={extra[f.param]} onChange={(e) => setParams({ [f.param]: e.target.value, page: '' })}>
              <option value="">{t('common.all')}</option>
              {(fopts[f.param] ?? []).map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
              {f.options?.map((o) => <option key={o.value} value={o.value}>{t(o.label)}</option>)}
            </Select>
          ))}
          {def.hasActive && (
            <Select label={t('common.status')} value={active} onChange={(e) => setParams({ active: e.target.value, page: '' })}>
              <option value="">{t('common.all')}</option>
              <option value="1">{t('common.active')}</option>
              <option value="0">{t('common.inactive')}</option>
            </Select>
          )}
        </div>

        {err ? <div className="empty"><div className="alert err">{err}</div><button className="btn ghost" onClick={() => void load()}>{t('common.retry')}</button></div> : (
          <div className="tblwrap">
            <table className="tbl stack">
              <thead>
                <tr>
                  {def.columns.map((c) => <th key={c.key} className={c.num ? 'num' : ''}>{t(c.label)}</th>)}
                  {def.hasActive && <th>{t('common.status')}</th>}
                  <th className="num">{t('common.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {loading && !rows.length ? <tr><td colSpan={9} className="empty">{t('common.loading')}</td></tr> : null}
                {!loading && !rows.length ? <tr><td colSpan={9} className="empty">{t('common.none')}</td></tr> : null}
                {rows.map((r) => (
                  <tr key={r.id} style={{ opacity: loading ? 0.6 : 1 }}>
                    {def.columns.map((c) => (
                      <td key={c.key} data-l={t(c.label)} className={c.num ? 'num' : ''}>
                        {c.render ? c.render(r) : c.num ? fmt(r[c.key] as number) : r[c.key] == null || r[c.key] === '' ? <span className="dim">—</span> : String(r[c.key])}
                      </td>
                    ))}
                    {def.hasActive && <td data-l={t('common.status')}><span className={`chip ${Number(r.is_active) ? 'green' : 'red'}`}>{Number(r.is_active) ? t('common.active') : t('common.inactive')}</span></td>}
                    <td data-l={t('common.actions')} className="num">
                      <div className="acts">
                        {def.drill && <Link className="btn ghost small" to={`${base}/${def.drill.to}?${def.drill.param}=${r.id}`}>{t(base.endsWith('content') ? (CONTENT[def.drill.to]?.navKey ?? '') : `nav.${def.drill.to}`)} →</Link>}
                        {canWrite && <button className="btn ghost small" onClick={() => setEditing(r)}>{t('common.edit')}</button>}
                        {canWrite && ((def.hasActive && Number(r.is_active) === 1) || def.canDelete) && (
                          <RowMenu items={[
                            ...(def.hasActive && Number(r.is_active) === 1 ? [{ label: t('common.deactivate'), onClick: () => setConfirm(r), danger: true }] : []),
                            ...(def.canDelete ? [{ label: t('common.delete'), onClick: () => setDel(r), danger: true }] : []),
                          ]} />
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="pager">
          <span>{t('common.page_of', { page, pages })}</span>
          <div className="btns">
            <button className="btn ghost small" disabled={page <= 1} onClick={() => setParams({ page: page - 1 })}>← {t('common.prev')}</button>
            <button className="btn ghost small" disabled={page >= pages} onClick={() => setParams({ page: page + 1 })}>{t('common.next')} →</button>
          </div>
        </div>
      </section>

      {importing && <ImportSchools onClose={() => setImporting(false)} onDone={() => void load()} />}
      {del && <Confirm danger text={t('content.delete_q')} yesLabel={t('common.delete')} onNo={() => setDel(null)} onYes={() => void remove(del)} />}
      {editing && <MasterForm def={def} row={editing === 'new' ? null : editing} defaults={{ ...filters, ...extra } as Chain}
        onClose={() => setEditing(null)} onSaved={() => { setEditing(null); toast(t('common.saved')); void load() }} />}
      {confirm && <Confirm danger text={t('masters.deactivate_q', { name: confirm.name ?? confirm.label })} yesLabel={t('common.deactivate')}
        onNo={() => setConfirm(null)} onYes={() => void deactivate(confirm)} />}
    </>
  )
}

function MasterForm({ def, row, defaults, onClose, onSaved }: { def: MasterDef; row: Row | null; defaults: Chain; onClose: () => void; onSaved: () => void }) {
  const { t } = useTranslation()
  const [data, setData] = useState<Record<string, unknown>>(() => {
    const d: Record<string, unknown> = {}
    const pre = defaults as Record<string, unknown>
    for (const f of def.fields) d[f.name] = row ? (f.type === 'date' ? fmtDate(row[f.name] as string, '') : row[f.name] ?? '') : f.type === 'check' ? 0 : pre[f.name] ?? ''
    if (def.hasActive) d.is_active = row ? Number(row.is_active) : 1
    return d
  })
  const [chain, setChain] = useState<Chain>(() => {
    const c: Chain = {}
    for (const l of def.parents) c[`${l}_id`] = (row ? (row[`${l}_id`] as number) : defaults[`${l}_id`]) ?? null
    return c
  })
  const [lookups, setLookups] = useState<Record<string, Option[]>>({})
  const [errs, setErrs] = useState<Record<string, string>>({})
  const [err, setErr] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    for (const f of def.fields) if (f.lookup) void api.get<Option[]>(`/lookups/${f.lookup}`).then((o) => setLookups((l) => ({ ...l, [f.lookup!]: o })))
  }, [def.fields])

  async function save() {
    setErr(null)
    setErrs({})
    const body: Record<string, unknown> = { ...data }
    for (const f of def.fields) if (f.type === 'number' && body[f.name] === '') body[f.name] = null
    const bad: Record<string, string> = {}
    for (const f of def.fields) {
      if (f.type !== 'date' || !body[f.name]) continue
      const iso = parseDate(String(body[f.name]))
      if (iso) body[f.name] = iso
      else bad[f.name] = 'dd-mm-yyyy'
    }
    if (Object.keys(bad).length) return setErrs(bad)
    if (def.parents.length) {
      if (def.key === 'schools') Object.assign(body, chain)
      else {
        const p = def.requiredParent!
        body[`${p}_id`] = chain[`${p}_id`]
        if (!body[`${p}_id`]) return setErrs({ [`${p}_id`]: t('common.required') })
      }
    }
    setBusy(true)
    try {
      if (row) await api.put(`${def.api}/${row.id}`, body)
      else await api.post(def.api, body)
      onSaved()
    } catch (x) {
      if (x instanceof ApiError) {
        setErr(x.message)
        setErrs(x.fields)
      } else setErr(String(x))
    } finally {
      setBusy(false)
    }
  }

  const what = t(def.singularKey)
  return (
    <Modal title={row ? t('masters.edit', { what }) : t('masters.add', { what })} onClose={onClose}
      footer={<><button className="btn ghost" onClick={onClose}>{t('common.cancel')}</button><button className="btn" disabled={busy} onClick={() => void save()}>{t('common.save')}</button></>}>
      {def.parents.length > 0 && (
        <div className="grid2">
          <HierarchyPicker deepest={def.parents[def.parents.length - 1]} value={chain} onChange={setChain} required={def.requiredParent} errors={errs} />
        </div>
      )}
      <div className="grid2">
        {def.fields.map((f) => {
          const label = t(f.label) + (f.required ? ' *' : '')
          if (f.type === 'select') return (
            <Select key={f.name} label={label} value={String(data[f.name] ?? '')} error={errs[f.name]} onChange={(e) => setData({ ...data, [f.name]: e.target.value })}>
              <option value="">—</option>
              {(f.lookup ? lookups[f.lookup] ?? [] : []).map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
              {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </Select>
          )
          if (f.type === 'textarea') return (
            <TextArea key={f.name} label={label} value={String(data[f.name] ?? '')} hint={f.hint} error={errs[f.name]}
              onChange={(e) => setData({ ...data, [f.name]: e.target.value })} />
          )
          if (f.type === 'check') return (
            <label key={f.name} className="field" style={{ alignContent: 'end' }}>
              <span>{label}</span>
              <input type="checkbox" checked={Number(data[f.name]) === 1} onChange={(e) => setData({ ...data, [f.name]: e.target.checked ? 1 : 0 })} style={{ width: 24, minHeight: 24 }} />
            </label>
          )
          return (
            <Input key={f.name} label={label} type={f.type === 'number' ? 'number' : 'text'} placeholder={f.type === 'date' ? 'dd-mm-yyyy' : undefined} value={String(data[f.name] ?? '')}
              maxLength={f.maxLength} inputMode={f.inputMode} hint={f.hint} error={errs[f.name]}
              onChange={(e) => setData({ ...data, [f.name]: e.target.value })} />
          )
        })}
        {def.hasActive && (
          <Select label={t('common.status')} value={String(data.is_active)} onChange={(e) => setData({ ...data, is_active: Number(e.target.value) })}>
            <option value="1">{t('common.active')}</option>
            <option value="0">{t('common.inactive')}</option>
          </Select>
        )}
      </div>
      {err && <div className="alert err">{err}</div>}
    </Modal>
  )
}
