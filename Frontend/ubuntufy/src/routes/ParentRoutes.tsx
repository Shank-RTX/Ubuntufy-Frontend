import { Route, Routes } from 'react-router-dom'
import ParentDashboard from '../pages/parent/ParentDashboard'
import ChildSummary from '../pages/parent/ChildSummary'
import Marks from '../pages/parent/Marks'
import Attendance from '../pages/parent/Attendance'
import Notes from '../pages/parent/Notes'
import Announcements from '../pages/parent/Announcements'
import Notifications from '../pages/parent/Notifications'
import NotFound from '../pages/public/NotFound'

export default function ParentRoutes() {
  return (
    <Routes>
      <Route index element={<ParentDashboard />} />
      <Route path="child" element={<ChildSummary />} />
      <Route path="marks" element={<Marks />} />
      <Route path="attendance" element={<Attendance />} />
      <Route path="notes" element={<Notes />} />
      <Route path="announcements" element={<Announcements />} />
      <Route path="notifications" element={<Notifications />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
