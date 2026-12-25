import type { AuthSession, Role, User } from '../types/auth.types'

const TOKEN_KEY = 'ubuntufy_token'
const USER_KEY = 'ubuntufy_user'
const ROLE_KEY = 'ubuntufy_role'
const PENDING_KEY = 'ubuntufy_pending_login'

export const tokenService = {
  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY)
  },
  setToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token)
  },
  getUser(): User | null {
    const raw = localStorage.getItem(USER_KEY)
    if (!raw) return null
    try {
      return JSON.parse(raw) as User
    } catch {
      return null
    }
  },
  setUser(user: User): void {
    localStorage.setItem(USER_KEY, JSON.stringify(user))
    localStorage.setItem(ROLE_KEY, user.role)
  },
  getRole(): Role | null {
    const raw = localStorage.getItem(ROLE_KEY)
    if (raw === 'parent' || raw === 'teacher' || raw === 'admin') return raw
    return null
  },
  setSession(session: AuthSession): void {
    this.setToken(session.token)
    this.setUser(session.user)
    this.clearPendingLogin()
  },
  clearAuth(): void {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    localStorage.removeItem(ROLE_KEY)
    localStorage.removeItem(PENDING_KEY)
  },
  setPendingLogin(role: Role, phone: string): void {
    localStorage.setItem(PENDING_KEY, JSON.stringify({ role, phone }))
  },
  getPendingLogin(): { role: Role; phone: string } | null {
    const raw = localStorage.getItem(PENDING_KEY)
    if (!raw) return null
    try {
      return JSON.parse(raw) as { role: Role; phone: string }
    } catch {
      return null
    }
  },
  clearPendingLogin(): void {
    localStorage.removeItem(PENDING_KEY)
  },
}
