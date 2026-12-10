import type { Level } from '../../api/types'
import { fmtDate } from '../../lib/date'

export type Col = { key: string; label: string; num?: boolean; render?: (row: Row) => string }
export type FieldDef = {
  name: string
  label: string
  type?: 'text' | 'number' | 'select' | 'check' | 'date' | 'textarea'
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
  /** list filters that are not places: a dropdown from /lookups/{lookup} sent as ?{param}= */
  filters?: { param: string; label: string; lookup?: string; options?: { value: string; label: string }[] }[]
  /** content tables: some can only be edited, some rows can be deleted */
  canCreate?: boolean
  canDelete?: boolean
  /** note shown above the list */
  note?: string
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

const short = (v: unknown, n = 90) => { const x = String(v ?? ''); return x.length > n ? x.slice(0, n) + '…' : x || '—' }
const BOOKF = { param: 'book_id', label: 'content.book', lookup: 'books' }
const LEVELF = { param: 'book_level_id', label: 'content.level', lookup: 'book-levels' }

/** Teaching content the super admin edits; the app picks changes up the next time it opens. */
export const CONTENT: Record<string, MasterDef> = {
  books: {
    key: 'books', navKey: 'content.books', singularKey: 'content.book', api: '/content-admin/books', parents: [], hasActive: false, canCreate: false,
    columns: [{ key: 'title_en', label: 'fields.name_en' }, { key: 'title_hi', label: 'fields.name_hi' }, { key: 'unit_label_en', label: 'content.unit' }, { key: 'levels_count', label: 'content.levels', num: true }],
    fields: [
      { name: 'title_hi', label: 'fields.name_hi', required: true }, { name: 'title_en', label: 'fields.name_en', required: true },
      { name: 'unit_label_hi', label: 'content.unit_hi', required: true }, { name: 'unit_label_en', label: 'content.unit_en', required: true },
      { name: 'color_hex', label: 'content.color', required: true, hint: '#c2185b' },
    ],
  },
  levels: {
    key: 'levels', navKey: 'content.levels', singularKey: 'content.level', api: '/content-admin/levels', parents: [], hasActive: false, canCreate: false, filters: [BOOKF],
    columns: [{ key: 'book_code', label: 'content.book', render: (r) => `${r.book_title}` }, { key: 'level_no', label: 'content.level', num: true }, { key: 'title_hi', label: 'fields.name_hi' }, { key: 'title_en', label: 'fields.name_en' }, { key: 'pages_count', label: 'content.pages', num: true }],
    fields: [{ name: 'title_hi', label: 'fields.name_hi', required: true, type: 'textarea' }, { name: 'title_en', label: 'fields.name_en', required: true, type: 'textarea' }],
  },
  'page-notes': {
    key: 'page-notes', navKey: 'content.page_notes', singularKey: 'content.page_note', api: '/content-admin/page-notes', parents: [], hasActive: false, canDelete: true, filters: [BOOKF, LEVELF],
    columns: [{ key: 'page_no', label: 'content.page', render: (r) => `${r.book_code} · ${r.page_no}` }, { key: 'tag', label: 'content.tag' }, { key: 'text_hi', label: 'content.text', render: (r) => short(r.text_hi) }, { key: 'sort_order', label: 'content.order', num: true }],
    fields: [
      { name: 'book_page_id', label: 'content.page', type: 'select', lookup: 'book-pages', required: true }, { name: 'tag', label: 'content.tag', hint: 'M1 · M2 · A, Apply · T, Transfer · कक्षा में · घर पर' },
      { name: 'text_hi', label: 'content.text', type: 'textarea', required: true }, { name: 'sort_order', label: 'content.order', type: 'number' },
    ],
  },
  activities: {
    key: 'activities', navKey: 'content.activities', singularKey: 'content.activity', api: '/content-admin/activities', parents: [], hasActive: false, canDelete: true,
    filters: [BOOKF, LEVELF, { param: 'setting', label: 'content.setting', options: [{ value: 'class', label: 'content.in_class' }, { value: 'home', label: 'content.at_home' }] }],
    columns: [{ key: 'level_no', label: 'content.level', render: (r) => `${r.book_code} · ${r.level_no}` }, { key: 'setting', label: 'content.setting' }, { key: 'text_hi', label: 'content.text', render: (r) => short(r.text_hi) }],
    fields: [
      { name: 'book_level_id', label: 'content.level', type: 'select', lookup: 'book-levels', required: true },
      { name: 'setting', label: 'content.setting', type: 'select', required: true, options: [{ value: 'class', label: 'In class / कक्षा में' }, { value: 'home', label: 'At home / घर पर' }] },
      { name: 'text_hi', label: 'content.text', type: 'textarea', required: true }, { name: 'sort_order', label: 'content.order', type: 'number' },
    ],
  },
  'demo-lines': {
    key: 'demo-lines', navKey: 'content.demo_lines', singularKey: 'content.demo_line', api: '/content-admin/demo-lines', parents: [], hasActive: false, canDelete: true, filters: [BOOKF, LEVELF],
    columns: [{ key: 'level_no', label: 'content.level', render: (r) => `${r.book_code} · ${r.level_no}` }, { key: 'seq', label: 'content.order', num: true }, { key: 'text_hi', label: 'fields.name_hi', render: (r) => short(r.text_hi, 60) }, { key: 'text_en', label: 'fields.name_en', render: (r) => short(r.text_en, 60) }],
    fields: [
      { name: 'book_level_id', label: 'content.level', type: 'select', lookup: 'book-levels', required: true }, { name: 'seq', label: 'content.order', type: 'number', required: true },
      { name: 'text_hi', label: 'content.text_hi', type: 'textarea', required: true }, { name: 'text_en', label: 'content.text_en', type: 'textarea', required: true },
    ],
  },
  games: {
    key: 'games', navKey: 'content.games', singularKey: 'content.game', api: '/content-admin/games', parents: [], hasActive: false, canCreate: false, filters: [BOOKF],
    columns: [{ key: 'name_hi', label: 'fields.name_hi' }, { key: 'name_en', label: 'fields.name_en' }, { key: 'book_code', label: 'content.book' }, { key: 'code', label: 'fields.code' }, { key: 'rounds_count', label: 'reports.rounds', num: true }],
    fields: [{ name: 'name_hi', label: 'fields.name_hi', required: true }, { name: 'name_en', label: 'fields.name_en', required: true }, { name: 'sort_order', label: 'content.order', type: 'number' }],
  },
  'quiz-sets': {
    key: 'quiz-sets', navKey: 'content.quiz_sets', singularKey: 'content.quiz_set', api: '/content-admin/quiz-sets', parents: [], hasActive: false, canCreate: false,
    note: 'content.quiz_note',
    columns: [{ key: 'title_en', label: 'fields.name_en' }, { key: 'title_hi', label: 'fields.name_hi' }, { key: 'pass_mark', label: 'content.pass_mark', num: true }, { key: 'questions_count', label: 'content.questions', num: true }, { key: 'attempts_count', label: 'reports.attempts', num: true }],
    fields: [
      { name: 'title_hi', label: 'fields.name_hi', required: true }, { name: 'title_en', label: 'fields.name_en', required: true },
      { name: 'theme_hi', label: 'content.theme_hi' }, { name: 'theme_en', label: 'content.theme_en' },
      { name: 'pass_mark', label: 'content.pass_mark', type: 'number', required: true }, { name: 'points', label: 'reports.points', type: 'number', required: true },
    ],
    drill: { to: 'quiz-questions', param: 'quiz_set_id' },
  },
  'quiz-questions': {
    key: 'quiz-questions', navKey: 'content.questions', singularKey: 'content.question', api: '/content-admin/quiz-questions', parents: [], hasActive: false, canDelete: true,
    filters: [{ param: 'quiz_set_id', label: 'content.quiz_set', lookup: 'quiz-sets' }],
    columns: [{ key: 'set_code', label: 'content.quiz_set' }, { key: 'code', label: 'fields.code' }, { key: 'question_hi', label: 'content.question', render: (r) => short(r.question_hi, 70) }, { key: 'correct_index', label: 'content.correct', render: (r) => String(Number(r.correct_index) + 1) }],
    fields: [
      { name: 'quiz_set_id', label: 'content.quiz_set', type: 'select', lookup: 'quiz-sets', required: true }, { name: 'code', label: 'fields.code', required: true, maxLength: 20 },
      { name: 'question_hi', label: 'content.question_hi', type: 'textarea', required: true }, { name: 'question_en', label: 'content.question_en', type: 'textarea', required: true },
      { name: 'opt0_hi', label: 'content.opt1_hi' }, { name: 'opt0_en', label: 'content.opt1_en' },
      { name: 'opt1_hi', label: 'content.opt2_hi' }, { name: 'opt1_en', label: 'content.opt2_en' },
      { name: 'opt2_hi', label: 'content.opt3_hi' }, { name: 'opt2_en', label: 'content.opt3_en' },
      { name: 'opt3_hi', label: 'content.opt4_hi' }, { name: 'opt3_en', label: 'content.opt4_en' },
      { name: 'correct_index', label: 'content.correct', type: 'select', required: true, options: [0, 1, 2, 3].map((i) => ({ value: String(i), label: `${i + 1}` })) },
      { name: 'difficulty', label: 'content.difficulty', type: 'select', options: [1, 2, 3].map((i) => ({ value: String(i), label: '●'.repeat(i) })) },
      { name: 'story_hi', label: 'content.story_hi', type: 'textarea' }, { name: 'story_en', label: 'content.story_en', type: 'textarea' },
      { name: 'why_hi', label: 'content.why_hi', type: 'textarea' }, { name: 'why_en', label: 'content.why_en', type: 'textarea' },
      { name: 'trap_hi', label: 'content.trap_hi', type: 'textarea' }, { name: 'trap_en', label: 'content.trap_en', type: 'textarea' },
      { name: 'do_hi', label: 'content.do_hi' }, { name: 'do_en', label: 'content.do_en' }, { name: 'dont_hi', label: 'content.dont_hi' }, { name: 'dont_en', label: 'content.dont_en' },
      { name: 'sort_order', label: 'content.order', type: 'number' },
    ],
  },
  'house-parts': {
    key: 'house-parts', navKey: 'content.house', singularKey: 'content.house_part', api: '/content-admin/house-parts', parents: [], hasActive: false, canCreate: false,
    columns: [{ key: 'icon', label: 'content.icon' }, { key: 'title_hi', label: 'fields.name_hi' }, { key: 'title_en', label: 'fields.name_en' }, { key: 'kind', label: 'content.kind' }, { key: 'lookfors_count', label: 'content.lookfors', num: true }],
    fields: [
      { name: 'title_hi', label: 'fields.name_hi', required: true }, { name: 'title_en', label: 'fields.name_en', required: true },
      { name: 'short_hi', label: 'content.short_hi' }, { name: 'icon', label: 'content.icon', maxLength: 16 },
      { name: 'description_hi', label: 'content.description', type: 'textarea' }, { name: 'why_hi', label: 'content.why', type: 'textarea' },
    ],
    drill: { to: 'lookfors', param: 'house_part_id' },
  },
  lookfors: {
    key: 'lookfors', navKey: 'content.lookfors', singularKey: 'content.lookfor', api: '/content-admin/lookfors', parents: [], hasActive: false, canDelete: true,
    filters: [{ param: 'house_part_id', label: 'content.house_part', lookup: 'house-parts' }],
    columns: [{ key: 'part_title', label: 'content.house_part' }, { key: 'text_hi', label: 'content.text', render: (r) => short(r.text_hi) }, { key: 'sort_order', label: 'content.order', num: true }],
    fields: [{ name: 'house_part_id', label: 'content.house_part', type: 'select', lookup: 'house-parts', required: true }, { name: 'text_hi', label: 'content.text', type: 'textarea', required: true }, { name: 'sort_order', label: 'content.order', type: 'number' }],
  },
  lines: {
    key: 'lines', navKey: 'content.lines', singularKey: 'content.line', api: '/content-admin/lines', parents: [], hasActive: false, canCreate: false, note: 'content.lines_note',
    columns: [{ key: 'line_key', label: 'fields.code' }, { key: 'text_hi', label: 'fields.name_hi', render: (r) => short(r.text_hi, 60) }, { key: 'text_en', label: 'fields.name_en', render: (r) => short(r.text_en, 60) }],
    fields: [{ name: 'text_hi', label: 'content.text_hi', type: 'textarea', required: true }, { name: 'text_en', label: 'content.text_en', type: 'textarea', required: true }],
  },
}

export { counts }
