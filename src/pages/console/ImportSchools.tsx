import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { api, ApiError } from '../../api/client'
import { Modal } from '../../components/ui'

const KINDS = {
  schools: { required: ['state', 'district', 'block', 'cluster', 'school_name', 'udise_code'], endpoint: '/masters/schools/import', tk: 'import' },
  teachers: { required: ['name', 'mobile', 'school_code'], endpoint: '/users/import', tk: 'import_t' },
} as const
const BATCH = 500
type Stats = Record<string, number>

/** Small CSV reader: quoted fields, "" inside quotes, commas and new lines inside quotes. */
function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let f = ''
  let q = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (q) {
      if (c === '"') {
        if (text[i + 1] === '"') { f += '"'; i++ } else q = false
      } else f += c
    } else if (c === '"') q = true
    else if (c === ',') { row.push(f); f = '' }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++
      row.push(f); f = ''
      if (row.length > 1 || row[0] !== '') rows.push(row)
      row = []
    } else f += c
  }
  if (f !== '' || row.length) { row.push(f); rows.push(row) }
  return rows
}

/**
 * CSV import run from the browser in batches, with retries and resume.
 * - schools (Places → Schools): columns state, district, block, cluster, school_name, udise_code, …; places and schools
 *   are created or updated, never duplicated. udise_code may be a temporary ALfA code "S-…" until the UDISE is known.
 * - teachers (Accounts): columns name, mobile, school_code (UDISE or temporary code), role (teacher|principal), email;
 *   accounts are created switched off, at that school; mobiles that already have an account are left alone.
 */
export default function ImportSchools({ onClose, onDone, kind = 'schools' }: { onClose: () => void; onDone: () => void; kind?: keyof typeof KINDS }) {
  const { t: tt } = useTranslation()
  const K = KINDS[kind]
  const t = (k: string, o: Record<string, unknown> = {}): string => tt(k.startsWith('import.') ? K.tk + k.slice(6) : k, o)
  const [rows, setRows] = useState<Record<string, string>[] | null>(null)
  const [name, setName] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const [done, setDone] = useState(0)
  const [busy, setBusy] = useState(false)
  const [stats, setStats] = useState<Stats | null>(null)
  const [key, setKey] = useState('')
  const [from, setFrom] = useState(0)

  async function pick(file: File | undefined) {
    setErr(null); setRows(null); setStats(null); setDone(0)
    if (!file) return
    setName(file.name)
    const text = (await file.text()).replace(/^﻿/, '')
    const all = parseCsv(text)
    const head = (all[0] ?? []).map((h) => h.trim())
    const missing = K.required.filter((c) => !head.includes(c))
    if (missing.length) return setErr(t('import.missing', { cols: missing.join(', ') }))
    // the same UDISE twice in the file: keep both schools, drop the code from the later one (as the server command does)
    const seen = new Set<string>()
    const list = all.slice(1).filter((r) => r.length >= head.length).map((r) => {
      const o: Record<string, string> = {}
      head.forEach((h, i) => { o[h] = (r[i] ?? '').trim() })
      const u = kind === 'schools' ? o.udise_code.replace(/\D/g, '') : ''
      if (u && !/^S-/i.test(o.udise_code) && seen.has(u)) { o.note = `${o.note ?? ''} [duplicate UDISE ${u} in source list]`.trim(); o.udise_code = '' }
      else if (u) seen.add(u)
      return o
    })
    setRows(list)
    // a run that stopped part-way (tab closed, sleep, network) continues where it stopped
    const k = `alfa_import_${kind}_${file.name}_${file.size}`
    setKey(k)
    let start = 0
    try { start = Math.min(list.length, Number(localStorage.getItem(k) || 0)) } catch { /* no storage */ }
    setFrom(start); setDone(start)
  }

  async function run() {
    if (!rows) return
    setBusy(true); setErr(null)
    const sum: Stats = {}
    try {
      for (let i = from; i < rows.length; i += BATCH) {
        let s: Stats | null = null
        // the free server can be slow or wake up mid-run: try each batch up to 4 times
        for (let attempt = 1; !s; attempt++) {
          try { s = await api.post<Stats>(K.endpoint, { rows: rows.slice(i, i + BATCH) }) }
          catch (x) { if (attempt >= 4 || (x instanceof ApiError && x.status < 500 && x.status !== 0)) throw x; await new Promise((r) => setTimeout(r, 3000 * attempt)) }
        }
        for (const [k, v] of Object.entries(s)) sum[k] = (sum[k] ?? 0) + v
        const d = Math.min(rows.length, i + BATCH)
        setDone(d)
        try { localStorage.setItem(key, String(d)) } catch { /* no storage */ }
      }
      try { localStorage.removeItem(key) } catch { /* no storage */ }
      setStats(sum)
      onDone()
    } catch (x) {
      setErr((x instanceof ApiError ? x.message : String(x)) + ' — ' + t('import.resume'))
    } finally {
      setBusy(false)
    }
  }

  const pct = rows?.length ? Math.round((done / rows.length) * 100) : 0
  return (
    <Modal title={t('import.title')} onClose={busy ? () => undefined : onClose}
      footer={<>
        <button className="btn ghost" disabled={busy} onClick={onClose}>{stats ? t('common.close') : t('common.cancel')}</button>
        {!stats && <button className="btn" disabled={!rows || busy} onClick={() => void run()}>{busy ? `${pct}%` : t('import.start', { count: rows?.length ?? 0 })}</button>}
      </>}>
      <p style={{ marginTop: 0 }}>{t('import.help')}</p>
      <div className="alert info">{t('import.keep_open')}</div>
      <label className="field wide">
        <span>{t('import.file')}</span>
        <input type="file" accept=".csv,text/csv" disabled={busy} onChange={(e) => void pick(e.target.files?.[0])} />
        {name && rows && <small className="hint">{name} · {t('import.found', { count: rows.length })}{from > 0 && ` · ${t('import.continue', { done: from.toLocaleString('en-IN') })}`}</small>}
      </label>
      {(busy || done > 0) && rows && (
        <div className="mcell" style={{ marginTop: 12 }}><div className="meter"><i style={{ width: `${pct}%` }} /></div><span>{done.toLocaleString('en-IN')} / {rows.length.toLocaleString('en-IN')}</span></div>
      )}
      {stats && (
        <div className="alert info" style={{ marginTop: 12 }}>
          {kind === 'teachers' ? t('import.result', { n: stats.created ?? 0, e: stats.existing ?? 0, ns: stats.no_school ?? 0, bad: stats.invalid ?? 0 }) : t('import.result', { n: stats.schools_new ?? 0, u: stats.schools_updated ?? 0, s: stats.states ?? 0, d: stats.districts ?? 0, b: stats.blocks ?? 0, c: stats.clusters ?? 0, dup: stats.duplicate_udise ?? 0, skip: stats.skipped ?? 0 })}
        </div>
      )}
      {err && <div className="alert err" style={{ marginTop: 12 }}>{err}</div>}
    </Modal>
  )
}
