/**
 * Project rule: every date shown to a user is dd-mm-yyyy (docs/05-decisions.md #20).
 * The API and database keep ISO (yyyy-mm-dd / yyyy-mm-dd hh:mm:ss, Asia/Kolkata); convert only at the screen.
 * Strings are converted as text, never through Date(), so no time-zone shift can change the day.
 */
const ISO = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/

/** '2026-12-09' or '2026-12-09 15:39:07' → '09-12-2026'; empty → fallback */
export function fmtDate(v: string | null | undefined, fallback = '—'): string {
  const m = v ? ISO.exec(v) : null
  return m ? `${m[3]}-${m[2]}-${m[1]}` : fallback
}

/** '2026-12-09 15:39:07' → '09-12-2026 15:39' */
export function fmtDateTime(v: string | null | undefined, fallback = '—'): string {
  const m = v ? ISO.exec(v) : null
  if (!m) return fallback
  return m[4] ? `${m[3]}-${m[2]}-${m[1]} ${m[4]}:${m[5]}` : `${m[3]}-${m[2]}-${m[1]}`
}

/** User input 'dd-mm-yyyy' (also accepts / or .) → '2026-12-09', or null when it is not a real date. */
export function parseDate(v: string): string | null {
  const m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(v.trim())
  if (!m) return null
  const [d, mo, y] = [Number(m[1]), Number(m[2]), Number(m[3])]
  const t = new Date(Date.UTC(y, mo - 1, d))
  if (t.getUTCFullYear() !== y || t.getUTCMonth() !== mo - 1 || t.getUTCDate() !== d) return null
  return `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`
}
