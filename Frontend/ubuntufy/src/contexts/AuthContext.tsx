import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { authService } from '../services/authService'
import type { AuthSession, LoginPayload, VerifyOtpPayload } from '../types/auth.types'
import { AuthContext, type AuthContextValue } from './authContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(() => authService.getSession())

  const requestOtp = useCallback(async (payload: LoginPayload) => {
    await authService.requestOtp(payload)
  }, [])

  const verifyOtp = useCallback(async (payload: VerifyOtpPayload) => {
    const next = await authService.verifyOtp(payload)
    setSession(next)
    return next
  }, [])

  const logout = useCallback(() => {
    authService.logout()
    setSession(null)
  }, [])

  const value = useMemo<AuthContextValue>(() => ({
    user: session?.user ?? null,
    role: session?.user.role ?? null,
    isAuthenticated: Boolean(session?.token && session?.user),
    requestOtp,
    verifyOtp,
    logout,
  }), [session, requestOtp, verifyOtp, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

