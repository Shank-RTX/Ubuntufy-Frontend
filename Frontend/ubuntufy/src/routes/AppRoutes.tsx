import { Route, Routes } from 'react-router-dom'
import ProtectedRoute from '../components/common/ProtectedRoute'
import Home from '../pages/public/Home'
import PortalSelection from '../pages/public/PortalSelection'
import Login from '../pages/public/Login'
import VerifyOTP from '../pages/public/VerifyOTP'
import Unauthorized from '../pages/public/Unauthorized'
import NotFound from '../pages/public/NotFound'
import TeacherRoutes from './TeacherRoutes'
import ParentRoutes from './ParentRoutes'
import AdminRoutes from './AdminRoutes'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/portal-selection" element={<PortalSelection />} />
      <Route path="/login" element={<Login />} />
      <Route path="/verify-otp" element={<VerifyOTP />} />
      <Route path="/unauthorized" element={<Unauthorized />} />
      <Route path="/teacher/*" element={<ProtectedRoute allowedRoles={['teacher']}><TeacherRoutes /></ProtectedRoute>} />
      <Route path="/parent/*" element={<ProtectedRoute allowedRoles={['parent']}><ParentRoutes /></ProtectedRoute>} />
      <Route path="/admin/*" element={<ProtectedRoute allowedRoles={['admin']}><AdminRoutes /></ProtectedRoute>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
