import type { NavItem } from './Sidebar'

export const adminNavItems: NavItem[] = [
  { label: 'Dashboard', to: '/admin', icon: 'dashboard', section: 'School' },
  { label: 'Students', to: '/admin/students', icon: 'group', badge: '10' },
  { label: 'Teachers & Users', to: '/admin/teachers', icon: 'person_book' },
  { label: 'Announcements', to: '/admin/announcements', icon: 'campaign', section: 'Communication' },
  { label: 'Notifications', to: '/admin/notifications', icon: 'bell', badge: '3' },
  { label: 'SMS Logs', to: '/admin/sms-logs', icon: 'sms' },
  { label: 'Reports & Exports', to: '/admin/reports', icon: 'assessment', section: 'Administration' },
  { label: 'School Settings', to: '/admin/settings', icon: 'settings' },
  { label: 'Audit Log', to: '/admin/audit', icon: 'history' },
  { label: 'Help & Support', to: '/admin/help', icon: 'help' },
  { label: 'Profile', to: '/admin/profile', icon: 'user', section: 'Account' },
]
