import { authApi } from '../api/authApi'
import { tokenService } from './tokenService'
import type { AuthSession, LoginPayload, VerifyOtpPayload } from '../types/auth.types'

export const authService = {
  async requestOtp(payload: LoginPayload): Promise<void> {
    tokenService.setPendingLogin(payload.role, payload.phone)
    await authApi.requestOtp(payload)
  },
  async verifyOtp(payload: VerifyOtpPayload): Promise<AuthSession> {
    const session = await authApi.verifyOtp(payload)
    tokenService.setSession(session)
    return session
  },
  logout(): void {
    tokenService.clearAuth()
  },
  getSession(): AuthSession | null {
    const token = tokenService.getToken()
    const user = tokenService.getUser()
    if (!token || !user) return null
    return { token, user }
  },
}
