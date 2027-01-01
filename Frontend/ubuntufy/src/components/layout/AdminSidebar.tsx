import type { NavItem } from './Sidebar'

export interface AdminNavItem extends NavItem {
  badgeTone?: 'amber' | 'alert'
}

export const adminNavItems: AdminNavItem[] = [
  { label: 'Dashboard', to: '/admin', icon: 'dashboard', section: 'Main' },
  { label: 'Students', to: '/admin/students', icon: 'school' },
  { label: 'Teachers & Users', to: '/admin/teachers', icon: 'group' },
  { label: 'Classes & Enrollments', to: '/admin/new-student', icon: 'meeting_room', badge: '5', badgeTone: 'amber' },
  { label: 'Announcements', to: '/admin/announcements', icon: 'campaign', section: 'Communication' },
  { label: 'Notifications', to: '/admin/notifications', icon: 'notifications', badge: '14', badgeTone: 'alert' },
  { label: 'SMS Logs', to: '/admin/sms-logs', icon: 'sms' },
  { label: 'Reports & Exports', to: '/admin/reports', icon: 'assessment', section: 'School Management' },
  { label: 'School Settings', to: '/admin/settings', icon: 'settings' },
  { label: 'Audit Log', to: '/admin/audit', icon: 'history' },
  { label: 'Profile', to: '/admin/profile', icon: 'person', section: 'Account' },
  { label: 'Help & Support', to: '/admin/help', icon: 'help' },
]
