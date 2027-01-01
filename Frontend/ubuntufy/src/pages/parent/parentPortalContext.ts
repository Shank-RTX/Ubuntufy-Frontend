import { createContext, useContext } from 'react'
import type {
  ParentChildRecord,
  ParentMessageRecord,
  ParentNoticeRecord,
  ParentPreferences,
  ParentProfileData,
} from './parentPortalData'
import { CHILDREN, INITIAL_MESSAGES, INITIAL_NOTICES, INITIAL_PARENT, INITIAL_PARENT_PREFS } from './parentPortalData'

export interface ParentPortalContextValue {
  selectedChildId: string
  currentChild: ParentChildRecord
  selectChild: (id: string, silent?: boolean) => void
  notices: ParentNoticeRecord[]
  unreadNoticesCount: number
  markNoticeRead: (id: string) => void
  markAllRead: () => void
  messages: ParentMessageRecord[]
  unreadMessagesCount: number
  sendMessage: (teacher: string, subject: string, body: string) => void
  parent: ParentProfileData
  updateParent: (next: Partial<ParentProfileData>) => void
  prefs: ParentPreferences
  togglePref: (key: keyof ParentPreferences) => void
  globalQuery: string
  setGlobalQuery: (q: string) => void
  openMessageModal: (teacherHint?: string, childHint?: string) => void
  openExportModal: () => void
  openChildDrawer: (childId: string) => void
  openLogoutModal: () => void
  showToast: (msg: string, bg?: string) => void
}

export const ParentPortalContext = createContext<ParentPortalContextValue>({
  selectedChildId: CHILDREN[0].id,
  currentChild: CHILDREN[0],
  selectChild: () => {},
  notices: INITIAL_NOTICES,
  unreadNoticesCount: 3,
  markNoticeRead: () => {},
  markAllRead: () => {},
  messages: INITIAL_MESSAGES,
  unreadMessagesCount: 2,
  sendMessage: () => {},
  parent: INITIAL_PARENT,
  updateParent: () => {},
  prefs: INITIAL_PARENT_PREFS,
  togglePref: () => {},
  globalQuery: '',
  setGlobalQuery: () => {},
  openMessageModal: () => {},
  openExportModal: () => {},
  openChildDrawer: () => {},
  openLogoutModal: () => {},
  showToast: () => {},
})

export function useParentPortal() {
  return useContext(ParentPortalContext)
}
