import type { ReactNode } from 'react'
import DashboardLayout from '../components/layout/DashboardLayout'
import { adminNavItems } from '../components/layout/AdminSidebar'

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <DashboardLayout items={adminNavItems} roleLabel="Admin Portal">
      {children}
    </DashboardLayout>
  )
}
