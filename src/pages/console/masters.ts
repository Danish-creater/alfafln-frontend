import type { Level } from '../../api/types'
import { fmtDate } from '../../lib/date'

export type Col = { key: string; label: string; num?: boolean; render?: (row: Row) => string }
export type FieldDef = {
  name: string
  label: string
  type?: 'text' | 'number' | 'select' | 'check' | 'date'
  required?: boolean
  options?: { value: string; label: string }[]
  /** options from /lookups/{lookup} */
  lookup?: string
  hint?: string
  maxLength?: number
  inputMode?: 'numeric' | 'text'
}
export type Row = Record<string, unknown> & { id: number; name?: string; is_active?: number }

export type MasterDef = {
  key: string
  navKey: string
  singularKey: string
  api: string
  /** levels above this resource, shown as list filters and form pickers */
  parents: Level[]
  /** the lowest parent level a new record must have */
  requiredParent?: Level
  columns: Col[]
  fields: FieldDef[]
  /** next level, to drill down from a row */
  drill?: { to: string; param: string }
  hasActive: boolean
}

const counts = (row: Row, keys: [string, string][]) => keys.filter(([k]) => row[k] != null).map(([k, l]) => `${Number(row[k]).toLocaleString('en-IN')} ${l}`).join(' · ')

export const MASTERS: Record<string, MasterDef> = {
  states: {
    key: 'states', navKey: 'nav.states', singularKey: 'levels.state', api: '/masters/states', parents: [], hasActive: true,
    columns: [
      { key: 'name', label: 'fields.name' }, { key: 'code', label: 'fields.code' }, { key: 'name_hi', label: 'fields.name_hi' },
      { key: 'districts_count', label: 'nav.districts', num: true }, { key: 'schools_count', label: 'nav.schools', num: true },
    ],
    fields: [
      { name: 'name', label: 'fields.name', required: true }, { name: 'code', label: 'fields.code', required: true, maxLength: 8 },
      { name: 'name_hi', label: 'fields.name_hi' },
    ],
    drill: { to: 'districts', param: 'state_id' },
  },
  districts: {
    key: 'districts', navKey: 'nav.districts', singularKey: 'levels.district', api: '/masters/districts', parents: ['state'], requiredParent: 'state', hasActive: true,
    columns: [
      { key: 'name', label: 'fields.name' }, { key: 'state_name', label: 'levels.state' }, { key: 'code', label: 'fields.code' },
      { key: 'blocks_count', label: 'nav.blocks', num: true }, { key: 'schools_count', label: 'nav.schools', num: true },
    ],
    fields: [{ name: 'name', label: 'fields.name', required: true }, { name: 'name_hi', label: 'fields.name_hi' }, { name: 'code', label: 'fields.code', maxLength: 20 }],
    drill: { to: 'blocks', param: 'district_id' },
  },
  blocks: {
    key: 'blocks', navKey: 'nav.blocks', singularKey: 'levels.block', api: '/masters/blocks', parents: ['state', 'district'], requiredParent: 'district', hasActive: true,
    columns: [
      { key: 'name', label: 'fields.name' }, { key: 'district_name', label: 'levels.district', render: (r) => `${r.district_name} · ${r.state_name}` },
      { key: 'clusters_count', label: 'nav.clusters', num: true }, { key: 'schools_count', label: 'nav.schools', num: true },
    ],
    fields: [{ name: 'name', label: 'fields.name', required: true }, { name: 'name_hi', label: 'fields.name_hi' }, { name: 'code', label: 'fields.code', maxLength: 20 }],
    drill: { to: 'clusters', param: 'block_id' },
  },
  clusters: {
    key: 'clusters', navKey: 'nav.clusters', singularKey: 'levels.cluster', api: '/masters/clusters', parents: ['state', 'district', 'block'], requiredParent: 'block', hasActive: true,
    columns: [
      { key: 'name', label: 'fields.name' }, { key: 'block_name', label: 'levels.block', render: (r) => `${r.block_name} · ${r.district_name}` },
      { key: 'schools_count', label: 'nav.schools', num: true },
    ],
    fields: [{ name: 'name', label: 'fields.name', required: true }, { name: 'name_hi', label: 'fields.name_hi' }, { name: 'code', label: 'fields.code', maxLength: 20 }],
    drill: { to: 'schools', param: 'cluster_id' },
  },
  schools: {
    key: 'schools', navKey: 'nav.schools', singularKey: 'levels.school', api: '/masters/schools', parents: ['state', 'district', 'block', 'cluster'], requiredParent: 'district', hasActive: true,
    columns: [
      { key: 'name', label: 'fields.name', render: (r) => String(r.name) },
      { key: 'udise_code', label: 'fields.udise_code' },
      { key: 'block_name', label: 'fields.place', render: (r) => [r.cluster_name, r.block_name, r.district_name].filter(Boolean).join(' · ') },
      { key: 'students_count', label: 'fields.students_count', num: true },
      { key: 'teacher_accounts_count', label: 'roles.teacher', num: true },
    ],
    fields: [
      { name: 'name', label: 'fields.name', required: true }, { name: 'udise_code', label: 'fields.udise_code', maxLength: 11, inputMode: 'numeric', hint: '11 digits' },
      { name: 'school_type', label: 'fields.school_type' }, { name: 'programme_id', label: 'fields.programme', type: 'select', lookup: 'programmes' },
      { name: 'head_teacher', label: 'fields.head_teacher' }, { name: 'teachers_count', label: 'fields.teachers_count', type: 'number' },
      { name: 'students_count', label: 'fields.students_count', type: 'number' }, { name: 'note', label: 'fields.note' },
    ],
  },
  programmes: {
    key: 'programmes', navKey: 'nav.programmes', singularKey: 'fields.programme', api: '/masters/programmes', parents: [], hasActive: true,
    columns: [{ key: 'name', label: 'fields.name' }, { key: 'code', label: 'fields.code' }, { key: 'schools_count', label: 'nav.schools', num: true }],
    fields: [{ name: 'name', label: 'fields.name', required: true }, { name: 'code', label: 'fields.code', required: true, maxLength: 40 }],
  },
  subjects: {
    key: 'subjects', navKey: 'nav.subjects', singularKey: 'nav.subjects', api: '/masters/subjects', parents: [], hasActive: false,
    columns: [{ key: 'name_en', label: 'fields.name_en' }, { key: 'name_hi', label: 'fields.name_hi' }, { key: 'code', label: 'fields.code' }],
    fields: [
      { name: 'name_en', label: 'fields.name_en', required: true }, { name: 'name_hi', label: 'fields.name_hi', required: true },
      { name: 'code', label: 'fields.code', required: true, maxLength: 10 },
    ],
  },
  'academic-years': {
    key: 'academic-years', navKey: 'nav.academic_years', singularKey: 'nav.academic_years', api: '/masters/academic-years', parents: [], hasActive: false,
    columns: [
      { key: 'label', label: 'fields.label' }, { key: 'starts_on', label: 'fields.starts_on', render: (r) => fmtDate(r.starts_on as string) }, { key: 'ends_on', label: 'fields.ends_on', render: (r) => fmtDate(r.ends_on as string) },
      { key: 'is_current', label: 'fields.is_current', render: (r) => (Number(r.is_current) ? '✓' : '') },
    ],
    fields: [
      { name: 'label', label: 'fields.label', required: true, hint: '2027-28' }, { name: 'starts_on', label: 'fields.starts_on', type: 'date', required: true, hint: 'dd-mm-yyyy' },
      { name: 'ends_on', label: 'fields.ends_on', type: 'date', required: true, hint: 'dd-mm-yyyy' }, { name: 'is_current', label: 'fields.is_current', type: 'check' },
    ],
  },
}

export { counts }
