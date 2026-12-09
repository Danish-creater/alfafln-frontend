import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { api } from '../api/client'
import type { Level, Option } from '../api/types'
import { useAuth } from '../auth/AuthContext'
import { Select } from './ui'

export type Chain = Partial<Record<`${Level}_id`, number | null>>
const ORDER: Level[] = ['state', 'district', 'block', 'cluster', 'school']
const LOOKUP: Record<Level, string> = { state: 'states', district: 'districts', block: 'blocks', cluster: 'clusters', school: 'schools' }

/**
 * Cascading selects down the hierarchy, from the state to `deepest`.
 * Levels at or above the signed-in user's own area are fixed to that area.
 * Changing a level clears every level below it.
 */
export default function HierarchyPicker({
  deepest, value, onChange, required, errors = {}, allLabel, skipCluster,
}: {
  deepest: Level
  value: Chain
  onChange: (v: Chain) => void
  required?: Level
  errors?: Record<string, string>
  allLabel?: boolean
  /** schools can sit directly under a block when the cluster is unknown */
  skipCluster?: boolean
}) {
  const { t } = useTranslation()
  const { user } = useAuth()
  const levels = ORDER.slice(0, ORDER.indexOf(deepest) + 1)
  const [opts, setOpts] = useState<Partial<Record<Level, Option[]>>>({})

  // fixed levels from the user's own area
  const fixed: Chain = {}
  if (user && user.role !== 'superadmin') {
    for (const l of ORDER) {
      const v = user[`${l}_id` as const]
      if (v) fixed[`${l}_id`] = v
    }
  }
  const val: Chain = { ...value, ...fixed }

  const key = levels.map((l) => (l === 'state' ? '' : String(val[`${ORDER[ORDER.indexOf(l) - 1]}_id`] ?? ''))).join('|') + (skipCluster ? '|s' : '')
  useEffect(() => {
    let live = true
    ;(async () => {
      const next: Partial<Record<Level, Option[]>> = {}
      for (const l of levels) {
        const i = ORDER.indexOf(l)
        const parent = i ? val[`${ORDER[i - 1]}_id`] : null
        if (i && !parent && !(l === 'school' && val.block_id)) { next[l] = []; continue }
        const q: Record<string, number | string> = { limit: 1000 }
        if (l === 'school') {
          if (val.cluster_id) q.cluster_id = val.cluster_id
          else if (val.block_id) q.block_id = val.block_id
        } else if (parent) q.parent_id = parent
        try { next[l] = await api.get<Option[]>(`/lookups/${LOOKUP[l]}`, q) } catch { next[l] = [] }
      }
      if (live) setOpts(next)
    })()
    return () => { live = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, deepest])

  function set(l: Level, id: number | null) {
    const out: Chain = { ...val }
    out[`${l}_id`] = id
    for (const below of ORDER.slice(ORDER.indexOf(l) + 1)) out[`${below}_id`] = null
    onChange(out)
  }

  return (
    <>
      {levels.map((l) => {
        const isFixed = fixed[`${l}_id`] != null
        const list = opts[l] ?? []
        const i = ORDER.indexOf(l)
        const parentMissing = i > 0 && !val[`${ORDER[i - 1]}_id`] && !(l === 'school' && val.block_id)
        const label = t(`levels.${l}`) + (required && ORDER.indexOf(l) <= ORDER.indexOf(required) && !(skipCluster && l === 'cluster') ? ' *' : '')
        return (
          <Select key={l} label={label} value={val[`${l}_id`] ?? ''} disabled={isFixed || parentMissing}
            onChange={(e) => set(l, e.target.value ? Number(e.target.value) : null)} error={errors[`${l}_id`]}
            hint={parentMissing && !isFixed ? t('masters.parent_first', { what: t(`levels.${ORDER[i - 1]}`) }) : undefined}>
            <option value="">{allLabel ? t('common.all') : '—'}</option>
            {isFixed && !list.some((o) => o.id === val[`${l}_id`]) && <option value={val[`${l}_id`]!}>…</option>}
            {list.map((o) => <option key={o.id} value={o.id}>{o.name}{o.udise_code ? ` · ${o.udise_code}` : ''}</option>)}
          </Select>
        )
      })}
    </>
  )
}
