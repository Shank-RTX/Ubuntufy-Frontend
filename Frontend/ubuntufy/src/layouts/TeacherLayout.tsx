import type { ReactNode } from 'react'
import DashboardLayout from '../components/layout/DashboardLayout'
import { teacherNavItems } from '../components/layout/TeacherSidebar'

export default function TeacherLayout({ children }: { children: ReactNode }) {
  return (
    <DashboardLayout items={teacherNavItems} roleLabel="Teacher Suite">
      {children}
    </DashboardLayout>
  )
}
