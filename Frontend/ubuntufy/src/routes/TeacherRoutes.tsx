import { Route, Routes } from 'react-router-dom'
import TeacherDashboard from '../pages/teacher/TeacherDashboard'
import Students from '../pages/teacher/Students'
import StudentDetails from '../pages/teacher/StudentDetails'
import Attendance from '../pages/teacher/Attendance'
import Marks from '../pages/teacher/Marks'
import NewMark from '../pages/teacher/NewMark'
import Notes from '../pages/teacher/Notes'
import NewNote from '../pages/teacher/NewNote'
import Classes from '../pages/teacher/Classes'
import Announcements from '../pages/teacher/Announcements'
import SmsLogs from '../pages/teacher/SmsLogs'
import Notifications from '../pages/teacher/Notifications'
import NotFound from '../pages/public/NotFound'

export default function TeacherRoutes() {
  return (
    <Routes>
      <Route index element={<TeacherDashboard />} />
      <Route path="students" element={<Students />} />
      <Route path="students/:id" element={<StudentDetails />} />
      <Route path="attendance" element={<Attendance />} />
      <Route path="marks" element={<Marks />} />
      <Route path="marks/new" element={<NewMark />} />
      <Route path="notes" element={<Notes />} />
      <Route path="notes/new" element={<NewNote />} />
      <Route path="classes" element={<Classes />} />
      <Route path="announcements" element={<Announcements />} />
      <Route path="sms-logs" element={<SmsLogs />} />
      <Route path="notifications" element={<Notifications />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
