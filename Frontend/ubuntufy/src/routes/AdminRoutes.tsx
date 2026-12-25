import { Route, Routes } from 'react-router-dom'
import AdminDashboard from '../pages/admin/AdminDashboard'
import ManageStudents from '../pages/admin/ManageStudents'
import NewStudent from '../pages/admin/NewStudent'
import EditStudent from '../pages/admin/EditStudent'
import NotificationLogs from '../pages/admin/NotificationLogs'
import {
  TeachersPage,
  AnnouncementsPage,
  ReportsPage,
  SchoolSettingsPage,
  AuditLogPage,
  HelpSupportPage,
  AdminProfilePage,
} from '../pages/admin/ExtraPages'
import NotFound from '../pages/public/NotFound'

export default function AdminRoutes() {
  return (
    <Routes>
      <Route index element={<AdminDashboard />} />
      <Route path="students" element={<ManageStudents />} />
      <Route path="new-student" element={<NewStudent />} />
      <Route path="students/:id/edit" element={<EditStudent />} />
      <Route path="teachers" element={<TeachersPage />} />
      <Route path="announcements" element={<AnnouncementsPage />} />
      <Route path="notifications" element={<NotificationLogs />} />
      <Route path="sms-logs" element={<NotificationLogs />} />
      <Route path="reports" element={<ReportsPage />} />
      <Route path="settings" element={<SchoolSettingsPage />} />
      <Route path="audit" element={<AuditLogPage />} />
      <Route path="help" element={<HelpSupportPage />} />
      <Route path="profile" element={<AdminProfilePage />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
