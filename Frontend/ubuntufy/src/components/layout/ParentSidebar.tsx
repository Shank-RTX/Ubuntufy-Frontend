import type { NavItem } from './Sidebar'

export const parentNavItems: NavItem[] = [
  { label: 'Dashboard', to: '/parent', icon: 'dashboard', section: 'My Child' },
  { label: 'Child Summary', to: '/parent/child', icon: 'person' },
  { label: 'Marks', to: '/parent/marks', icon: 'star' },
  { label: 'Attendance', to: '/parent/attendance', icon: 'calendar_check' },
  { label: 'Teacher Notes', to: '/parent/notes', icon: 'note', section: 'Updates' },
  { label: 'Announcements', to: '/parent/announcements', icon: 'campaign' },
  { label: 'Notifications', to: '/parent/notifications', icon: 'notifications', badge: '3' },
]
