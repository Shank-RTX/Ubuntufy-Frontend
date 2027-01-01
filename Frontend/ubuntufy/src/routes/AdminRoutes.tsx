import { Route, Routes } from 'react-router-dom'
import AdminDashboard from '../pages/admin/AdminDashboard'
import ManageStudents from '../pages/admin/ManageStudents'
import NewStudent from '../pages/admin/NewStudent'
import EditStudent from '../pages/admin/EditStudent'
import AdminTeachers from '../pages/admin/AdminTeachers'
import AdminAnnouncements from '../pages/admin/AdminAnnouncements'
import NotificationLogs from '../pages/admin/NotificationLogs'
import AdminSmsLogs from '../pages/admin/AdminSmsLogs'
import AdminReports from '../pages/admin/AdminReports'
import AdminSettings from '../pages/admin/AdminSettings'
import AdminAuditLog from '../pages/admin/AdminAuditLog'
import AdminProfile from '../pages/admin/AdminProfile'
import AdminHelpSupport from '../pages/admin/AdminHelpSupport'
import NotFound from '../pages/public/NotFound'

export default function AdminRoutes() {
  return (
    <Routes>
      <Route index element={<AdminDashboard />} />
      <Route path="students" element={<ManageStudents />} />
      <Route path="new-student" element={<NewStudent />} />
      <Route path="students/:id/edit" element={<EditStudent />} />
      <Route path="teachers" element={<AdminTeachers />} />
      <Route path="announcements" element={<AdminAnnouncements />} />
      <Route path="notifications" element={<NotificationLogs />} />
      <Route path="sms-logs" element={<AdminSmsLogs />} />
      <Route path="reports" element={<AdminReports />} />
      <Route path="settings" element={<AdminSettings />} />
      <Route path="audit" element={<AdminAuditLog />} />
      <Route path="help" element={<AdminHelpSupport />} />
      <Route path="profile" element={<AdminProfile />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
