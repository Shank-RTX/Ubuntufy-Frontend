import { Route, Routes } from 'react-router-dom'
import { ParentPortalProvider } from '../layouts/ParentLayout'
import ParentDashboard from '../pages/parent/ParentDashboard'
import ChildSummary from '../pages/parent/ChildSummary'
import Marks from '../pages/parent/Marks'
import Attendance from '../pages/parent/Attendance'
import Announcements from '../pages/parent/Announcements'
import Messages from '../pages/parent/Messages'
import Calendar from '../pages/parent/Calendar'
import ParentProfile from '../pages/parent/ParentProfile'
import ParentHelp from '../pages/parent/ParentHelp'
import NotFound from '../pages/public/NotFound'

export default function ParentRoutes() {
  return (
    <ParentPortalProvider>
      <Routes>
        <Route index element={<ParentDashboard />} />
        <Route path="children" element={<ChildSummary />} />
        <Route path="child" element={<ChildSummary />} />
        <Route path="marks" element={<Marks />} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="announcements" element={<Announcements />} />
        <Route path="notifications" element={<Announcements />} />
        <Route path="messages" element={<Messages />} />
        <Route path="notes" element={<Messages />} />
        <Route path="calendar" element={<Calendar />} />
        <Route path="profile" element={<ParentProfile />} />
        <Route path="help" element={<ParentHelp />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </ParentPortalProvider>
  )
}
