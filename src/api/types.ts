export type Role =
  | 'superadmin'
  | 'state_admin'
  | 'district_admin'
  | 'block_admin'
  | 'cluster_admin'
  | 'principal'
  | 'teacher'
  | 'student'

export type Level = 'state' | 'district' | 'block' | 'cluster' | 'school'

export type User = {
  id: number
  uuid: string
  role: Role
  role_label: string
  name: string
  mobile: string
  email: string | null
  preferred_lang: 'hi' | 'en'
  status: 'active' | 'suspended'
  state_id: number | null
  district_id: number | null
  block_id: number | null
  cluster_id: number | null
  school_id: number | null
  default_password: boolean
  last_login_at: string | null
  created_at: string
  state_name?: string
  district_name?: string
  block_name?: string
  cluster_name?: string
  school_name?: string
  udise_code?: string
  children?: { uuid: string; name: string; class_section_id: number }[]
}

export type Option = { id: number; name: string; udise_code?: string | null }

export const OFFICERS: Role[] = ['state_admin', 'district_admin', 'block_admin', 'cluster_admin']
export const CONSOLE_ROLES: Role[] = ['superadmin', ...OFFICERS, 'principal']

/** Hierarchy column each role is anchored to. */
export const ROLE_ANCHOR: Record<Role, Level | null> = {
  superadmin: null,
  state_admin: 'state',
  district_admin: 'district',
  block_admin: 'block',
  cluster_admin: 'cluster',
  principal: 'school',
  teacher: 'school',
  student: 'school',
}
