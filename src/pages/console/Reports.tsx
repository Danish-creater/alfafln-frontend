import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { api, ApiError } from '../../api/client'
import { fmt } from '../../components/ui'
import { fmtDate } from '../../lib/date'

type Metrics = {
  schools: number; principals: number; teachers: number; teachers_logged_in: number; teachers_active_7d: number
  students: number; students_enrolled: number; lessons_taught: number; home_sends: number; practice_sessions: number; quizzes_passed: number
}
type UnitRow = Metrics & { id: number | null; name: string; level: string; udise_code?: string; unassigned?: boolean }
type TeacherRow = { id: number; name: string; mobile: string; role: string; last_login_at: string | null; default_password: string; active_days: string; last_active_on: string | null }
type Report = {
  scope: { level: string; id: number | null; name: string; path: { level: string; id: number | null; name: string }[] }
  period_days: number
  totals: Metrics & { units?: { districts: number; blocks: number; clusters: number; schools: number } }
  rows_level: string
  rows: (UnitRow | TeacherRow)[]
}

const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0)

/** Progress report: the caller's area, then one row per unit one level down; click to drill in. */
export default function Reports() {
  const { t } = useTranslation()
  const [sp, setSp] = useSearchParams()
  const [rep, setRep] = useState<Report | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const level = sp.get('level')
  const id = sp.get('id')
  const days = Number(sp.get('days') ?? 30)

  useEffect(() => {
    let live = true
    setLoading(true)
    setErr(null)
    api.get<Report>('/reports/overview', { level: level ?? undefined, id: id ?? undefined, days })
      .then((r) => live && setRep(r))
      .catch((x) => live && setErr(x instanceof ApiError ? x.message : String(x)))
      .finally(() => live && setLoading(false))
    return () => { live = false }
  }, [level, id, days])

  const go = (lv: string, i: number | null) => {
    const n = new URLSearchParams(sp)
    n.set('level', lv)
    if (i == null) n.delete('id')
    else n.set('id', String(i))
    setSp(n)
  }

  if (err) return <div className="alert err">{err}</div>
  if (!rep) return <p>{t('common.loading')}</p>
  const T = rep.totals
  const teachersAll = T.teachers + T.principals
  const isTeachers = rep.rows_level === 'teacher'

  return (
    <>
      <div className="ph">
        <div style={{ flex: 1 }}>
          <div className="crumbs">
            {rep.scope.path.map((p, i) => (
              <span key={`${p.level}-${p.id}`}>
                {i > 0 && ' › '}
                {i < rep.scope.path.length - 1 ? <button onClick={() => go(p.level, p.id)}>{p.level === 'all' ? t('levels.all') : p.name}</button> : <b>{p.level === 'all' ? t('levels.all') : p.name}</b>}
              </span>
            ))}
          </div>
          <h1>{t('reports.title')} · {rep.scope.level === 'all' ? t('levels.all') : rep.scope.name}</h1>
          {T.units && <p>{t('reports.units', T.units)}</p>}
        </div>
        <div className="seg" role="group" aria-label="Period">
          {[7, 30, 90].map((d) => (
            <button key={d} className={d === days ? 'on' : ''} onClick={() => { const n = new URLSearchParams(sp); n.set('days', String(d)); setSp(n) }}>
              {t('reports.period', { days: d })}
            </button>
          ))}
        </div>
      </div>

      <div className="kpis" style={{ opacity: loading ? 0.6 : 1 }}>
        <div className="kpi hero"><b>{fmt(T.schools)}</b><span>{t('reports.schools')}</span></div>
        <div className="kpi"><b>{fmt(teachersAll)}</b><span>{t('reports.teachers')} + {t('reports.principals')}</span></div>
        <div className="kpi"><b>{pct(T.teachers_logged_in, teachersAll)}%</b><span>{t('reports.logged_in')} ({fmt(T.teachers_logged_in)})</span></div>
        <div className="kpi"><b>{fmt(T.teachers_active_7d)}</b><span>{t('reports.active7')}</span></div>
        <div className="kpi"><b>{fmt(T.students_enrolled)}</b><span>{t('reports.enrolled')}</span></div>
        <div className="kpi"><b>{fmt(T.students)}</b><span>{t('reports.students')}</span></div>
        <div className="kpi"><b>{fmt(T.lessons_taught)}</b><span>{t('reports.lessons')}</span></div>
        <div className="kpi"><b>{fmt(T.home_sends)}</b><span>{t('reports.home_sends')}</span></div>
        <div className="kpi"><b>{fmt(T.practice_sessions)}</b><span>{t('reports.practice')}</span></div>
        <div className="kpi"><b>{fmt(T.quizzes_passed)}</b><span>{t('reports.quizzes')}</span></div>
      </div>
      {T.lessons_taught + T.practice_sessions + T.home_sends === 0 && <div className="alert info">{t('reports.empty_activity')}</div>}

      <section className="card">
        <div className="toolbar"><h2 style={{ margin: 0, fontSize: 19 }}>{t('reports.breakdown', { level: t(`levels.${rep.rows_level}`) })}</h2></div>
        <div className="tblwrap">
          {isTeachers ? (
            <table className="tbl stack">
              <thead><tr><th>{t('fields.name')}</th><th>{t('fields.role')}</th><th>{t('fields.last_login')}</th><th className="num">{t('reports.active_days')}</th><th>{t('reports.last_active')}</th></tr></thead>
              <tbody>
                {!rep.rows.length && <tr><td colSpan={5} className="empty">{t('common.none')}</td></tr>}
                {(rep.rows as TeacherRow[]).map((r) => (
                  <tr key={r.id}>
                    <td data-l={t('fields.name')}><b>{r.name}</b><small>{r.mobile}{Number(r.default_password) ? ` · ${t('users.still_default')}` : ''}</small></td>
                    <td data-l={t('fields.role')}>{t(`roles.${r.role}`)}</td>
                    <td data-l={t('fields.last_login')}>{fmtDate(r.last_login_at, t('fields.never'))}</td>
                    <td data-l={t('reports.active_days')} className="num">{r.active_days}</td>
                    <td data-l={t('reports.last_active')}>{fmtDate(r.last_active_on)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="tbl stack">
              <thead><tr>
                <th>{t(`levels.${rep.rows_level}`)}</th><th className="num">{t('reports.schools')}</th><th className="num">{t('reports.teachers')}</th>
                <th>{t('reports.coverage')}</th><th className="num">{t('reports.active7')}</th><th className="num">{t('reports.enrolled')}</th>
                <th className="num">{t('reports.lessons')}</th><th className="num">{t('reports.practice')}</th><th></th>
              </tr></thead>
              <tbody>
                {!rep.rows.length && <tr><td colSpan={9} className="empty">{t('common.none')}</td></tr>}
                {(rep.rows as UnitRow[]).map((r) => {
                  const all = r.teachers + r.principals
                  const p = pct(r.teachers_logged_in, all)
                  return (
                    <tr key={`${r.id}-${r.name}`}>
                      <td data-l={t(`levels.${rep.rows_level}`)}>
                        {r.unassigned ? <i>{t('reports.unassigned')}</i> : <b>{r.name}</b>}
                        {r.udise_code && <small>UDISE {r.udise_code}</small>}
                      </td>
                      <td data-l={t('reports.schools')} className="num">{fmt(r.schools)}</td>
                      <td data-l={t('reports.teachers')} className="num">{fmt(all)}</td>
                      <td data-l={t('reports.coverage')}><div className="mcell"><div className="meter"><i style={{ width: `${p}%` }} /></div><span>{p}%</span></div></td>
                      <td data-l={t('reports.active7')} className="num">{fmt(r.teachers_active_7d)}</td>
                      <td data-l={t('reports.enrolled')} className="num">{fmt(r.students_enrolled)}</td>
                      <td data-l={t('reports.lessons')} className="num">{fmt(r.lessons_taught)}</td>
                      <td data-l={t('reports.practice')} className="num">{fmt(r.practice_sessions)}</td>
                      <td>{r.id != null && <button className="btn ghost small" onClick={() => go(rep.rows_level, r.id)}>{t('reports.open')} →</button>}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </>
  )
}
