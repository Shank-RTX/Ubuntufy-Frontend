import type { NavItem } from './Sidebar'

export const parentNavItems: NavItem[] = [
  { label: 'Dashboard', to: '/parent', icon: 'dashboard', section: 'Main' },
  { label: 'My Children', to: '/parent/children', icon: 'group', badge: '2' },
  { label: 'Marks', to: '/parent/marks', icon: 'star' },
  { label: 'Attendance', to: '/parent/attendance', icon: 'calendar_check' },
  { label: 'Announcements', to: '/parent/announcements', icon: 'campaign', section: 'School', badge: '3' },
  { label: 'Messages', to: '/parent/messages', icon: 'chat', badge: '2' },
  { label: 'School Calendar', to: '/parent/calendar', icon: 'event' },
  { label: 'My Profile', to: '/parent/profile', icon: 'person', section: 'Account' },
  { label: 'Help & Support', to: '/parent/help', icon: 'help' },
]
