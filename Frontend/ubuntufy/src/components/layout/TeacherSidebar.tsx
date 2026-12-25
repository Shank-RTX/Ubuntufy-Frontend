import type { NavItem } from './Sidebar'

export const teacherNavItems: NavItem[] = [
  { label: 'Dashboard', to: '/teacher', icon: 'dashboard', section: 'Overview' },
  { label: 'My Classes', to: '/teacher/classes', icon: 'school', badge: '5' },
  { label: 'Students', to: '/teacher/students', icon: 'group', badge: '10' },
  { label: 'Attendance', to: '/teacher/attendance', icon: 'calendar_check', badge: '2 Due' },
  { label: 'Marks', to: '/teacher/marks', icon: 'star' },
  { label: 'Class Notes', to: '/teacher/notes', icon: 'note' },
  { label: 'Announcements', to: '/teacher/announcements', icon: 'campaign', section: 'Communication' },
  { label: 'SMS Logs', to: '/teacher/sms-logs', icon: 'sms' },
  { label: 'Notifications', to: '/teacher/notifications', icon: 'notifications', badge: '3' },
]
