import type { ReactNode } from 'react'
import DashboardLayout from '../components/layout/DashboardLayout'
import { parentNavItems } from '../components/layout/ParentSidebar'

export default function ParentLayout({ children }: { children: ReactNode }) {
  return (
    <DashboardLayout items={parentNavItems} roleLabel="Parent Portal">
      {children}
    </DashboardLayout>
  )
}
