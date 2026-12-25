import type { Role } from '../types/auth.types'
import { ROLE_HOME } from './constants'

export function homeForRole(role: Role): string {
  return ROLE_HOME[role]
}

export function roleLabel(role: Role): string {
  const labels: Record<Role, string> = {
    parent: 'Parent Portal',
    teacher: 'Teacher Portal',
    admin: 'Admin Portal',
  }
  return labels[role]
}

export function isRole(value: string | null): value is Role {
  return value === 'parent' || value === 'teacher' || value === 'admin'
}
