import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { api, ApiError } from '../../api/client'
import { fmt } from '../../components/ui'
import { fmtDate } from '../../lib/date'

type Metrics = {
  schools: number; principals: number; teachers: number; teachers_logged_in: number; teachers_active_7d: number
  students: number; students_enrolled: number; lessons_taught: number; home_sends: number; practice_sessions: number; quizzes_passed: number
  lessons_completed: number; practice_accuracy: number; children_practising: number; stars: number; attendance_pct: number
}
type UnitRow = Metrics & { id: number | null; name: string; level: string; udise_code?: string; unassigned?: boolean }
type TeacherRow = {
  id: number; name: string; mobile: string; role: string; last_login_at: string | null; default_password: number; active_days: number; last_active_on: string | null
  lessons_taught: number; home_sends: number; practice_sessions: number; quizzes_passed: number; stars: number; points: number; children: number
}
type Learning = {
  subjects: {
    code: string; title_hi: string; title_en: string; unit: string
    levels: { id: number; level_no: number; title_hi: string; title_en: string; teachers_taught: number; teachers_sent_home: number; teachers_starred: number; teachers_quiz_passed: number; lessons: number }[]
    games: { code: string; name_hi: string; name_en: string; rounds: number; accuracy: number; first_try: number; top_level: number }[]
  }[]
  quizzes: { code: string; title_hi: string; title_en: string; pass_mark: number; attempts: number; teachers_passed: number; avg_score: number }[]
  children: { uuid: string; name: string; grade: number; section: string; teacher: string | null; rounds: number; accuracy: number; last_practice_at: string | null; attendance_pct: number | null; levels: Record<string, number> }[] | null
}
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
  const { i18n } = useTranslation()
  const hi = i18n.language === 'hi'
  const [rep, setRep] = useState<Report | null>(null)
  const [lrn, setLrn] = useState<Learning | null>(null)
  const [subj, setSubj] = useState(0)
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
    api.get<Learning>('/reports/learning', { level: level ?? undefined, id: id ?? undefined, days })
      .then((r) => live && setLrn(r))
      .catch(() => live && setLrn(null))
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
        <div className="kpi"><b>{fmt(T.lessons_completed)}</b><span>{t('reports.lessons_done')}</span></div>
        <div className="kpi"><b>{T.practice_sessions ? `${T.practice_accuracy}%` : '–'}</b><span>{t('reports.accuracy')}</span></div>
        <div className="kpi"><b>{fmt(T.children_practising)}</b><span>{t('reports.kids_practising')}</span></div>
        <div className="kpi"><b>{fmt(T.stars)}</b><span>{t('reports.stars')}</span></div>
        <div className="kpi"><b>{T.attendance_pct < 0 ? '–' : `${T.attendance_pct}%`}</b><span>{t('reports.attendance')}</span></div>
      </div>
      {T.lessons_taught + T.practice_sessions + T.home_sends === 0 && <div className="alert info">{t('reports.empty_activity')}</div>}

      <section className="card">
        <div className="toolbar"><h2 style={{ margin: 0, fontSize: 19 }}>{t('reports.breakdown', { level: t(`levels.${rep.rows_level}`) })}</h2></div>
        <div className="tblwrap">
          {isTeachers ? (
            <table className="tbl stack">
              <thead><tr><th>{t('fields.name')}</th><th>{t('fields.role')}</th><th>{t('fields.last_login')}</th><th className="num">{t('reports.active_days')}</th><th>{t('reports.last_active')}</th>
                <th className="num">{t('reports.children')}</th><th className="num">{t('reports.lessons')}</th><th className="num">{t('reports.home_sends')}</th><th className="num">{t('reports.practice')}</th><th className="num">{t('reports.stars')}</th><th className="num">{t('reports.points')}</th></tr></thead>
              <tbody>
                {!rep.rows.length && <tr><td colSpan={11} className="empty">{t('common.none')}</td></tr>}
                {(rep.rows as TeacherRow[]).map((r) => (
                  <tr key={r.id}>
                    <td data-l={t('fields.name')}><b>{r.name}</b><small>{r.mobile}{Number(r.default_password) ? ` · ${t('users.still_default')}` : ''}</small></td>
                    <td data-l={t('fields.role')}>{t(`roles.${r.role}`)}</td>
                    <td data-l={t('fields.last_login')}>{fmtDate(r.last_login_at, t('fields.never'))}</td>
                    <td data-l={t('reports.active_days')} className="num">{r.active_days}</td>
                    <td data-l={t('reports.last_active')}>{fmtDate(r.last_active_on)}</td>
                    <td data-l={t('reports.children')} className="num">{fmt(r.children)}</td>
                    <td data-l={t('reports.lessons')} className="num">{fmt(r.lessons_taught)}</td>
                    <td data-l={t('reports.home_sends')} className="num">{fmt(r.home_sends)}</td>
                    <td data-l={t('reports.practice')} className="num">{fmt(r.practice_sessions)}</td>
                    <td data-l={t('reports.stars')} className="num">{fmt(r.stars)}</td>
                    <td data-l={t('reports.points')} className="num">{fmt(r.points)}</td>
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

      {lrn && <LearningView l={lrn} hi={hi} subj={Math.min(subj, lrn.subjects.length - 1)} setSubj={setSubj} />}
    </>
  )
}

/** What is being taught (levels), practised (games) and learnt by teachers (quizzes); per child at school level. */
function LearningView({ l, hi, subj, setSubj }: { l: Learning; hi: boolean; subj: number; setSubj: (n: number) => void }) {
  const { t } = useTranslation()
  const s = l.subjects[subj]
  if (!s) return null
  const name = (o: { title_hi?: string; title_en?: string; name_hi?: string; name_en?: string }) => (hi ? o.title_hi ?? o.name_hi : o.title_en ?? o.name_en) ?? ''
  const bar = (v: number) => <div className="mcell"><div className="meter"><i style={{ width: `${Math.min(100, v)}%` }} /></div><span>{v}%</span></div>
  return (
    <>
      <section className="card">
        <div className="toolbar">
          <h2 style={{ margin: 0, fontSize: 19, flex: 1 }}>{t('reports.learning')}</h2>
          <div className="seg" role="group" aria-label={t('reports.subject')}>
            {l.subjects.map((x, i) => <button key={x.code} className={i === subj ? 'on' : ''} onClick={() => setSubj(i)}>{name(x)}</button>)}
          </div>
        </div>
        <div className="tblwrap">
          <table className="tbl stack">
            <thead><tr><th>{t('reports.level')}</th><th className="num">{t('reports.lessons')}</th><th className="num">{t('reports.taught')}</th><th className="num">{t('reports.sent')}</th><th className="num">{t('reports.starred')}</th><th className="num">{t('reports.quiz_passed')}</th></tr></thead>
            <tbody>
              {s.levels.map((r) => (
                <tr key={r.id}>
                  <td data-l={t('reports.level')}><b>{r.level_no}.</b> {hi ? r.title_hi : r.title_en}</td>
                  <td data-l={t('reports.lessons')} className="num">{fmt(r.lessons)}</td>
                  <td data-l={t('reports.taught')} className="num">{fmt(r.teachers_taught)}</td>
                  <td data-l={t('reports.sent')} className="num">{fmt(r.teachers_sent_home)}</td>
                  <td data-l={t('reports.starred')} className="num">{fmt(r.teachers_starred)}</td>
                  <td data-l={t('reports.quiz_passed')} className="num">{fmt(r.teachers_quiz_passed)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <h3 style={{ margin: 0, padding: '18px 16px 8px', fontSize: 17 }}>{t('reports.games')}</h3>
        <div className="tblwrap">
          <table className="tbl stack">
            <thead><tr><th>{t('reports.game')}</th><th className="num">{t('reports.rounds')}</th><th>{t('reports.correct')}</th><th>{t('reports.first_try')}</th><th className="num">{t('reports.top_level')}</th></tr></thead>
            <tbody>
              {s.games.map((g) => (
                <tr key={g.code}>
                  <td data-l={t('reports.game')}><b>{name(g)}</b></td>
                  <td data-l={t('reports.rounds')} className="num">{fmt(g.rounds)}</td>
                  <td data-l={t('reports.correct')}>{g.rounds ? bar(g.accuracy) : '–'}</td>
                  <td data-l={t('reports.first_try')}>{g.rounds ? bar(g.first_try) : '–'}</td>
                  <td data-l={t('reports.top_level')} className="num">{g.top_level || '–'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <div className="toolbar"><h2 style={{ margin: 0, fontSize: 19 }}>{t('reports.quizzes_title')}</h2></div>
        <div className="tblwrap">
          <table className="tbl stack">
            <thead><tr><th>{t('reports.quiz')}</th><th className="num">{t('reports.attempts')}</th><th className="num">{t('reports.passed_by')}</th><th>{t('reports.avg')}</th></tr></thead>
            <tbody>
              {l.quizzes.map((q) => (
                <tr key={q.code}>
                  <td data-l={t('reports.quiz')}><b>{name(q)}</b></td>
                  <td data-l={t('reports.attempts')} className="num">{fmt(q.attempts)}</td>
                  <td data-l={t('reports.passed_by')} className="num">{fmt(q.teachers_passed)}</td>
                  <td data-l={t('reports.avg')}>{q.attempts ? bar(q.avg_score) : '–'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {l.children && (
        <section className="card">
          <div className="toolbar"><h2 style={{ margin: 0, fontSize: 19 }}>{t('reports.kids_title')} · {l.children.length}</h2></div>
          <div className="tblwrap">
            <table className="tbl stack">
              <thead><tr><th>{t('fields.name')}</th><th>{t('reports.klass')}</th><th>{t('reports.teacher')}</th><th className="num">{t('reports.rounds')}</th><th>{t('reports.correct')}</th><th>{t('reports.attendance')}</th><th>{t('reports.book_levels')}</th><th>{t('reports.last_practice')}</th></tr></thead>
              <tbody>
                {!l.children.length && <tr><td colSpan={8} className="empty">{t('reports.no_children')}</td></tr>}
                {l.children.map((c) => (
                  <tr key={c.uuid}>
                    <td data-l={t('fields.name')}><b>{c.name}</b></td>
                    <td data-l={t('reports.klass')}>{c.grade}{c.section}</td>
                    <td data-l={t('reports.teacher')}>{c.teacher ?? '–'}</td>
                    <td data-l={t('reports.rounds')} className="num">{fmt(c.rounds)}</td>
                    <td data-l={t('reports.correct')}>{c.rounds ? bar(c.accuracy) : '–'}</td>
                    <td data-l={t('reports.attendance')}>{c.attendance_pct == null ? '–' : bar(c.attendance_pct)}</td>
                    <td data-l={t('reports.book_levels')}>{Object.entries(c.levels).map(([b, n]) => `${l.subjects.find((x) => x.code === b)?.[hi ? 'title_hi' : 'title_en'] ?? b} ${n}`).join(' · ') || '–'}</td>
                    <td data-l={t('reports.last_practice')}>{fmtDate(c.last_practice_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  )
}
