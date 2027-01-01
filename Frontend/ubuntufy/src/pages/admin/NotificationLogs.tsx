import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import AdminLayout from '../../layouts/AdminLayout'
import { useAdminShell } from './adminShellContext'
import './styles/notifications.css'

type Priority = 'Critical' | 'High' | 'Medium' | 'Low'
type ViewTab = 'overview' | 'all' | 'unread' | 'read' | 'system' | 'actions'

interface NotifRecord {
  notificationId: string
  title: string
  message: string
  category: string
  priority: Priority
  sourceModule: string
  recipientId: string
  relatedRecordId: string
  isRead: boolean
  requiresAction: boolean
  actionCompleted?: boolean
  createdAt: string
  actionType: string
}

const STORAGE_KEY = 'ubuntify_notifications_v1'
const PREFS_KEY = 'ubuntify_notification_prefs_v1'
const CATEGORIES = ['Student Management', 'Teacher Management', 'Enrollment', 'Class Management', 'Academic', 'Attendance', 'Examination', 'Announcement', 'Delivery', 'System Maintenance', 'Security', 'Support']
const PRIORITIES: Priority[] = ['Critical', 'High', 'Medium', 'Low']
const SOURCE_MODULES = ['Students', 'Teachers & Users', 'Classes & Enrollments', 'Academic Activities', 'Communication', 'SMS Logs', 'System']
const ACTION_LABELS: Record<string, string> = {
  approve_enrollment: 'Approve pending enrollment', review_registration: 'Review student registration', investigate_sms: 'Investigate failed SMS delivery',
  review_capacity: 'Review class capacity warning', verify_teacher: 'Verify teacher profile', review_attendance: 'Review missing attendance',
  review_schedule: 'Review examination schedule', publish_announcement: 'Review scheduled announcement', investigate_access: 'Investigate portal access error',
  review_security: 'Review login anomaly', review_storage: 'Review storage warning',
}

const NOTIFICATION_SEED: NotifRecord[] = [
  { notificationId: 'NOT-2026-001', title: 'New student registration submitted', message: 'A new learner registration was submitted through the parent portal and is waiting for administrator review.', category: 'Student Management', priority: 'High', sourceModule: 'Students', recipientId: 'ADM001', relatedRecordId: 'STU-2026-019', isRead: false, requiresAction: true, createdAt: '2026-11-17T09:42', actionType: 'review_registration' },
  { notificationId: 'NOT-2026-002', title: 'Student record updated', message: 'Contact details for an existing learner were updated by the grade office.', category: 'Student Management', priority: 'Low', sourceModule: 'Students', recipientId: 'ADM001', relatedRecordId: 'STU-2026-004', isRead: true, requiresAction: false, createdAt: '2026-11-17T08:10', actionType: '' },
  { notificationId: 'NOT-2026-003', title: 'Student admission requires approval', message: 'A Grade 8 admission application has been submitted with supporting documents attached.', category: 'Student Management', priority: 'Critical', sourceModule: 'Students', recipientId: 'ADM001', relatedRecordId: 'STU-2026-021', isRead: false, requiresAction: true, createdAt: '2026-11-17T07:35', actionType: 'review_registration' },
  { notificationId: 'NOT-2026-004', title: 'Teacher account created', message: 'A new teacher account was created and added to the staff directory.', category: 'Teacher Management', priority: 'Medium', sourceModule: 'Teachers & Users', recipientId: 'ADM001', relatedRecordId: 'USR-2026-052', isRead: true, requiresAction: false, createdAt: '2026-11-16T16:20', actionType: '' },
  { notificationId: 'NOT-2026-005', title: 'Teacher profile requires verification', message: 'Qualification documents for a newly created teacher profile require verification.', category: 'Teacher Management', priority: 'High', sourceModule: 'Teachers & Users', recipientId: 'ADM001', relatedRecordId: 'USR-2026-048', isRead: false, requiresAction: true, createdAt: '2026-11-16T14:55', actionType: 'verify_teacher' },
  { notificationId: 'NOT-2026-006', title: 'Enrollment application awaiting approval', message: 'An enrollment application for the 2026 academic year is awaiting administrative approval.', category: 'Enrollment', priority: 'High', sourceModule: 'Classes & Enrollments', recipientId: 'ADM001', relatedRecordId: 'ENR-2026-044', isRead: false, requiresAction: true, createdAt: '2026-11-16T12:14', actionType: 'approve_enrollment' },
  { notificationId: 'NOT-2026-007', title: 'Class capacity reached', message: 'Grade 10A has reached its configured learner capacity and cannot accept further enrollments.', category: 'Class Management', priority: 'Critical', sourceModule: 'Classes & Enrollments', recipientId: 'GROUP-SMT', relatedRecordId: 'CLS-10A', isRead: false, requiresAction: true, createdAt: '2026-11-16T10:02', actionType: 'review_capacity' },
  { notificationId: 'NOT-2026-008', title: 'Student transfer requested', message: 'A transfer request was submitted for a learner moving to another class.', category: 'Enrollment', priority: 'Medium', sourceModule: 'Classes & Enrollments', recipientId: 'ADM001', relatedRecordId: 'TRF-2026-008', isRead: true, requiresAction: false, createdAt: '2026-11-15T15:30', actionType: '' },
  { notificationId: 'NOT-2026-009', title: 'Marks submission completed', message: 'Grade 11 subject teachers have completed the latest assessment marks submission.', category: 'Academic', priority: 'Low', sourceModule: 'Academic Activities', recipientId: 'ADM001', relatedRecordId: 'MKS-2026-112', isRead: true, requiresAction: false, createdAt: '2026-11-15T13:10', actionType: '' },
  { notificationId: 'NOT-2026-010', title: 'Attendance records missing', message: 'Attendance records for two classes have not been submitted for the current school day.', category: 'Attendance', priority: 'High', sourceModule: 'Academic Activities', recipientId: 'ADM001', relatedRecordId: 'ATT-2026-118', isRead: false, requiresAction: true, createdAt: '2026-11-15T09:05', actionType: 'review_attendance' },
  { notificationId: 'NOT-2026-011', title: 'Examination schedule updated', message: 'The final examination schedule was updated with revised venue allocations.', category: 'Examination', priority: 'Medium', sourceModule: 'Academic Activities', recipientId: 'GROUP-SMT', relatedRecordId: 'EXM-2026-022', isRead: true, requiresAction: false, createdAt: '2026-11-14T11:45', actionType: '' },
  { notificationId: 'NOT-2026-012', title: 'New announcement published', message: 'A published announcement is now visible to its selected stakeholder audience.', category: 'Announcement', priority: 'Low', sourceModule: 'Communication', recipientId: 'ADM001', relatedRecordId: 'ANN-2026-017', isRead: true, requiresAction: false, createdAt: '2026-11-15T11:20', actionType: '' },
  { notificationId: 'NOT-2026-013', title: 'Scheduled announcement ready for publication', message: 'A scheduled school notice is queued for publication and should be reviewed one final time.', category: 'Announcement', priority: 'Medium', sourceModule: 'Communication', recipientId: 'ADM001', relatedRecordId: 'ANN-2026-004', isRead: false, requiresAction: true, createdAt: '2026-11-14T08:30', actionType: 'publish_announcement' },
  { notificationId: 'NOT-2026-014', title: 'SMS delivery failed', message: 'A batch of parent notification messages could not be delivered by the simulated SMS gateway.', category: 'Delivery', priority: 'Critical', sourceModule: 'SMS Logs', recipientId: 'ADM001', relatedRecordId: 'SMS-2026-1187', isRead: false, requiresAction: true, createdAt: '2026-11-17T06:48', actionType: 'investigate_sms' },
  { notificationId: 'NOT-2026-015', title: 'SMS delivery completed', message: 'The scheduled attendance reminder batch completed delivery successfully.', category: 'Delivery', priority: 'Low', sourceModule: 'SMS Logs', recipientId: 'ADM001', relatedRecordId: 'SMS-2026-1180', isRead: true, requiresAction: false, createdAt: '2026-11-16T18:05', actionType: '' },
  { notificationId: 'NOT-2026-016', title: 'System backup completed', message: 'The overnight platform data backup completed without errors.', category: 'System Maintenance', priority: 'Low', sourceModule: 'System', recipientId: 'ADM001', relatedRecordId: 'SYS-BACKUP-2026-11-17', isRead: true, requiresAction: false, createdAt: '2026-11-17T02:00', actionType: '' },
  { notificationId: 'NOT-2026-017', title: 'Storage threshold warning', message: 'Notification attachment storage has passed the configured 80 percent warning threshold.', category: 'System Maintenance', priority: 'High', sourceModule: 'System', recipientId: 'ADM001', relatedRecordId: 'SYS-STORAGE-01', isRead: false, requiresAction: true, createdAt: '2026-11-16T20:15', actionType: 'review_storage' },
  { notificationId: 'NOT-2026-018', title: 'Unusual administrator login detected', message: 'A login from an unfamiliar location was detected for an administrator account.', category: 'Security', priority: 'Critical', sourceModule: 'System', recipientId: 'ADM001', relatedRecordId: 'SEC-LOGIN-019', isRead: false, requiresAction: true, createdAt: '2026-11-16T22:40', actionType: 'review_security' },
  { notificationId: 'NOT-2026-019', title: 'Portal maintenance scheduled', message: 'The parent portal will be unavailable during the scheduled maintenance window.', category: 'System Maintenance', priority: 'Medium', sourceModule: 'System', recipientId: 'GROUP-SMT', relatedRecordId: 'SYS-MAINT-2026-11-22', isRead: true, requiresAction: false, createdAt: '2026-11-14T07:15', actionType: '' },
  { notificationId: 'NOT-2026-020', title: 'Parent portal access error', message: 'Several parent accounts reported an error when opening the learner progress page.', category: 'Support', priority: 'Medium', sourceModule: 'System', recipientId: 'ADM001', relatedRecordId: 'SUP-2026-033', isRead: false, requiresAction: true, createdAt: '2026-11-13T16:25', actionType: 'investigate_access' },
  { notificationId: 'NOT-2026-021', title: 'Grade 12 timetable revised', message: 'The examination timetable was revised to accommodate a venue conflict.', category: 'Examination', priority: 'High', sourceModule: 'Academic Activities', recipientId: 'ADM001', relatedRecordId: 'EXM-2026-025', isRead: true, requiresAction: false, createdAt: '2026-11-13T10:10', actionType: '' },
  { notificationId: 'NOT-2026-022', title: 'New parent account linked', message: 'A parent account was successfully linked to an existing learner record.', category: 'Student Management', priority: 'Low', sourceModule: 'Students', recipientId: 'ADM001', relatedRecordId: 'PAR-2026-091', isRead: true, requiresAction: false, createdAt: '2026-11-12T14:35', actionType: '' },
  { notificationId: 'NOT-2026-023', title: 'Enrollment approval completed', message: 'An enrollment application was approved and the learner was assigned to a class.', category: 'Enrollment', priority: 'Low', sourceModule: 'Classes & Enrollments', recipientId: 'ADM001', relatedRecordId: 'ENR-2026-039', isRead: true, requiresAction: false, createdAt: '2026-11-12T09:20', actionType: '' },
  { notificationId: 'NOT-2026-024', title: 'Weekly attendance summary ready', message: 'The weekly attendance summary is available for administrative review.', category: 'Attendance', priority: 'Medium', sourceModule: 'Academic Activities', recipientId: 'GROUP-SMT', relatedRecordId: 'ATT-2026-120', isRead: false, requiresAction: false, createdAt: '2026-11-11T08:00', actionType: '' },
]

const PREF_SEED = {
  categories: { enrollment: true, studentRegistration: true, teacherAccount: true, classCapacity: true, attendance: true, examination: true, announcement: true },
  delivery: { inApp: true, email: true, sms: false },
}
const PREF_CATEGORIES = [
  { key: 'enrollment', label: 'Enrollment alerts', desc: 'Applications and approval decisions' },
  { key: 'studentRegistration', label: 'Student registration alerts', desc: 'New and updated learner records' },
  { key: 'teacherAccount', label: 'Teacher account alerts', desc: 'Staff accounts and verification' },
  { key: 'classCapacity', label: 'Class capacity alerts', desc: 'Capacity and enrollment warnings' },
  { key: 'attendance', label: 'Attendance alerts', desc: 'Missing records and summaries' },
  { key: 'examination', label: 'Examination alerts', desc: 'Schedules and marks submissions' },
  { key: 'announcement', label: 'Announcement alerts', desc: 'Published and scheduled notices' },
] as const
const DELIVERY_PREFS = [
  { key: 'inApp', label: 'In-app notifications', desc: 'Show alerts inside the admin portal' },
  { key: 'email', label: 'Email notifications', desc: 'Simulated email delivery preference' },
  { key: 'sms', label: 'SMS notifications', desc: 'Simulated SMS delivery preference' },
] as const

function loadNotifs(): NotifRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const p = JSON.parse(raw) as { notifications?: NotifRecord[] }
      if (Array.isArray(p.notifications)) return p.notifications
    }
  } catch { /* ignore */ }
  return JSON.parse(JSON.stringify(NOTIFICATION_SEED)) as NotifRecord[]
}
function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY)
    if (raw) {
      const p = JSON.parse(raw) as Partial<typeof PREF_SEED>
      return { categories: { ...PREF_SEED.categories, ...(p.categories || {}) }, delivery: { ...PREF_SEED.delivery, ...(p.delivery || {}) } }
    }
  } catch { /* ignore */ }
  return JSON.parse(JSON.stringify(PREF_SEED)) as typeof PREF_SEED
}

function formatDateTime(v: string) {
  if (!v) return '—'
  const d = new Date(v)
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', '')
}
function todayISO() {
  const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10)
}
function daysAgo(v: string) {
  const a = new Date(`${v.slice(0, 10)}T00:00:00`)
  const b = new Date(`${todayISO()}T00:00:00`)
  return Math.floor((b.getTime() - a.getTime()) / 86400000)
}
function priorityIcon(p: Priority) { return p === 'Critical' ? 'alert-octagon' : p === 'High' ? 'alert-triangle' : p === 'Medium' ? 'info-circle' : 'circle-check' }
function sourceIcon(m: string) {
  return m === 'Students' ? 'school' : m === 'Teachers & Users' ? 'users-group' : m === 'Classes & Enrollments' ? 'building-store' : m === 'Academic Activities' ? 'book' : m === 'Communication' ? 'speakerphone' : m === 'SMS Logs' ? 'message-circle' : 'settings'
}
function relatedRoute(m: string) {
  if (m === 'Students') return '/admin/students'
  if (m === 'Teachers & Users') return '/admin/teachers'
  if (m === 'Communication') return '/admin/announcements'
  if (m === 'SMS Logs') return '/admin/sms-logs'
  return ''
}

const VIEW_LABELS: Record<string, string> = {
  all: 'All Notifications', unread: 'Unread Notifications', read: 'Read Notifications', system: 'System Alerts', actions: 'Administrative Actions',
}
const VIEW_SUBTITLES: Record<string, string> = {
  all: 'Search and manage every system notification.',
  unread: 'Notifications that still require administrator attention.',
  read: 'Notifications that have already been reviewed.',
  system: 'Platform maintenance, security and system-generated events.',
  actions: 'Notifications with a pending administrative action.',
}

function NotificationsInner({
  notifications,
  setNotifications,
}: {
  notifications: NotifRecord[]
  setNotifications: React.Dispatch<React.SetStateAction<NotifRecord[]>>
}) {
  const { globalQuery, showToast } = useAdminShell()
  const [prefs, setPrefs] = useState(loadPrefs)
  const [draftPrefs, setDraftPrefs] = useState(prefs)
  const [view, setView] = useState<ViewTab>('overview')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'unread' | 'read'>('all')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [sourceFilter, setSourceFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState('all')
  const [actionFilter, setActionFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [drawerId, setDrawerId] = useState<string | null>(null)
  const [prefsOpen, setPrefsOpen] = useState(false)
  const [confirmState, setConfirmState] = useState<{ title: string; message: string; action: () => void } | null>(null)

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify({ notifications })) }, [notifications])
  useEffect(() => { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)) }, [prefs])

  useEffect(() => {
    if (globalQuery) { setSearch(globalQuery); setView('all'); setStatusFilter('all'); setPage(1) }
  }, [globalQuery])

  const counts = useMemo(() => ({
    total: notifications.length,
    unread: notifications.filter((n) => !n.isRead).length,
    read: notifications.filter((n) => n.isRead).length,
    high: notifications.filter((n) => n.priority === 'Critical' || n.priority === 'High').length,
    system: notifications.filter((n) => n.sourceModule === 'System' || n.category === 'System Maintenance').length,
    actions: notifications.filter((n) => n.requiresAction && !n.actionCompleted).length,
  }), [notifications])

  const recent = useMemo(() => notifications.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5), [notifications])

  const priorityBreakdown = useMemo(() => {
    const items = PRIORITIES.map((p) => ({ p, count: notifications.filter((n) => n.priority === p).length }))
    const max = Math.max(1, ...items.map((x) => x.count))
    return items.map((x) => ({ ...x, pct: Math.round((x.count / max) * 100) }))
  }, [notifications])

  const sourceBreakdown = useMemo(() => {
    const items = SOURCE_MODULES.map((m) => ({ m, count: notifications.filter((n) => n.sourceModule === m).length })).sort((a, b) => b.count - a.count).slice(0, 5)
    const max = Math.max(1, ...items.map((x) => x.count))
    return items.map((x) => ({ ...x, pct: Math.round((x.count / max) * 100) }))
  }, [notifications])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return notifications.filter((n) => {
      if (view === 'unread' && n.isRead) return false
      if (view === 'read' && !n.isRead) return false
      if (view === 'system' && !(n.sourceModule === 'System' || n.category === 'System Maintenance')) return false
      if (view === 'actions' && !(n.requiresAction && !n.actionCompleted)) return false
      if (q && !`${n.title} ${n.message} ${n.relatedRecordId}`.toLowerCase().includes(q)) return false
      if (statusFilter === 'unread' && n.isRead) return false
      if (statusFilter === 'read' && !n.isRead) return false
      if (priorityFilter !== 'all' && n.priority !== priorityFilter) return false
      if (categoryFilter !== 'all' && n.category !== categoryFilter) return false
      if (sourceFilter !== 'all' && n.sourceModule !== sourceFilter) return false
      if (dateFilter !== 'all') {
        const d = daysAgo(n.createdAt)
        if (dateFilter === 'today' && d !== 0) return false
        if (dateFilter === 'week' && !(d >= 0 && d <= 7)) return false
        if (dateFilter === 'month' && n.createdAt.slice(0, 7) !== todayISO().slice(0, 7)) return false
        if (dateFilter === 'older' && !(d > 30)) return false
      }
      if (actionFilter === 'required' && !(n.requiresAction && !n.actionCompleted)) return false
      if (actionFilter === 'none' && (n.requiresAction || n.actionCompleted)) return false
      if (actionFilter === 'completed' && !n.actionCompleted) return false
      return true
    }).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }, [notifications, view, search, statusFilter, priorityFilter, categoryFilter, sourceFilter, dateFilter, actionFilter])

  const pageSize = 8
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const pageRows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)
  const drawerNotif = drawerId ? notifications.find((n) => n.notificationId === drawerId) ?? null : null

  function switchView(next: ViewTab) {
    setView(next)
    setStatusFilter(next === 'unread' ? 'unread' : next === 'read' ? 'read' : 'all')
    setPage(1)
  }

  function markAllRead() {
    if (!counts.unread) { showToast('All notifications are already read'); return }
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
    showToast(`${counts.unread} notifications marked as read`)
  }

  function toggleRead(id: string) {
    const n = notifications.find((x) => x.notificationId === id)
    if (!n) return
    setNotifications((prev) => prev.map((x) => (x.notificationId === id ? { ...x, isRead: !x.isRead } : x)))
    showToast(n.isRead ? 'Notification marked as unread' : 'Notification marked as read')
  }

  function deleteNotif(n: NotifRecord) {
    setConfirmState({
      title: 'Delete notification?',
      message: `“${n.title}” will be permanently removed from this prototype.`,
      action: () => {
        setNotifications((prev) => prev.filter((x) => x.notificationId !== n.notificationId))
        setDrawerId(null)
        showToast('Notification deleted')
      },
    })
  }

  function clearRead() {
    if (!counts.read) { showToast('No read notifications to clear'); return }
    setConfirmState({
      title: 'Clear read notifications?',
      message: `${counts.read} read notifications will be removed from this prototype. Unread notifications will be kept.`,
      action: () => {
        setNotifications((prev) => prev.filter((n) => !n.isRead))
        setDrawerId(null)
        showToast(`${counts.read} read notifications cleared`)
      },
    })
  }

  function completeAction(n: NotifRecord) {
    setConfirmState({
      title: 'Record prototype action?',
      message: `“${ACTION_LABELS[n.actionType] || 'Review notification'}” will be recorded locally. This does not perform a real backend operation.`,
      action: () => {
        setNotifications((prev) => prev.map((x) => (x.notificationId === n.notificationId ? { ...x, requiresAction: false, actionCompleted: true, isRead: true } : x)))
        showToast('Prototype action recorded')
      },
    })
  }

  function savePrefs(e: FormEvent) {
    e.preventDefault()
    setPrefs(draftPrefs)
    setPrefsOpen(false)
    showToast('Prototype preferences saved')
  }

  function priorityPill(p: Priority) {
    return <span className={`priority-pill ${p.toLowerCase()}`}><i className={`ti ti-${priorityIcon(p)}`} />{p}</span>
  }
  function statusPill(n: NotifRecord) {
    return n.isRead
      ? <span className="status-pill read"><i className="ti ti-check" />Read</span>
      : <span className="status-pill unread"><i className="ti ti-circle" />Unread</span>
  }
  function actionPill(n: NotifRecord) {
    if (n.actionCompleted) return <span className="action-pill done"><i className="ti ti-circle-check" />Action recorded</span>
    if (n.requiresAction) return <span className="action-pill"><i className="ti ti-click" />Action required</span>
    return null
  }

  return (
    <div className="adm-notifications" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <section className="page-header">
        <div>
          <div className="breadcrumb"><Link to="/admin">Dashboard</Link><i className="ti ti-chevron-right" /><span>Communication</span><i className="ti ti-chevron-right" /><span>Notifications</span></div>
          <h1 className="page-title">Notifications</h1>
          <p className="page-subtitle">Monitor system-generated alerts, actions and activity across the Ubuntufy platform.</p>
        </div>
        <div className="header-actions">
          <div className="count-chip"><i className="ti ti-bell" /><strong>{counts.total}</strong> notifications</div>
          <button type="button" className="btn-primary" onClick={markAllRead}><i className="ti ti-bell-check" />Mark All as Read</button>
          <button type="button" className="btn-outline" onClick={() => { setDraftPrefs(prefs); setPrefsOpen(true) }}><i className="ti ti-adjustments" />Preferences</button>
        </div>
      </section>

      <div className="tabs">
        {([
          ['overview', 'Overview', 'ti-chart-dots', counts.total],
          ['all', 'All Notifications', 'ti-bell', counts.total],
          ['unread', 'Unread', 'ti-bell-plus', counts.unread],
          ['read', 'Read', 'ti-bell-check', counts.read],
          ['system', 'System Alerts', 'ti-alert-triangle', counts.system],
          ['actions', 'Administrative Actions', 'ti-click', counts.actions],
        ] as const).map(([key, label, icon, count]) => (
          <button key={key} type="button" className={`tab-btn${view === key ? ' active' : ''}`} onClick={() => switchView(key)}>
            <i className={`ti ${icon}`} />{label} <span className="tab-count">{count}</span>
          </button>
        ))}
      </div>

      <section className="stat-grid">
        <div className="stat-card"><div className="stat-card-top"><div className="stat-icon-wrap blue"><i className="ti ti-bell" /></div><span className="mini-badge">2026</span></div><div><div className="stat-lbl">Total Notifications</div><div className="stat-value">{counts.total}</div><div className="stat-desc">All system activity records</div></div><div className="stat-sub blue"><i className="ti ti-list" /><span>Across {SOURCE_MODULES.length} modules</span></div></div>
        <div className="stat-card priority"><div className="stat-card-top"><div className="stat-icon-wrap amber"><i className="ti ti-bell-plus" /></div><span className="mini-badge amber">Pending</span></div><div><div className="stat-lbl amber">Unread Notifications</div><div className="stat-value">{counts.unread}</div><div className="stat-desc">Awaiting administrator review</div></div><div className="stat-sub amber"><i className="ti ti-eye" /><span>Updates the topbar badge</span></div></div>
        <div className="stat-card"><div className="stat-card-top"><div className="stat-icon-wrap green"><i className="ti ti-bell-check" /></div><span className="mini-badge green">Reviewed</span></div><div><div className="stat-lbl">Read Notifications</div><div className="stat-value">{counts.read}</div><div className="stat-desc">Already viewed by administration</div></div><div className="stat-sub green"><i className="ti ti-check" /><span>Can be cleared in bulk</span></div></div>
        <div className="stat-card"><div className="stat-card-top"><div className="stat-icon-wrap red"><i className="ti ti-alert-circle" /></div><span className="mini-badge red">Attention</span></div><div><div className="stat-lbl">High Priority Alerts</div><div className="stat-value">{counts.high}</div><div className="stat-desc">Critical and high priority items</div></div><div className="stat-sub red"><i className="ti ti-alert-triangle" /><span>Includes critical alerts</span></div></div>
        <div className="stat-card"><div className="stat-card-top"><div className="stat-icon-wrap purple"><i className="ti ti-settings" /></div><span className="mini-badge">System</span></div><div><div className="stat-lbl">System Notifications</div><div className="stat-value">{counts.system}</div><div className="stat-desc">Maintenance and platform events</div></div><div className="stat-sub"><i className="ti ti-refresh" /><span>Generated by Ubuntufy</span></div></div>
        <div className="stat-card"><div className="stat-card-top"><div className="stat-icon-wrap teal"><i className="ti ti-click" /></div><span className="mini-badge">Action</span></div><div><div className="stat-lbl">Requiring Action</div><div className="stat-value">{counts.actions}</div><div className="stat-desc">Need review or a decision</div></div><div className="stat-sub"><i className="ti ti-arrow-right" /><span>Prototype interactions only</span></div></div>
      </section>

      {view === 'overview' ? (
        <div className="view-panel active">
          <section>
            <div className="section-head"><div><h2 className="section-title">Quick Actions</h2><p className="section-subtitle">Work through the notification queue without leaving this page.</p></div></div>
            <div className="quick-grid">
              <div className="quick-card" onClick={markAllRead}><div className="quick-icon green"><i className="ti ti-bell-check" /></div><div className="quick-label">Mark All as Read</div><div className="quick-value">{counts.unread}</div><div className="quick-desc">Clear the unread queue</div></div>
              <div className="quick-card" onClick={() => switchView('unread')}><div className="quick-icon amber"><i className="ti ti-bell-plus" /></div><div className="quick-label">View Unread</div><div className="quick-value">{counts.unread}</div><div className="quick-desc">Open unread notifications</div></div>
              <div className="quick-card" onClick={() => { switchView('all'); setPriorityFilter('High'); showToast('Showing high priority notifications') }}><div className="quick-icon red"><i className="ti ti-alert-circle" /></div><div className="quick-label">View High Priority</div><div className="quick-value">{counts.high}</div><div className="quick-desc">Focus on urgent alerts</div></div>
              <div className="quick-card" onClick={() => switchView('actions')}><div className="quick-icon purple"><i className="ti ti-click" /></div><div className="quick-label">View Action Required</div><div className="quick-value">{counts.actions}</div><div className="quick-desc">Review pending decisions</div></div>
              <div className="quick-card" onClick={() => { setDraftPrefs(prefs); setPrefsOpen(true) }}><div className="quick-icon blue"><i className="ti ti-adjustments" /></div><div className="quick-label">Manage Preferences</div><div className="quick-value"><i className="ti ti-settings" /></div><div className="quick-desc">Prototype alert settings</div></div>
              <div className="quick-card" onClick={clearRead}><div className="quick-icon red"><i className="ti ti-trash" /></div><div className="quick-label">Clear Read</div><div className="quick-value">{counts.read}</div><div className="quick-desc">Remove reviewed records</div></div>
            </div>
          </section>
          <section className="overview-grid">
            <div className="overview-card">
              <div className="overview-card-head"><div className="overview-card-title">Recent Notifications</div><button type="button" className="btn-clear" onClick={() => switchView('all')}><i className="ti ti-arrow-right" />View all</button></div>
              <div>
                {recent.map((n) => (
                  <div className="recent-item" key={n.notificationId}>
                    <div className="recent-main">
                      <div className="recent-title">{n.title}</div>
                      <div className="recent-meta"><span>{n.sourceModule}</span><span>·</span>{priorityPill(n.priority)}{statusPill(n)}<span>{formatDateTime(n.createdAt)}</span></div>
                    </div>
                    <button type="button" className="mini-btn" onClick={() => setDrawerId(n.notificationId)}><i className="ti ti-eye" />View</button>
                  </div>
                ))}
              </div>
            </div>
            <div className="overview-card">
              <div className="overview-card-head"><div className="overview-card-title">Priority &amp; Source Snapshot</div><span className="mini-badge">Live mock data</span></div>
              <div>
                {priorityBreakdown.map((x) => (
                  <div className="breakdown-row" key={x.p}>
                    <div className="breakdown-head"><span>{x.p}</span><strong>{x.count}</strong></div>
                    <div className="breakdown-track"><div className={`breakdown-fill ${x.p.toLowerCase()}`} style={{ width: `${x.pct}%` }} /></div>
                  </div>
                ))}
              </div>
              <div className="pref-section-title" style={{ marginTop: 18 }}>Top source modules</div>
              <div>
                {sourceBreakdown.map((x) => (
                  <div className="breakdown-row" key={x.m}>
                    <div className="breakdown-head"><span>{x.m}</span><strong>{x.count}</strong></div>
                    <div className="breakdown-track"><div className="breakdown-fill" style={{ width: `${x.pct}%` }} /></div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      ) : (
        <div className="view-panel active">
          <section>
            <div className="section-head">
              <div><h2 className="section-title">{VIEW_LABELS[view] || VIEW_LABELS.all}</h2><p className="section-subtitle">{VIEW_SUBTITLES[view] || VIEW_SUBTITLES.all}</p></div>
              <span className="mini-badge">{filtered.length} notifications</span>
            </div>
            <div className="list-card">
              <div className="filter-bar">
                <div className="filter-controls">
                  <div className="table-input-search"><i className="ti ti-search" /><input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} placeholder="Title, message or record ID…" /></div>
                  <select className="filter-select" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value as 'all' | 'unread' | 'read'); setPage(1) }}><option value="all">All status</option><option value="unread">Unread</option><option value="read">Read</option></select>
                  <select className="filter-select" value={priorityFilter} onChange={(e) => { setPriorityFilter(e.target.value); setPage(1) }}><option value="all">All priorities</option>{PRIORITIES.map((p) => <option key={p}>{p}</option>)}</select>
                  <select className="filter-select" value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setPage(1) }}><option value="all">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
                  <select className="filter-select" value={sourceFilter} onChange={(e) => { setSourceFilter(e.target.value); setPage(1) }}><option value="all">All sources</option>{SOURCE_MODULES.map((s) => <option key={s}>{s}</option>)}</select>
                  <select className="filter-select" value={dateFilter} onChange={(e) => { setDateFilter(e.target.value); setPage(1) }}><option value="all">Any date</option><option value="today">Today</option><option value="week">Last 7 days</option><option value="month">This month</option><option value="older">Older</option></select>
                  <select className="filter-select" value={actionFilter} onChange={(e) => { setActionFilter(e.target.value); setPage(1) }}><option value="all">Any action state</option><option value="required">Requires action</option><option value="none">No action</option><option value="completed">Action recorded</option></select>
                  <button type="button" className="btn-clear" onClick={() => { setSearch(''); setStatusFilter(view === 'unread' ? 'unread' : view === 'read' ? 'read' : 'all'); setPriorityFilter('all'); setCategoryFilter('all'); setSourceFilter('all'); setDateFilter('all'); setActionFilter('all'); setPage(1) }}><i className="ti ti-filter-off" />Clear</button>
                </div>
              </div>
              <div className="notification-list">
                {pageRows.length === 0 ? (
                  <div className="empty-state"><div className="empty-state-icon"><i className="ti ti-bell-off" /></div><h3>No notifications found</h3><p>Try another search term or clear the active filters.</p></div>
                ) : pageRows.map((n) => (
                  <div key={n.notificationId} className={`notification-row ${n.isRead ? 'read' : 'unread'}${n.actionCompleted ? ' completed' : ''}`} onClick={() => setDrawerId(n.notificationId)}>
                    <div className={`notif-icon ${n.priority.toLowerCase()}`}><i className={`ti ti-${sourceIcon(n.sourceModule)}`} /></div>
                    <div className="notif-main">
                      <div className="notif-title-row">{!n.isRead && <span className="unread-dot" />}<span className="notif-title">{n.title}</span>{priorityPill(n.priority)}{statusPill(n)}</div>
                      <div className="notif-message">{n.message}</div>
                      <div className="notif-meta"><span><i className="ti ti-folder" />{n.category}</span><span><i className="ti ti-layers" />{n.sourceModule}</span><span><i className="ti ti-user" />{n.recipientId}</span><span><i className="ti ti-hash" />{n.relatedRecordId}</span>{actionPill(n)}</div>
                    </div>
                    <div className="notif-side" onClick={(e) => e.stopPropagation()}>
                      <div className="notif-time"><i className="ti ti-clock" /> {formatDateTime(n.createdAt)}</div>
                      <div className="row-actions">
                        <button type="button" className="act-btn" title="View details" onClick={() => setDrawerId(n.notificationId)}><i className="ti ti-eye" /></button>
                        <button type="button" className="act-btn amber" title={n.isRead ? 'Mark as unread' : 'Mark as read'} onClick={() => toggleRead(n.notificationId)}><i className={`ti ti-${n.isRead ? 'bell-plus' : 'bell-check'}`} /></button>
                        <button type="button" className="act-btn danger" title="Delete notification" onClick={() => deleteNotif(n)}><i className="ti ti-trash" /></button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="table-footer">
                <div className="page-info">{filtered.length ? `Showing ${(safePage - 1) * pageSize + 1}–${Math.min(safePage * pageSize, filtered.length)} of ${filtered.length} notifications` : 'Showing 0 of 0 notifications'}</div>
                <div className="page-btns">
                  <button type="button" className="page-btn" disabled={safePage === 1} onClick={() => setPage(safePage - 1)}><i className="ti ti-chevron-left" /></button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => <button key={p} type="button" className={`page-btn${p === safePage ? ' active' : ''}`} onClick={() => setPage(p)}>{p}</button>)}
                  <button type="button" className="page-btn" disabled={safePage === totalPages} onClick={() => setPage(safePage + 1)}><i className="ti ti-chevron-right" /></button>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button type="button" className="btn-clear" onClick={() => setConfirmState({ title: 'Reset demo data?', message: 'Restore the original notifications and preferences?', action: () => { setNotifications(JSON.parse(JSON.stringify(NOTIFICATION_SEED))); setPrefs(JSON.parse(JSON.stringify(PREF_SEED))); showToast('Demo data restored') } })}>
          <i className="ti ti-refresh" />Reset demo data
        </button>
      </div>

      {/* Detail Drawer */}
      <div className={`drawer-overlay${drawerNotif ? ' open' : ''}`} onClick={() => setDrawerId(null)}>
        {drawerNotif && (
          <div className="drawer" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-hero">
              <button type="button" className="drawer-close" onClick={() => setDrawerId(null)}><i className="ti ti-x" /></button>
              <div className="drawer-title">{drawerNotif.title}</div>
              <div className="drawer-meta-row">{priorityPill(drawerNotif.priority)}{statusPill(drawerNotif)}{actionPill(drawerNotif)}</div>
            </div>
            <div className="drawer-body">
              <div><div className="drawer-section-title">Message</div><div className="detail-message">{drawerNotif.message}</div></div>
              <div>
                <div className="drawer-section-title">Notification Details</div>
                <div className="drawer-info-grid">
                  <div className="info-block"><div className="info-label">Notification ID</div><div className="info-val">{drawerNotif.notificationId}</div></div>
                  <div className="info-block"><div className="info-label">Category</div><div className="info-val">{drawerNotif.category}</div></div>
                  <div className="info-block"><div className="info-label">Priority</div><div className="info-val">{drawerNotif.priority}</div></div>
                  <div className="info-block"><div className="info-label">Source module</div><div className="info-val">{drawerNotif.sourceModule}</div></div>
                  <div className="info-block"><div className="info-label">Created</div><div className="info-val">{formatDateTime(drawerNotif.createdAt)}</div></div>
                  <div className="info-block"><div className="info-label">Recipient</div><div className="info-val">{drawerNotif.recipientId}</div></div>
                  <div className="info-block"><div className="info-label">Related record</div><div className="info-val">{drawerNotif.relatedRecordId}</div></div>
                  <div className="info-block"><div className="info-label">Read status</div><div className="info-val">{drawerNotif.isRead ? 'Read' : 'Unread'}</div></div>
                  <div className="info-block wide"><div className="info-label">Available action</div><div className="info-val">{drawerNotif.actionCompleted ? 'Action recorded in this prototype' : drawerNotif.requiresAction ? (ACTION_LABELS[drawerNotif.actionType] || 'Review notification') : 'No administrative action required'}</div></div>
                </div>
              </div>
            </div>
            <div className="drawer-actions">
              <button type="button" className="btn-outline" onClick={() => setDrawerId(null)}>Close</button>
              <button type="button" className="btn-outline" onClick={() => toggleRead(drawerNotif.notificationId)}><i className={`ti ti-${drawerNotif.isRead ? 'bell-plus' : 'bell-check'}`} />{drawerNotif.isRead ? 'Mark Unread' : 'Mark Read'}</button>
              {drawerNotif.requiresAction && !drawerNotif.actionCompleted && <button type="button" className="btn-amber" onClick={() => completeAction(drawerNotif)}><i className="ti ti-click" />{ACTION_LABELS[drawerNotif.actionType] || 'Review'}</button>}
              {relatedRoute(drawerNotif.sourceModule) && <Link className="btn-outline" to={relatedRoute(drawerNotif.sourceModule)}><i className="ti ti-arrow-right" />View Related Record</Link>}
              <button type="button" className="btn-danger" onClick={() => deleteNotif(drawerNotif)}><i className="ti ti-trash" />Delete</button>
            </div>
          </div>
        )}
      </div>

      {/* Preferences Modal */}
      <div className={`overlay${prefsOpen ? ' open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setPrefsOpen(false) }}>
        <div className="sheet" role="dialog" aria-modal="true">
          <div className="sheet-hd"><div className="sheet-title">Notification Preferences</div><button type="button" className="sheet-close" onClick={() => setPrefsOpen(false)}><i className="ti ti-x" /></button></div>
          <div className="pref-note">These are prototype settings only. Changing them does not configure real in-app, email or SMS delivery services.</div>
          <form onSubmit={savePrefs}>
            <div className="pref-section-title">Alert categories</div>
            <div className="pref-grid">
              {PREF_CATEGORIES.map((p) => (
                <label className="pref-card" key={p.key}>
                  <input type="checkbox" checked={draftPrefs.categories[p.key]} onChange={(e) => setDraftPrefs((prev) => ({ ...prev, categories: { ...prev.categories, [p.key]: e.target.checked } }))} />
                  <span><strong>{p.label}</strong><small>{p.desc}</small></span>
                </label>
              ))}
            </div>
            <div className="pref-section-title">Simulated delivery preferences</div>
            <div className="pref-grid">
              {DELIVERY_PREFS.map((p) => (
                <label className="pref-card" key={p.key}>
                  <input type="checkbox" checked={draftPrefs.delivery[p.key]} onChange={(e) => setDraftPrefs((prev) => ({ ...prev, delivery: { ...prev.delivery, [p.key]: e.target.checked } }))} />
                  <span><strong>{p.label}</strong><small>{p.desc}</small></span>
                </label>
              ))}
            </div>
            <div className="sheet-actions">
              <button type="button" className="btn-outline" onClick={() => setPrefsOpen(false)}>Cancel</button>
              <button type="submit" className="btn-primary"><i className="ti ti-device-floppy" />Save Preferences</button>
            </div>
          </form>
        </div>
      </div>

      {/* Confirm Modal */}
      <div className={`overlay${confirmState ? ' open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setConfirmState(null) }}>
        {confirmState && (
          <div className="sheet narrow" role="dialog" aria-modal="true">
            <div className="sheet-hd"><div className="sheet-title">{confirmState.title}</div><button type="button" className="sheet-close" onClick={() => setConfirmState(null)}><i className="ti ti-x" /></button></div>
            <p style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.6 }}>{confirmState.message}</p>
            <div className="sheet-actions">
              <button type="button" className="btn-outline" onClick={() => setConfirmState(null)}>Cancel</button>
              <button type="button" className="btn-danger" onClick={() => { confirmState.action(); setConfirmState(null) }}>Confirm</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function NotificationLogs() {
  const [notifications, setNotifications] = useState<NotifRecord[]>(loadNotifs)
  const unread = notifications.filter((n) => !n.isRead).length

  return (
    <AdminLayout
      topbarTitle="Communication"
      topbarSub="System alerts and updates"
      searchPlaceholder="Search notifications…"
      searchShortcut="/"
      unreadBadge={unread}
    >
      <NotificationsInner notifications={notifications} setNotifications={setNotifications} />
    </AdminLayout>
  )
}
