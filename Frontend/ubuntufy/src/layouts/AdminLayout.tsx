import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { CLASSES, INITIAL_NOTICES, type AdminNoticeRecord } from '../pages/admin/adminDashboardData'
import { AdminShellContext } from '../pages/admin/adminShellContext'
import '../pages/admin/adminShell.css'

const NOTIF_ICON_STYLES: Record<AdminNoticeRecord['colour'], string> = {
  amber: 'background:var(--amber-bg);color:var(--amber-soft);',
  red: 'background:var(--red-bg);color:var(--red);',
  blue: 'background:var(--surface-mid);color:var(--primary);',
  green: 'background:var(--green-bg);color:var(--green);',
  purple: 'background:var(--purple-bg);color:var(--purple);',
}

const NOTIF_TABLER_ICONS: Record<string, string> = {
  person_add: 'ti-user-plus',
  warning: 'ti-alert-triangle',
  fact_check: 'ti-clipboard-check',
  cloud_done: 'ti-database-export',
  event: 'ti-calendar-event',
}

export interface AdminLayoutProps {
  children: ReactNode
  topbarTitle?: string
  topbarSub?: string
  searchPlaceholder?: string
  searchShortcut?: string
  onSearchChange?: (value: string) => void
  onAdmitClick?: () => void
  onClassesClick?: () => void
  pendingBadge?: number
  unreadBadge?: number
}

export default function AdminLayout({
  children,
  topbarTitle = 'Dashboard',
  topbarSub = 'Administrative Overview',
  searchPlaceholder = 'Search registrations, classes or activity...',
  searchShortcut = '/',
  onSearchChange,
  onAdmitClick,
  onClassesClick,
  pendingBadge,
  unreadBadge,
}: AdminLayoutProps) {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const searchRef = useRef<HTMLInputElement>(null)
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const notifWrapRef = useRef<HTMLDivElement>(null)
  const profileWrapRef = useRef<HTMLDivElement>(null)

  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('ubuntufy_sidebar_collapsed') === '1')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)
  const [classesOpen, setClassesOpen] = useState(false)
  const [globalQuery, setGlobalQuery] = useState('')
  const [notices, setNotices] = useState<AdminNoticeRecord[]>(INITIAL_NOTICES)
  const [pendingCount, setPendingCount] = useState(5)
  const [unreadCount, setUnreadCount] = useState(14)
  const [toastState, setToastState] = useState<{ msg: string; isError: boolean; show: boolean }>({
    msg: '',
    isError: false,
    show: false,
  })

  const effectivePending = pendingBadge ?? pendingCount
  const effectiveUnread = unreadBadge ?? unreadCount

  useEffect(() => {
    localStorage.setItem('ubuntufy_sidebar_collapsed', collapsed ? '1' : '0')
  }, [collapsed])

  const showToast = useCallback((msg: string, isError = false) => {
    setToastState({ msg, isError, show: true })
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    toastTimerRef.current = setTimeout(() => {
      setToastState((prev) => ({ ...prev, show: false }))
    }, 3500)
  }, [])

  useEffect(() => () => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
  }, [])

  useEffect(() => {
    const onDocClick = (event: MouseEvent) => {
      const target = event.target as Node
      if (notifWrapRef.current && !notifWrapRef.current.contains(target)) setNotifOpen(false)
      if (profileWrapRef.current && !profileWrapRef.current.contains(target)) setProfileOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const typing = Boolean(target && /input|textarea|select/i.test(target.tagName))
      if ((event.key === '/' && !typing) || (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey))) {
        event.preventDefault()
        searchRef.current?.focus()
      }
      if (event.key === 'Escape') {
        setNotifOpen(false)
        setProfileOpen(false)
        setLogoutOpen(false)
        setClassesOpen(false)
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

  function handleSearch(val: string) {
    setGlobalQuery(val)
    onSearchChange?.(val)
  }

  function handleAdmit() {
    setMobileOpen(false)
    if (onAdmitClick) {
      onAdmitClick()
    } else {
      navigate('/admin/students?admit=1')
    }
  }

  function handleClasses() {
    setMobileOpen(false)
    if (onClassesClick) {
      onClassesClick()
    } else {
      setClassesOpen(true)
    }
  }

  function handleOpenNotifItem(idx: number) {
    const item = notices[idx]
    if (!item) return
    if (item.unread && unreadCount > 0) {
      setNotices((prev) => prev.map((n, i) => (i === idx ? { ...n, unread: false } : n)))
      setUnreadCount((c) => Math.max(0, c - 1))
    }
    showToast(item.title)
  }

  function handleMarkAllRead() {
    setNotices((prev) => prev.map((n) => ({ ...n, unread: false })))
    setUnreadCount(0)
    showToast('All notifications marked as read.')
  }

  function handleSignOut() {
    setLogoutOpen(false)
    logout()
    navigate('/portal-selection', { replace: true })
  }

  const classesList = CLASSES.filter((c) => {
    const q = globalQuery.trim().toLowerCase()
    return !q || `${c.name} ${c.grade} ${c.teacher}`.toLowerCase().includes(q)
  })

  return (
    <AdminShellContext.Provider
      value={{
        globalQuery,
        setGlobalQuery: handleSearch,
        showToast,
        pendingCount: effectivePending,
        setPendingCount,
        unreadCount: effectiveUnread,
        setUnreadCount,
        openNotifDropdown: () => {
          setProfileOpen(false)
          setNotifOpen(true)
        },
        openClassesModal: () => setClassesOpen(true),
        focusGlobalSearch: () => searchRef.current?.focus(),
      }}
    >
      <div className="adm-shell">
        <div
          className={`sidebar-backdrop${mobileOpen ? ' open' : ''}`}
          onClick={() => setMobileOpen(false)}
          role="presentation"
        />

        <button
          type="button"
          className={`sidebar-toggle${collapsed ? ' collapsed' : ''}`}
          id="sidebar-toggle"
          title="Toggle sidebar"
          aria-label="Toggle sidebar"
          onClick={() => setCollapsed((c) => !c)}
        >
          <i className={`ti ${collapsed ? 'ti-chevron-right' : 'ti-chevron-left'}`} aria-hidden="true" />
        </button>

        <aside className={`sidebar${collapsed ? ' collapsed' : ''}${mobileOpen ? ' mobile-open' : ''}`} id="sidebar">
          <div className="sidebar-brand">
            <div className="brand-icon"><span>U</span></div>
            <div className="brand-text">
              <div className="brand-name">ubuntu<em>fy</em> <span className="portal-badge">Admin</span></div>
              <div className="brand-sub">School Management</div>
            </div>
          </div>

          <nav className="sidebar-nav" aria-label="Admin navigation">
            <div className="nav-section-title">Main</div>
            <NavLink
              to="/admin"
              end
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              data-label="Dashboard"
              onClick={() => setMobileOpen(false)}
            >
              <i className="ti ti-layout-dashboard" />
              <span className="nl">Dashboard</span>
            </NavLink>
            <NavLink
              to="/admin/students"
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              data-label="Students"
              onClick={() => setMobileOpen(false)}
            >
              <i className="ti ti-school" />
              <span className="nl">Students</span>
            </NavLink>
            <NavLink
              to="/admin/teachers"
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              data-label="Teachers & Users"
              onClick={() => setMobileOpen(false)}
            >
              <i className="ti ti-users-group" />
              <span className="nl">Teachers &amp; Users</span>
            </NavLink>
            <button
              type="button"
              className="nav-link"
              data-label="Classes & Enrollments"
              onClick={handleClasses}
            >
              <i className="ti ti-building-store" />
              <span className="nl">Classes &amp; Enrollments</span>
              <span className="nav-pill-badge amber">{effectivePending}</span>
            </button>

            <div className="nav-section-title">Communication</div>
            <NavLink
              to="/admin/announcements"
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              data-label="Announcements"
              onClick={() => setMobileOpen(false)}
            >
              <i className="ti ti-megaphone" />
              <span className="nl">Announcements</span>
            </NavLink>
            <NavLink
              to="/admin/notifications"
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              data-label="Notifications"
              onClick={() => setMobileOpen(false)}
            >
              <i className="ti ti-bell" />
              <span className="nl">Notifications</span>
              <span className="nav-pill-badge alert">{effectiveUnread}</span>
            </NavLink>
            <NavLink
              to="/admin/sms-logs"
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              data-label="SMS Logs"
              onClick={() => setMobileOpen(false)}
            >
              <i className="ti ti-message-circle" />
              <span className="nl">SMS Logs</span>
            </NavLink>

            <div className="nav-section-title">School Management</div>
            <NavLink
              to="/admin/reports"
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              data-label="Reports & Exports"
              onClick={() => setMobileOpen(false)}
            >
              <i className="ti ti-chart-bar" />
              <span className="nl">Reports &amp; Exports</span>
            </NavLink>
            <NavLink
              to="/admin/settings"
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              data-label="School Settings"
              onClick={() => setMobileOpen(false)}
            >
              <i className="ti ti-settings" />
              <span className="nl">School Settings</span>
            </NavLink>
            <NavLink
              to="/admin/audit"
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              data-label="Audit Log"
              onClick={() => setMobileOpen(false)}
            >
              <i className="ti ti-history" />
              <span className="nl">Audit Log</span>
            </NavLink>

            <div className="nav-section-title">Account</div>
            <NavLink
              to="/admin/profile"
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              data-label="Profile"
              onClick={() => setMobileOpen(false)}
            >
              <i className="ti ti-user" />
              <span className="nl">Profile</span>
            </NavLink>
            <NavLink
              to="/admin/help"
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              data-label="Help & Support"
              onClick={() => setMobileOpen(false)}
            >
              <i className="ti ti-help-circle" />
              <span className="nl">Help &amp; Support</span>
            </NavLink>
            <button
              type="button"
              className="nav-link"
              data-label="Logout"
              onClick={() => { setMobileOpen(false); setLogoutOpen(true) }}
            >
              <i className="ti ti-logout" />
              <span className="nl">Logout</span>
            </button>
          </nav>

          <div className="sidebar-bottom">
            <button type="button" className="start-btn" onClick={handleAdmit}>
              <i className="ti ti-user-plus" aria-hidden="true" />
              <span className="sb-text">+ Admit Student</span>
            </button>
            <div className="school-meta-pill">
              <i className="ti ti-building" aria-hidden="true" />
              <span className="school-meta-text">EMIS: 700231904 · Term 4</span>
            </div>
          </div>
        </aside>

        <div className={`main${collapsed ? ' collapsed' : ''}`} id="main">
          <header className="topbar">
            <div className="topbar-left">
              <button
                type="button"
                className="mobile-menu-btn"
                title="Open navigation"
                aria-label="Open navigation"
                onClick={() => setMobileOpen((o) => !o)}
              >
                <i className="ti ti-menu-2" aria-hidden="true" />
              </button>
              <div className="topbar-title-wrap">
                <div className="topbar-title">{topbarTitle}</div>
                <div className="topbar-sub">{topbarSub}</div>
              </div>
            </div>

            <div className="search-bar">
              <i className="ti ti-search" aria-hidden="true" />
              <input
                ref={searchRef}
                type="text"
                value={globalQuery}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder={searchPlaceholder}
                autoComplete="off"
                aria-label={searchPlaceholder}
              />
              <span className="search-shortcut">{searchShortcut}</span>
            </div>

            <div className="topbar-right">
              <div className="topbar-chip">
                <i className="ti ti-calendar" aria-hidden="true" />
                <span>Term 4 · Week 6</span>
              </div>

              <div ref={notifWrapRef} style={{ position: 'relative' }}>
                <button
                  type="button"
                  className="topbar-icon"
                  title="View notifications"
                  aria-label="View notifications"
                  onClick={() => { setProfileOpen(false); setNotifOpen((o) => !o) }}
                >
                  <i className="ti ti-bell" aria-hidden="true" />
                  <span className="notif-badge-pill">{effectiveUnread}</span>
                </button>
                <div className={`notif-dropdown${notifOpen ? ' open' : ''}`} style={{ top: '48px', right: '-4px' }}>
                  <div className="notif-head">
                    <span className="notif-title">Notifications ({effectiveUnread} unread)</span>
                    <button type="button" className="notif-mark-read" onClick={handleMarkAllRead}>Mark all read</button>
                  </div>
                  <div className="notif-list">
                    {notices.map((n, i) => {
                      const styleObj = Object.fromEntries(
                        NOTIF_ICON_STYLES[n.colour]
                          .split(';')
                          .filter(Boolean)
                          .map((pair) => pair.split(':').map((s) => s.trim())),
                      )
                      return (
                        <button
                          key={n.title}
                          type="button"
                          className={`notif-item${n.unread ? ' unread' : ''}`}
                          onClick={() => handleOpenNotifItem(i)}
                        >
                          <div className="notif-item-icon" style={styleObj}>
                            <i className={`ti ${NOTIF_TABLER_ICONS[n.icon] ?? 'ti-bell'}`} />
                          </div>
                          <div>
                            <div className="notif-item-title">{n.title}</div>
                            <div className="notif-item-time">{n.time}</div>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>

              <Link to="/admin/settings" className="topbar-icon" title="School Settings" aria-label="School Settings">
                <i className="ti ti-settings" aria-hidden="true" />
              </Link>

              <div ref={profileWrapRef} style={{ position: 'relative' }}>
                <button
                  type="button"
                  className="topbar-user"
                  onClick={() => { setNotifOpen(false); setProfileOpen((o) => !o) }}
                >
                  <div>
                    <div className="user-name">Mrs. N. Khumalo</div>
                    <div className="user-role">Super Administrator</div>
                  </div>
                  <div className="user-avatar">NK</div>
                  <i className="ti ti-chevron-down user-chevron" aria-hidden="true" />
                </button>
                <div className={`profile-dropdown${profileOpen ? ' open' : ''}`} style={{ top: '48px', right: '-4px' }}>
                  <div className="pdrop-header">
                    <div className="pdrop-name">Mrs. Nomvula Khumalo</div>
                    <div className="pdrop-email">n.khumalo@westridgehigh.edu.za</div>
                    <div className="pdrop-school"><i className="ti ti-school" aria-hidden="true" /> Westridge High School · Principal</div>
                  </div>
                  <div className="pdrop-menu">
                    <Link className="pdrop-item" to="/admin/profile" onClick={() => setProfileOpen(false)}>
                      <i className="ti ti-user" /> My Administrator Profile
                    </Link>
                    <Link className="pdrop-item" to="/admin/settings" onClick={() => setProfileOpen(false)}>
                      <i className="ti ti-settings" /> School Settings
                    </Link>
                    <Link className="pdrop-item" to="/admin/audit" onClick={() => setProfileOpen(false)}>
                      <i className="ti ti-shield-check" /> System Audit Log
                    </Link>
                    <div className="pdrop-divider" />
                    <Link className="pdrop-item" to="/portal-selection" onClick={() => setProfileOpen(false)}>
                      <i className="ti ti-switch-horizontal" /> Switch Portal
                    </Link>
                    <button
                      type="button"
                      className="pdrop-item logout"
                      onClick={() => { setProfileOpen(false); setLogoutOpen(true) }}
                    >
                      <i className="ti ti-logout" /> Logout
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </header>

          <div className="page-view">
            <div className="content-scroll">
              {children}
            </div>
            <footer className="footer">
              <div className="footer-left">
                <span><span className="status-dot" /> System Status: Online</span>
                <span><i className="ti ti-refresh" style={{ fontSize: 13 }} /> SA-SAMS: Synced (08:30 AM)</span>
                <span><i className="ti ti-building" style={{ fontSize: 13 }} /> Westridge High School · Circuit 04</span>
              </div>
              <div className="footer-right">© 2026 Ubuntufy School Management Platform · V2.8.2 Admin Suite</div>
            </footer>
          </div>
        </div>

        {/* Shared All Class Streams Modal */}
        <div
          className={`overlay${classesOpen ? ' open' : ''}`}
          onClick={(e) => { if (e.target === e.currentTarget) setClassesOpen(false) }}
        >
          <div className="sheet">
            <div className="sheet-hd">
              <span className="sheet-title">All Class Streams</span>
              <button type="button" className="sheet-close" aria-label="Close" onClick={() => setClassesOpen(false)}>
                <i className="ti ti-x" />
              </button>
            </div>
            <div className="class-list">
              {classesList.map((c) => (
                <div key={c.name} className="class-list-item">
                  <span><strong>{c.name}</strong> · {c.grade} · {c.teacher}</span>
                  <span>{c.enrolled}/{c.capacity} learners</span>
                </div>
              ))}
            </div>
            <div className="sheet-actions">
              <button type="button" className="btn-navy" onClick={() => setClassesOpen(false)}>Close</button>
            </div>
          </div>
        </div>

        {/* Logout Confirmation Modal */}
        <div
          className={`overlay${logoutOpen ? ' open' : ''}`}
          onClick={(e) => { if (e.target === e.currentTarget) setLogoutOpen(false) }}
        >
          <div className="sheet">
            <div className="sheet-hd">
              <span className="sheet-title">Sign out of Admin Portal?</span>
              <button type="button" className="sheet-close" aria-label="Close" onClick={() => setLogoutOpen(false)}>
                <i className="ti ti-x" />
              </button>
            </div>
            <p style={{ fontSize: 13.5, color: 'var(--muted)', lineHeight: 1.6 }}>
              Your active administrator session on this device will end. You can sign back in anytime via the Portal Selection screen.
            </p>
            <div className="sheet-actions">
              <button type="button" className="btn-outline" onClick={() => setLogoutOpen(false)}>Cancel</button>
              <button type="button" className="btn-navy" onClick={handleSignOut}>
                <i className="ti ti-logout" /> Sign Out
              </button>
            </div>
          </div>
        </div>

        {/* Toast */}
        <div className={`toast${toastState.isError ? ' error' : ''}${toastState.show ? ' show' : ''}`}>
          <i className={`ti ${toastState.isError ? 'ti-alert-circle' : 'ti-check'}`} />
          <span>{toastState.msg}</span>
        </div>
      </div>
    </AdminShellContext.Provider>
  )
}
