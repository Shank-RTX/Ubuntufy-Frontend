import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import type { Role } from '../../types/auth.types'

export default function AuthGuard({ role, children }: { role: Role; children: ReactNode }) {
  const { isAuthenticated, role: currentRole } = useAuth()
  if (!isAuthenticated) return <Navigate to="/portal-selection" replace />
  if (currentRole !== role) return <Navigate to="/unauthorized" replace />
  return <>{children}</>
}
