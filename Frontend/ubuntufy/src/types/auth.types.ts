export type Role = 'parent' | 'teacher' | 'admin'

export interface User {
  id: string
  name: string
  role: Role
  phone: string
  email?: string
  school: string
  childIds?: string[]
  title?: string
}

export interface AuthSession {
  token: string
  user: User
}

export interface LoginPayload {
  phone: string
  role: Role
}

export interface VerifyOtpPayload {
  phone: string
  role: Role
  code: string
}
