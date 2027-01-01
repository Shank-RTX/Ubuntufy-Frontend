import { createContext, useContext } from 'react'

export interface AdminShellContextValue {
  globalQuery: string
  setGlobalQuery: (value: string) => void
  showToast: (message: string, isError?: boolean) => void
  pendingCount: number
  setPendingCount: (count: number) => void
  unreadCount: number
  setUnreadCount: (count: number) => void
  openNotifDropdown: () => void
  openClassesModal: () => void
  focusGlobalSearch: () => void
}

export const AdminShellContext = createContext<AdminShellContextValue>({
  globalQuery: '',
  setGlobalQuery: () => {},
  showToast: () => {},
  pendingCount: 5,
  setPendingCount: () => {},
  unreadCount: 14,
  setUnreadCount: () => {},
  openNotifDropdown: () => {},
  openClassesModal: () => {},
  focusGlobalSearch: () => {},
})

export function useAdminShell() {
  return useContext(AdminShellContext)
}
