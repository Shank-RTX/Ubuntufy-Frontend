import type { AuthSession, LoginPayload, Role, User, VerifyOtpPayload } from '../types/auth.types'
import { SCHOOL_NAME } from '../utils/constants'
import { normalizePhone } from '../utils/validatePhone'

const USERS: Record<Role, Omit<User, 'phone'>> = {
  parent: {
    id: 'USR-PARENT-01',
    name: 'Nomsa Mokoena',
    role: 'parent',
    school: SCHOOL_NAME,
    childIds: ['STU-88291'],
    title: 'Parent / Guardian',
  },
  teacher: {
    id: 'USR-TEACHER-01',
    name: 'Mr. Sipho Ndlovu',
    role: 'teacher',
    school: SCHOOL_NAME,
    title: 'Senior Educator',
  },
  admin: {
    id: 'USR-ADMIN-01',
    name: 'Mrs. N. Khumalo',
    role: 'admin',
    school: SCHOOL_NAME,
    title: 'School Administrator',
  },
}

export const authApi = {
  async requestOtp(payload: LoginPayload): Promise<{ sent: boolean; hint: string }> {
    void payload
    return { sent: true, hint: 'Demo code: 123456' }
  },
  async verifyOtp(payload: VerifyOtpPayload): Promise<AuthSession> {
    if (!/^\d{6}$/.test(payload.code)) {
      throw new Error('Please enter all 6 digits (or paste your code).')
    }
    const user: User = {
      ...USERS[payload.role],
      phone: normalizePhone(payload.phone) || '+27 82 111 2233',
    }
    return {
      token: `ub-demo-${payload.role}-${Date.now()}`,
      user,
    }
  },
}
