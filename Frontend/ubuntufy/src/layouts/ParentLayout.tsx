import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import {
  CHILDREN,
  INITIAL_MESSAGES,
  INITIAL_NOTICES,
  INITIAL_PARENT,
  INITIAL_PARENT_PREFS,
  TEACHER_OPTIONS,
  parentInitials,
  type ParentChildRecord,
  type ParentMessageRecord,
  type ParentNoticeRecord,
  type ParentPreferences,
  type ParentProfileData,
} from '../pages/parent/parentPortalData'
import { ParentPortalContext, useParentPortal } from '../pages/parent/parentPortalContext'
import '../pages/parent/parentPortal.css'

const ROUTE_TITLES: Array<{ match: (p: string) => boolean; title: string; sub: string | ((name: string) => string) }> = [
  { match: (p) => p === '/parent' || p === '/parent/', title: 'Dashboard', sub: 'Family Overview' },
  { match: (p) => p.startsWith('/parent/child'), title: 'My Children', sub: 'Academic overview of your children.' },
  { match: (p) => p.startsWith('/parent/marks'), title: 'Academic Results', sub: 'Term results shared by class teachers.' },
  { match: (p) => p.startsWith('/parent/attendance'), title: 'Attendance Record', sub: 'Daily register and term attendance summary.' },
  { match: (p) => p.startsWith('/parent/announcements') || p.startsWith('/parent/notifications'), title: 'School Announcements', sub: 'Official notices from the school and teachers.' },
  { match: (p) => p.startsWith('/parent/messages') || p.startsWith('/parent/notes'), title: 'Messages', sub: 'Conversations with your children’s teachers.' },
  { match: (p) => p.startsWith('/parent/calendar'), title: 'School Calendar', sub: 'Key dates and school events for Term 4.' },
  { match: (p) => p.startsWith('/parent/profile'), title: 'My Parent Profile', sub: (name) => `${name} · Parent account.` },
  { match: (p) => p.startsWith('/parent/help'), title: 'Help & Technical Support', sub: 'Ubuntufy parent knowledge base and support.' },
]

export function ParentPortalProvider({ children }: { children: ReactNode }) {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const [selectedChildId, setSelectedChildId] = useState(CHILDREN[0].id)
  const [notices, setNotices] = useState<ParentNoticeRecord[]>(INITIAL_NOTICES)
  const [messages, setMessages] = useState<ParentMessageRecord[]>(INITIAL_MESSAGES)
  const [parent, setParent] = useState<ParentProfileData>(INITIAL_PARENT)
  const [prefs, setPrefs] = useState<ParentPreferences>(INITIAL_PARENT_PREFS)
  const [globalQuery, setGlobalQuery] = useState('')

  const [drawerChildId, setDrawerChildId] = useState<string | null>(null)
  const [drawerTab, setDrawerTab] = useState<'overview' | 'marks' | 'attendance' | 'contact'>('overview')
  const [msgModalOpen, setMsgModalOpen] = useState(false)
  const [msgTeacher, setMsgTeacher] = useState(TEACHER_OPTIONS[0])
  const [msgChild, setMsgChild] = useState(`${CHILDREN[0].name} · Grade ${CHILDREN[0].stream}`)
  const [msgSubject, setMsgSubject] = useState('')
  const [msgBody, setMsgBody] = useState('')

  const [exportOpen, setExportOpen] = useState(false)
  const [exportType, setExportType] = useState('Term 4 Academic Results')
  const [exportFormat, setExportFormat] = useState('PDF Document')

  const [logoutOpen, setLogoutOpen] = useState(false)
  const [toastState, setToastState] = useState<{ msg: string; bg: string; show: boolean }>({
    msg: '',
    bg: 'var(--surface-lowest)',
    show: false,
  })

  const currentChild = CHILDREN.find((c) => c.id === selectedChildId) || CHILDREN[0]
  const drawerChild: ParentChildRecord | null = drawerChildId ? (CHILDREN.find((c) => c.id === drawerChildId) || null) : null
  const unreadNoticesCount = notices.filter((n) => n.unread).length
  const unreadMessagesCount = messages.filter((m) => m.unread).length

  const showToast = useCallback((msg: string, bg = 'var(--surface-lowest)') => {
    setToastState({ msg, bg, show: true })
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    toastTimerRef.current = setTimeout(() => {
      setToastState((prev) => ({ ...prev, show: false }))
    }, 3200)
  }, [])

  useEffect(() => () => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
  }, [])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerChildId(null)
        setMsgModalOpen(false)
        setExportOpen(false)
        setLogoutOpen(false)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  function selectChild(id: string, silent = false) {
    setSelectedChildId(id)
    const found = CHILDREN.find((c) => c.id === id)
    if (!silent && found) showToast(`Now viewing ${found.name}.`, 'var(--surface-mid)')
  }

  function markNoticeRead(id: string) {
    setNotices((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)))
  }

  function markAllRead() {
    setNotices((prev) => prev.map((n) => ({ ...n, unread: false })))
    setMessages((prev) => prev.map((m) => ({ ...m, unread: false })))
    showToast('All notifications marked as read.', 'var(--surface-mid)')
  }

  function sendMessage(teacher: string, subject: string, body: string) {
    setMessages((prev) => [{ teacher, subject, body, date: 'Just now', unread: false }, ...prev])
  }

  function updateParent(next: Partial<ParentProfileData>) {
    setParent((prev) => ({ ...prev, ...next }))
  }

  function togglePref(key: keyof ParentPreferences) {
    setPrefs((prev) => ({ ...prev, [key]: !prev[key] }))
    showToast('Preference updated for this session.', 'var(--surface-mid)')
  }

  function openMessageModal(teacherHint?: string, childHint?: string) {
    if (teacherHint) {
      const match = TEACHER_OPTIONS.find((o) => o.toLowerCase().includes(teacherHint.toLowerCase()))
      if (match) setMsgTeacher(match)
    }
    if (childHint) {
      const childOptions = CHILDREN.map((c) => `${c.name} · Grade ${c.stream}`)
      const match = childOptions.find((o) => o.toLowerCase().includes(childHint.toLowerCase()))
      if (match) setMsgChild(match)
    }
    setMsgModalOpen(true)
  }

  function openChildDrawer(childId: string) {
    setDrawerTab('overview')
    setDrawerChildId(childId)
  }

  function handleSendMessageSubmit(e: FormEvent) {
    e.preventDefault()
    const teacherName = msgTeacher.split(' · ')[0]
    sendMessage(teacherName, msgSubject.trim(), msgBody.trim())
    setMsgSubject('')
    setMsgBody('')
    setMsgModalOpen(false)
    showToast(`Message sent to ${teacherName}.`, 'var(--green-bg)')
  }

  function handleDownloadReport() {
    setExportOpen(false)
    showToast(`Generating ${exportType}. Download started!`, 'var(--green-bg)')
  }

  function handleConfirmLogout() {
    setLogoutOpen(false)
    logout()
    showToast('Signed out safely. Returning to portal selection...', 'var(--surface-mid)')
    navigate('/portal-selection', { replace: true })
  }

  return (
    <ParentPortalContext.Provider
      value={{
        selectedChildId,
        currentChild,
        selectChild,
        notices,
        unreadNoticesCount,
        markNoticeRead,
        markAllRead,
        messages,
        unreadMessagesCount,
        sendMessage,
        parent,
        updateParent,
        prefs,
        togglePref,
        globalQuery,
        setGlobalQuery,
        openMessageModal,
        openExportModal: () => setExportOpen(true),
        openChildDrawer,
        openLogoutModal: () => setLogoutOpen(true),
        showToast,
      }}
    >
      <div className="prt-shell">
        {children}

        {/* Child Details Drawer */}
        <div
          className={`drawer-overlay${drawerChild ? ' open' : ''}`}
          onClick={(e) => { if (e.target === e.currentTarget) setDrawerChildId(null) }}
        >
          {drawerChild && (
            <div className="drawer" onClick={(e) => e.stopPropagation()}>
              <div className="drawer-hero">
                <button type="button" className="drawer-close" onClick={() => setDrawerChildId(null)} aria-label="Close"><i className="ti ti-x" /></button>
                <div className="drawer-av">{parentInitials(drawerChild.name)}</div>
                <div className="drawer-name">{drawerChild.name}</div>
                <div className="drawer-meta-row">
                  <span><i className="ti ti-id" /> {drawerChild.id}</span>
                  <span>•</span>
                  <span><i className="ti ti-school" /> Grade {drawerChild.stream}</span>
                </div>
              </div>
              <div className="tabs">
                {(['overview', 'marks', 'attendance', 'contact'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    className={`tab${drawerTab === tab ? ' active' : ''}`}
                    onClick={() => setDrawerTab(tab)}
                  >
                    {tab === 'overview' ? 'Overview' : tab === 'marks' ? 'Marks' : tab === 'attendance' ? 'Attendance' : 'School Contact'}
                  </button>
                ))}
              </div>
              <div className="drawer-body">
                {drawerTab === 'overview' && (
                  <div className="tab-panel active">
                    <div>
                      <div className="drawer-section-title">Academic Summary</div>
                      <div className="drawer-info-grid">
                        <div className="info-block"><span className="info-label">Attendance Rate</span><span className="info-val">{drawerChild.attendance}%</span></div>
                        <div className="info-block"><span className="info-label">Term Average</span><span className="info-val">{drawerChild.average}%</span></div>
                        <div className="info-block"><span className="info-label">Subjects</span><span className="info-val">{drawerChild.subjects}</span></div>
                        <div className="info-block"><span className="info-label">Class Teacher</span><span className="info-val">{drawerChild.teacher}</span></div>
                      </div>
                    </div>
                  </div>
                )}
                {drawerTab === 'marks' && (
                  <div className="tab-panel active">
                    <div className="drawer-section-title">Recent Results</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {drawerChild.marks.slice(0, 4).map((m) => (
                        <div
                          key={`${m.subject}-${m.assessment}`}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            padding: '10px 12px',
                            background: 'var(--surface-mid)',
                            border: '1px solid var(--border-subtle)',
                            borderRadius: 'var(--r)',
                            fontSize: 12.5,
                          }}
                        >
                          <span>{m.subject} · {m.assessment}</span>
                          <strong style={{ color: 'var(--primary)' }}>{m.score}%</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {drawerTab === 'attendance' && (
                  <div className="tab-panel active">
                    <div className="drawer-section-title">Term 4 Attendance</div>
                    <div style={{ fontSize: 13, lineHeight: 1.6, color: 'var(--muted)' }}>
                      Recorded attendance for {drawerChild.name}: {drawerChild.present} days present, {drawerChild.late} late and {drawerChild.absent} absent across Term 4. Overall rate: {drawerChild.attendance}%.
                    </div>
                  </div>
                )}
                {drawerTab === 'contact' && (
                  <div className="tab-panel active">
                    <div className="drawer-section-title">School Contact</div>
                    <div className="drawer-info-grid">
                      <div className="info-block"><span className="info-label">Class Teacher</span><span className="info-val">{drawerChild.teacher}</span></div>
                      <div className="info-block"><span className="info-label">Grade Head</span><span className="info-val">Mr. T. Mabaso</span></div>
                      <div className="info-block" style={{ gridColumn: '1 / -1' }}><span className="info-label">School Office</span><span className="info-val">011 555 0192 · office@westridgehigh.edu.za</span></div>
                    </div>
                  </div>
                )}
              </div>
              <div className="drawer-actions">
                <button
                  type="button"
                  className="btn-navy"
                  style={{ flex: 1 }}
                  onClick={() => openMessageModal(drawerChild.teacher, drawerChild.name)}
                >
                  <i className="ti ti-message" /> Message Teacher
                </button>
                <button type="button" className="btn-outline" onClick={() => setDrawerChildId(null)}>
                  <i className="ti ti-x" /> Close
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Message Teacher Modal */}
        <div
          className={`overlay${msgModalOpen ? ' open' : ''}`}
          onClick={(e) => { if (e.target === e.currentTarget) setMsgModalOpen(false) }}
        >
          <div className="sheet">
            <div className="sheet-hd">
              <span className="sheet-title">Message a Teacher</span>
              <button type="button" className="sheet-close" onClick={() => setMsgModalOpen(false)}><i className="ti ti-x" /></button>
            </div>
            <form onSubmit={handleSendMessageSubmit}>
              <div className="field">
                <label>Teacher</label>
                <select value={msgTeacher} onChange={(e) => setMsgTeacher(e.target.value)}>
                  {TEACHER_OPTIONS.map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Regarding</label>
                <select value={msgChild} onChange={(e) => setMsgChild(e.target.value)}>
                  {CHILDREN.map((c) => <option key={c.id}>{c.name} · Grade {c.stream}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Subject</label>
                <input type="text" required placeholder="Brief subject" value={msgSubject} onChange={(e) => setMsgSubject(e.target.value)} />
              </div>
              <div className="field">
                <label>Message</label>
                <textarea rows={4} required placeholder="Type your message..." value={msgBody} onChange={(e) => setMsgBody(e.target.value)} />
              </div>
              <div className="sheet-actions">
                <button type="button" className="btn-outline" style={{ flex: 1 }} onClick={() => setMsgModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-navy" style={{ flex: 2 }}><i className="ti ti-send" /> Send Message</button>
              </div>
            </form>
          </div>
        </div>

        {/* Export Modal */}
        <div
          className={`overlay${exportOpen ? ' open' : ''}`}
          onClick={(e) => { if (e.target === e.currentTarget) setExportOpen(false) }}
        >
          <div className="sheet" style={{ width: 480 }}>
            <div className="sheet-hd">
              <span className="sheet-title">Download Parent Report</span>
              <button type="button" className="sheet-close" onClick={() => setExportOpen(false)}><i className="ti ti-x" /></button>
            </div>
            <div className="field">
              <label>Report Type</label>
              <select value={exportType} onChange={(e) => setExportType(e.target.value)}>
                <option>Term 4 Academic Results</option>
                <option>Attendance Summary</option>
                <option>Child Profile Summary</option>
              </select>
            </div>
            <div className="field">
              <label>Format</label>
              <select value={exportFormat} onChange={(e) => setExportFormat(e.target.value)}>
                <option>PDF Document</option>
                <option>Excel / CSV Spreadsheet</option>
              </select>
            </div>
            <div className="sheet-actions">
              <button type="button" className="btn-outline" style={{ flex: 1 }} onClick={() => setExportOpen(false)}>Close</button>
              <button type="button" className="btn-navy" style={{ flex: 2 }} onClick={handleDownloadReport}><i className="ti ti-download" /> Generate &amp; Download</button>
            </div>
          </div>
        </div>

        {/* Logout Confirmation Modal */}
        <div
          className={`overlay${logoutOpen ? ' open' : ''}`}
          onClick={(e) => { if (e.target === e.currentTarget) setLogoutOpen(false) }}
        >
          <div className="sheet" style={{ width: 420 }}>
            <div className="sheet-hd">
              <span className="sheet-title">Confirm Logout</span>
              <button type="button" className="sheet-close" onClick={() => setLogoutOpen(false)}><i className="ti ti-x" /></button>
            </div>
            <p style={{ fontSize: 13.5, color: 'var(--muted)', lineHeight: 1.6 }}>
              Are you sure you want to sign out of {parent.title} {parent.fullName}&apos;s Parent Portal session?
            </p>
            <div className="sheet-actions">
              <button type="button" className="btn-outline" style={{ flex: 1 }} onClick={() => setLogoutOpen(false)}>Stay Signed In</button>
              <button
                type="button"
                className="btn-navy"
                style={{ flex: 1, background: 'var(--red-bg)', color: 'var(--red)', boxShadow: 'none' }}
                onClick={handleConfirmLogout}
              >
                <i className="ti ti-logout" /> Log Out
              </button>
            </div>
          </div>
        </div>

        {/* Toast */}
        <div className={`toast${toastState.show ? ' show' : ''}`} style={{ background: toastState.bg }}>
          <i className="ti ti-check" />
          <span>{toastState.msg}</span>
        </div>
      </div>
    </ParentPortalContext.Provider>
  )
}

export default function ParentLayout({
  children,
  showFullFooter = false,
}: {
  children: ReactNode
  showFullFooter?: boolean
}) {
  const location = useLocation()
  const navigate = useNavigate()
  const searchRef = useRef<HTMLInputElement>(null)
  const notifRef = useRef<HTMLDivElement>(null)
  const profileRef = useRef<HTMLDivElement>(null)

  const {
    parent,
    unreadNoticesCount,
    unreadMessagesCount,
    markAllRead,
    globalQuery,
    setGlobalQuery,
    openMessageModal,
    openLogoutModal,
  } = useParentPortal()

  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('ubuntufy_parent_sidebar_collapsed') === '1')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  useEffect(() => {
    localStorage.setItem('ubuntufy_parent_sidebar_collapsed', collapsed ? '1' : '0')
  }, [collapsed])

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node
      if (notifRef.current && !notifRef.current.contains(target)) setNotifOpen(false)
      if (profileRef.current && !profileRef.current.contains(target)) setProfileOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const typing = Boolean(target && /input|textarea|select/i.test(target.tagName))
      if (e.key === '/' && !typing) {
        e.preventDefault()
        searchRef.current?.focus()
      }
      if (e.key === 'Escape') {
        setNotifOpen(false)
        setProfileOpen(false)
        setMobileOpen(false)
      }
    }
    document.addEventListener('click', onDocClick)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('click', onDocClick)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  const displayName = `${parent.title} ${parent.fullName}`
  const av = parentInitials(parent.fullName)
  const routeInfo = ROUTE_TITLES.find((r) => r.match(location.pathname)) ?? ROUTE_TITLES[0]
  const topbarSub = typeof routeInfo.sub === 'function' ? routeInfo.sub(displayName) : routeInfo.sub

  return (
    <>
      <div className={`sidebar-backdrop${mobileOpen ? ' open' : ''}`} onClick={() => setMobileOpen(false)} role="presentation" />

      <button
        type="button"
        className={`sidebar-toggle${collapsed ? ' collapsed' : ''}`}
        id="sidebar-toggle"
        title="Toggle sidebar"
        onClick={() => setCollapsed((c) => !c)}
      >
        <i className={`ti ${collapsed ? 'ti-chevron-right' : 'ti-chevron-left'}`} aria-hidden="true" />
      </button>

      <aside className={`sidebar${collapsed ? ' collapsed' : ''}${mobileOpen ? ' mobile-open' : ''}`} id="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon"><span>U</span></div>
          <div className="brand-text">
            <div className="brand-name">ubuntu<em>fy</em> <span className="portal-badge">Parent</span></div>
            <div className="brand-sub">Westridge High School</div>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Parent navigation">
          <div className="nav-section-title">Main</div>
          <NavLink to="/parent" end className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} data-label="Dashboard" onClick={() => setMobileOpen(false)}>
            <i className="ti ti-layout-dashboard" aria-hidden="true" /><span className="nl">Dashboard</span>
          </NavLink>
          <NavLink to="/parent/children" className={({ isActive }) => `nav-link${isActive || location.pathname === '/parent/child' ? ' active' : ''}`} data-label="My Children" onClick={() => setMobileOpen(false)}>
            <i className="ti ti-users" aria-hidden="true" /><span className="nl">My Children</span><span className="nav-pill-badge">2</span>
          </NavLink>
          <NavLink to="/parent/marks" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} data-label="Marks" onClick={() => setMobileOpen(false)}>
            <i className="ti ti-star" aria-hidden="true" /><span className="nl">Marks</span>
          </NavLink>
          <NavLink to="/parent/attendance" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} data-label="Attendance" onClick={() => setMobileOpen(false)}>
            <i className="ti ti-calendar-check" aria-hidden="true" /><span className="nl">Attendance</span>
          </NavLink>

          <div className="nav-section-title">School</div>
          <NavLink to="/parent/announcements" className={({ isActive }) => `nav-link${isActive || location.pathname === '/parent/notifications' ? ' active' : ''}`} data-label="Announcements" onClick={() => setMobileOpen(false)}>
            <i className="ti ti-speakerphone" aria-hidden="true" /><span className="nl">Announcements</span>
            {unreadNoticesCount > 0 && <span className="nav-pill-badge alert">{unreadNoticesCount}</span>}
          </NavLink>
          <NavLink to="/parent/messages" className={({ isActive }) => `nav-link${isActive || location.pathname === '/parent/notes' ? ' active' : ''}`} data-label="Messages" onClick={() => setMobileOpen(false)}>
            <i className="ti ti-message" aria-hidden="true" /><span className="nl">Messages</span>
            {unreadMessagesCount > 0 && <span className="nav-pill-badge amber">{unreadMessagesCount}</span>}
          </NavLink>
          <NavLink to="/parent/calendar" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} data-label="School Calendar" onClick={() => setMobileOpen(false)}>
            <i className="ti ti-calendar-event" aria-hidden="true" /><span className="nl">School Calendar</span>
          </NavLink>

          <div className="nav-section-title">Account</div>
          <NavLink to="/parent/profile" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} data-label="My Profile" onClick={() => setMobileOpen(false)}>
            <i className="ti ti-user" aria-hidden="true" /><span className="nl">My Profile</span>
          </NavLink>
          <NavLink to="/parent/help" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} data-label="Help & Support" onClick={() => setMobileOpen(false)}>
            <i className="ti ti-help-circle" aria-hidden="true" /><span className="nl">Help &amp; Support</span>
          </NavLink>
          <button type="button" className="nav-link" data-label="Logout" onClick={() => { setMobileOpen(false); openLogoutModal() }}>
            <i className="ti ti-logout" aria-hidden="true" /><span className="nl">Logout</span>
          </button>
        </nav>

        <div className="sidebar-bottom">
          <button type="button" className="start-btn" onClick={() => { setMobileOpen(false); openMessageModal() }}>
            <i className="ti ti-message" aria-hidden="true" /><span className="sb-text">Message a Teacher</span>
          </button>
          <div className="school-meta-pill">
            <i className="ti ti-building" aria-hidden="true" /><span className="school-meta-text">EMIS: 700231904 · Term 4</span>
          </div>
        </div>
      </aside>

      <div className={`main${collapsed ? ' collapsed' : ''}`} id="main">
        <header className="topbar">
          <div className="topbar-left">
            <button type="button" className="mobile-menu-btn" title="Open navigation" onClick={() => setMobileOpen((o) => !o)}>
              <i className="ti ti-menu-2" aria-hidden="true" />
            </button>
            <div className="topbar-title-wrap">
              <div className="topbar-title">{routeInfo.title}</div>
              <div className="topbar-sub">{topbarSub}</div>
            </div>
          </div>

          <div className="search-bar">
            <i className="ti ti-search" aria-hidden="true" />
            <input
              ref={searchRef}
              type="text"
              placeholder="Search results, notices, children..."
              value={globalQuery}
              onChange={(e) => setGlobalQuery(e.target.value)}
            />
            <span className="search-shortcut">/</span>
          </div>

          <div className="topbar-right">
            <div className="topbar-chip"><i className="ti ti-calendar" aria-hidden="true" /><span>Term 4 · Week 6</span></div>
            <button type="button" className="btn-navy" style={{ padding: '8px 14px', fontSize: 12 }} onClick={() => openMessageModal()}>
              <i className="ti ti-send" aria-hidden="true" /> Contact Teacher
            </button>

            <div ref={notifRef} style={{ position: 'relative' }}>
              <button
                type="button"
                className="topbar-icon"
                title="Notifications"
                onClick={(e) => { e.stopPropagation(); setProfileOpen(false); setNotifOpen((o) => !o) }}
              >
                <i className="ti ti-bell" aria-hidden="true" />
                {unreadNoticesCount > 0 && <span className="notif-badge-pill">{unreadNoticesCount}</span>}
              </button>
              <div className={`notif-dropdown${notifOpen ? ' open' : ''}`} style={{ top: 48, right: -4 }}>
                <div className="notif-head">
                  <span className="notif-title">Notifications ({unreadNoticesCount} unread)</span>
                  <button type="button" className="notif-mark-read" style={{ background: 'transparent', border: 'none' }} onClick={markAllRead}>Mark all read</button>
                </div>
                <div className="notif-list">
                  <button type="button" className={`notif-item${unreadNoticesCount > 0 ? ' unread' : ''}`} onClick={() => { setNotifOpen(false); navigate('/parent/announcements') }}>
                    <div className="notif-item-icon" style={{ background: 'var(--amber-bg)', color: 'var(--amber-soft)' }}><i className="ti ti-speakerphone" /></div>
                    <div><div className="notif-item-title">Term 4 exam timetable released</div><div className="notif-item-time">25 minutes ago · Announcements</div></div>
                  </button>
                  <button type="button" className={`notif-item${unreadNoticesCount > 0 ? ' unread' : ''}`} onClick={() => { setNotifOpen(false); navigate('/parent/marks') }}>
                    <div className="notif-item-icon" style={{ background: 'var(--green-bg)', color: 'var(--green)' }}><i className="ti ti-star" /></div>
                    <div><div className="notif-item-title">New Mathematics result for Bandile</div><div className="notif-item-time">2 hours ago · Grade 8A</div></div>
                  </button>
                  <button type="button" className={`notif-item${unreadNoticesCount > 0 ? ' unread' : ''}`} onClick={() => { setNotifOpen(false); navigate('/parent/messages') }}>
                    <div className="notif-item-icon" style={{ background: 'var(--blue-bg)', color: 'var(--primary)' }}><i className="ti ti-message" /></div>
                    <div><div className="notif-item-title">Reply from Mrs. Mashaba</div><div className="notif-item-time">Yesterday · Messages</div></div>
                  </button>
                </div>
              </div>
            </div>

            <Link to="/parent/help" className="topbar-icon" title="Help">
              <i className="ti ti-help-circle" aria-hidden="true" />
            </Link>

            <div ref={profileRef} style={{ position: 'relative' }}>
              <button
                type="button"
                className="topbar-user"
                onClick={(e) => { e.stopPropagation(); setNotifOpen(false); setProfileOpen((o) => !o) }}
              >
                <div>
                  <div className="user-name">{displayName}</div>
                  <div className="user-role">Parent / Guardian</div>
                </div>
                <div className="user-avatar">{av}</div>
                <i className="ti ti-chevron-down user-chevron" aria-hidden="true" />
              </button>
              <div className={`profile-dropdown${profileOpen ? ' open' : ''}`} style={{ top: 48, right: -4 }}>
                <div className="pdrop-header">
                  <div className="pdrop-name">{displayName}</div>
                  <div className="pdrop-email">{parent.email}</div>
                  <div className="pdrop-school"><i className="ti ti-school" /> Westridge High School · Parent</div>
                </div>
                <div className="pdrop-menu">
                  <Link className="pdrop-item" to="/parent/profile" onClick={() => setProfileOpen(false)}><i className="ti ti-user" /> My Parent Profile</Link>
                  <Link className="pdrop-item" to="/parent/children" onClick={() => setProfileOpen(false)}><i className="ti ti-users" /> My Children</Link>
                  <div className="pdrop-divider" />
                  <Link className="pdrop-item" to="/portal-selection" onClick={() => setProfileOpen(false)}><i className="ti ti-switch-horizontal" /> Switch Portal</Link>
                  <button type="button" className="pdrop-item logout" onClick={() => { setProfileOpen(false); openLogoutModal() }}><i className="ti ti-logout" /> Logout</button>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="page-view active">
          <div className="content-scroll">
            {children}
          </div>
          <footer className="footer">
            <div className="footer-left">
              <span><span className="status-dot" /> System Status: Online</span>
              {showFullFooter && <span><i className="ti ti-building" /> Westridge High School · Circuit 04</span>}
            </div>
            <div className="footer-right">
              {showFullFooter
                ? '© 2026 Ubuntufy School Management Platform · V2.8.2 Parent Suite'
                : '© 2026 Ubuntufy Parent Suite'}
            </div>
          </footer>
        </div>
      </div>
    </>
  )
}
