import { createContext } from 'react'
import type { AuthSession, LoginPayload, Role, User, VerifyOtpPayload } from '../types/auth.types'

export interface AuthContextValue {
  user: User | null
  role: Role | null
  isAuthenticated: boolean
  requestOtp: (payload: LoginPayload) => Promise<void>
  verifyOtp: (payload: VerifyOtpPayload) => Promise<AuthSession>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
