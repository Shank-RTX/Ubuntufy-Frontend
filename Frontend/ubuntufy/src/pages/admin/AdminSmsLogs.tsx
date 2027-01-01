import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import AdminLayout from '../../layouts/AdminLayout'
import { useAdminShell } from './adminShellContext'
import './styles/sms-logs.css'

type SmsStatus = 'Delivered' | 'Pending' | 'Failed' | 'Rejected'
type ViewTab = 'overview' | 'all' | 'delivered' | 'pending' | 'failed' | 'details'

interface SmsRecord {
  smsId: string
  recipientId: string
  recipientName: string
  phoneNumber: string
  message: string
  category: string
  sourceModule: string
  relatedRecordId: string
  status: SmsStatus
  segments: number
  createdAt: string
  deliveredAt: string
  failureReason: string
  retryEligible: boolean
  estimatedCost: number
  recipientType: string
  reviewed: boolean
  retryCount: number
}

const STORAGE_KEY = 'ubuntify_sms_logs_v1'
const COST_PER_SEGMENT = 0.65
const CATEGORIES = ['Announcements', 'Enrollment Updates', 'Student Notifications', 'Teacher Notifications', 'Attendance Alerts', 'Examination Notices', 'Emergency Alerts', 'Administrative Messages']
const SOURCE_MODULES = ['Announcements', 'Notifications', 'Students', 'Teachers & Users', 'Classes & Enrollments', 'Academic Activities']
const RECIPIENT_TYPES = ['Parent', 'Teacher', 'Student', 'Administrator', 'Group']

const SMS_SEED: SmsRecord[] = [
  { smsId: 'SMS-2026-0001', recipientId: 'PAR-2026-014', recipientName: 'Mrs. Lerato Dlamini', phoneNumber: '+27831234567', message: 'A new school announcement has been published. Please log in to the parent portal to read the full notice.', category: 'Announcements', sourceModule: 'Announcements', relatedRecordId: 'ANN-2026-017', status: 'Delivered', segments: 1, createdAt: '2026-11-18T07:20', deliveredAt: '2026-11-18T07:21', failureReason: '', retryEligible: false, estimatedCost: 0.65, recipientType: 'Parent', reviewed: false, retryCount: 0 },
  { smsId: 'SMS-2026-0002', recipientId: 'STU-2026-108', recipientName: 'Sipho Ndlovu', phoneNumber: '+27824561122', message: 'Attendance records are missing for today. Please report to the grade office before the next lesson.', category: 'Attendance Alerts', sourceModule: 'Notifications', relatedRecordId: 'ATT-2026-118', status: 'Delivered', segments: 1, createdAt: '2026-11-18T07:05', deliveredAt: '2026-11-18T07:06', failureReason: '', retryEligible: false, estimatedCost: 0.65, recipientType: 'Student', reviewed: false, retryCount: 0 },
  { smsId: 'SMS-2026-0003', recipientId: 'PAR-2026-021', recipientName: 'Mr. Johan van Wyk', phoneNumber: '+27835551234', message: 'Your enrollment application has been received and is awaiting administrator approval.', category: 'Enrollment Updates', sourceModule: 'Classes & Enrollments', relatedRecordId: 'ENR-2026-044', status: 'Pending', segments: 1, createdAt: '2026-11-18T08:10', deliveredAt: '', failureReason: '', retryEligible: false, estimatedCost: 0.65, recipientType: 'Parent', reviewed: false, retryCount: 0 },
  { smsId: 'SMS-2026-0004', recipientId: 'TCH-2026-031', recipientName: 'Ms. Zanele Khumalo', phoneNumber: '+27827654321', message: 'A new teacher account has been created. Please verify your profile and update your qualification documents.', category: 'Teacher Notifications', sourceModule: 'Teachers & Users', relatedRecordId: 'USR-2026-052', status: 'Delivered', segments: 2, createdAt: '2026-11-17T16:40', deliveredAt: '2026-11-17T16:42', failureReason: '', retryEligible: false, estimatedCost: 1.30, recipientType: 'Teacher', reviewed: false, retryCount: 0 },
  { smsId: 'SMS-2026-0005', recipientId: 'PAR-2026-044', recipientName: 'Mrs. Nomsa Sithole', phoneNumber: '+27839998877', message: 'The Grade 12 examination timetable has been revised. Please collect the updated copy from the grade office.', category: 'Examination Notices', sourceModule: 'Academic Activities', relatedRecordId: 'EXM-2026-025', status: 'Delivered', segments: 1, createdAt: '2026-11-17T15:20', deliveredAt: '2026-11-17T15:21', failureReason: '', retryEligible: false, estimatedCost: 0.65, recipientType: 'Parent', reviewed: false, retryCount: 0 },
  { smsId: 'SMS-2026-0006', recipientId: 'PAR-2026-052', recipientName: 'Mr. Pieter Botha', phoneNumber: '+27824443333', message: 'A scheduled parent-teacher meeting notice is queued for publication. This is a simulated delivery record.', category: 'Announcements', sourceModule: 'Announcements', relatedRecordId: 'ANN-2026-004', status: 'Pending', segments: 2, createdAt: '2026-11-17T14:10', deliveredAt: '', failureReason: '', retryEligible: false, estimatedCost: 1.30, recipientType: 'Parent', reviewed: false, retryCount: 0 },
  { smsId: 'SMS-2026-0007', recipientId: 'STU-2026-099', recipientName: 'Thandi Mokoena', phoneNumber: '+27831112222', message: 'Your student registration has been submitted. Please confirm your contact details with the grade office.', category: 'Student Notifications', sourceModule: 'Students', relatedRecordId: 'STU-2026-019', status: 'Failed', segments: 1, createdAt: '2026-11-17T12:30', deliveredAt: '', failureReason: 'Invalid phone number', retryEligible: true, estimatedCost: 0.65, recipientType: 'Student', reviewed: false, retryCount: 0 },
  { smsId: 'SMS-2026-0008', recipientId: 'PAR-2026-067', recipientName: 'Mrs. Sarah Dlamini', phoneNumber: '+27837776666', message: 'Your enrollment approval has been completed and your learner has been assigned to a class.', category: 'Enrollment Updates', sourceModule: 'Classes & Enrollments', relatedRecordId: 'ENR-2026-039', status: 'Delivered', segments: 1, createdAt: '2026-11-16T10:15', deliveredAt: '2026-11-16T10:16', failureReason: '', retryEligible: false, estimatedCost: 0.65, recipientType: 'Parent', reviewed: false, retryCount: 0 },
  { smsId: 'SMS-2026-0009', recipientId: 'TCH-2026-018', recipientName: 'Mr. Sibusiso Dube', phoneNumber: '+27828889999', message: 'Teacher profile verification is required before your account is fully activated.', category: 'Teacher Notifications', sourceModule: 'Teachers & Users', relatedRecordId: 'USR-2026-048', status: 'Rejected', segments: 1, createdAt: '2026-11-16T09:00', deliveredAt: '', failureReason: 'Message rejected', retryEligible: false, estimatedCost: 0.65, recipientType: 'Teacher', reviewed: false, retryCount: 0 },
  { smsId: 'SMS-2026-0010', recipientId: 'PAR-2026-088', recipientName: 'Mr. Daniel Peters', phoneNumber: '+27833334444', message: 'Attendance records for your learner are incomplete. Please contact the class teacher.', category: 'Attendance Alerts', sourceModule: 'Notifications', relatedRecordId: 'ATT-2026-118', status: 'Failed', segments: 1, createdAt: '2026-11-15T13:25', deliveredAt: '', failureReason: 'Recipient unavailable', retryEligible: true, estimatedCost: 0.65, recipientType: 'Parent', reviewed: true, retryCount: 0 },
  { smsId: 'SMS-2026-0011', recipientId: 'GRADES-12', recipientName: 'Grade 12 Cohort', phoneNumber: '+27860000012', message: 'The final examination venue allocations have been updated. Please check the notice board after assembly.', category: 'Examination Notices', sourceModule: 'Announcements', relatedRecordId: 'EXM-2026-022', status: 'Delivered', segments: 3, createdAt: '2026-11-15T08:00', deliveredAt: '2026-11-15T08:02', failureReason: '', retryEligible: false, estimatedCost: 1.95, recipientType: 'Group', reviewed: false, retryCount: 0 },
  { smsId: 'SMS-2026-0012', recipientId: 'PAR-2026-035', recipientName: 'Mrs. Ayanda Cele', phoneNumber: '+27829990011', message: 'The parent portal will be unavailable during the scheduled maintenance window.', category: 'Administrative Messages', sourceModule: 'Notifications', relatedRecordId: 'SYS-MAINT-2026-11-22', status: 'Delivered', segments: 1, createdAt: '2026-11-14T17:45', deliveredAt: '2026-11-14T17:46', failureReason: '', retryEligible: false, estimatedCost: 0.65, recipientType: 'Parent', reviewed: false, retryCount: 0 },
  { smsId: 'SMS-2026-0013', recipientId: 'STU-2026-112', recipientName: 'Kabelo Mokoena', phoneNumber: '+27825554444', message: 'A new admission record was created and is waiting for final approval from the administration office.', category: 'Student Notifications', sourceModule: 'Students', relatedRecordId: 'STU-2026-021', status: 'Pending', segments: 1, createdAt: '2026-11-14T11:30', deliveredAt: '', failureReason: '', retryEligible: false, estimatedCost: 0.65, recipientType: 'Student', reviewed: false, retryCount: 0 },
  { smsId: 'SMS-2026-0014', recipientId: 'TCH-2026-004', recipientName: 'Mrs. Nomvula Khumalo', phoneNumber: '+27821113333', message: 'Emergency evacuation drill confirmed for the second period. Please follow the published assembly procedure.', category: 'Emergency Alerts', sourceModule: 'Announcements', relatedRecordId: 'ANN-2026-008', status: 'Delivered', segments: 2, createdAt: '2026-11-13T19:05', deliveredAt: '2026-11-13T19:07', failureReason: '', retryEligible: false, estimatedCost: 1.30, recipientType: 'Teacher', reviewed: false, retryCount: 0 },
  { smsId: 'SMS-2026-0015', recipientId: 'PAR-2026-019', recipientName: 'Mr. Musa Ndlovu', phoneNumber: '+27834445566', message: 'Community outreach week permission forms are now available from the grade office.', category: 'Announcements', sourceModule: 'Announcements', relatedRecordId: 'ANN-2026-012', status: 'Failed', segments: 1, createdAt: '2026-11-13T07:50', deliveredAt: '', failureReason: 'Simulated gateway error', retryEligible: true, estimatedCost: 0.65, recipientType: 'Parent', reviewed: false, retryCount: 0 },
  { smsId: 'SMS-2026-0016', recipientId: 'ADMIN-002', recipientName: 'School Management Team', phoneNumber: '+27862220008', message: 'Storage threshold warning: notification attachment storage has passed the configured limit.', category: 'Administrative Messages', sourceModule: 'Notifications', relatedRecordId: 'NOT-2026-017', status: 'Delivered', segments: 1, createdAt: '2026-11-12T12:20', deliveredAt: '2026-11-12T12:21', failureReason: '', retryEligible: false, estimatedCost: 0.65, recipientType: 'Administrator', reviewed: false, retryCount: 0 },
  { smsId: 'SMS-2026-0017', recipientId: 'PAR-2026-072', recipientName: 'Mrs. Thandiwe Ngcobo', phoneNumber: '+27836667778', message: 'Your enrollment application has been received. No further action is required at this time.', category: 'Enrollment Updates', sourceModule: 'Classes & Enrollments', relatedRecordId: 'ENR-2026-044', status: 'Delivered', segments: 1, createdAt: '2026-11-10T09:40', deliveredAt: '2026-11-10T09:41', failureReason: '', retryEligible: false, estimatedCost: 0.65, recipientType: 'Parent', reviewed: false, retryCount: 0 },
  { smsId: 'SMS-2026-0018', recipientId: 'STU-2026-076', recipientName: 'Neo Dlamini', phoneNumber: '+27827778889', message: 'Weekly attendance summary is ready for review with your grade head.', category: 'Attendance Alerts', sourceModule: 'Academic Activities', relatedRecordId: 'ATT-2026-120', status: 'Pending', segments: 1, createdAt: '2026-11-10T07:15', deliveredAt: '', failureReason: '', retryEligible: false, estimatedCost: 0.65, recipientType: 'Student', reviewed: false, retryCount: 0 },
  { smsId: 'SMS-2026-0019', recipientId: 'PAR-2026-101', recipientName: 'Mr. Jacob Mokoena', phoneNumber: '+27832223344', message: 'The Grade 12 timetable revision has been published. Please review the updated examination dates.', category: 'Examination Notices', sourceModule: 'Academic Activities', relatedRecordId: 'EXM-2026-025', status: 'Delivered', segments: 2, createdAt: '2026-11-05T16:00', deliveredAt: '2026-11-05T16:02', failureReason: '', retryEligible: false, estimatedCost: 1.30, recipientType: 'Parent', reviewed: false, retryCount: 0 },
  { smsId: 'SMS-2026-0020', recipientId: 'TCH-2026-027', recipientName: 'Ms. Lerato Mokoena', phoneNumber: '+27828884455', message: 'Teacher verification notice could not be delivered. Please update your contact details.', category: 'Teacher Notifications', sourceModule: 'Teachers & Users', relatedRecordId: 'USR-2026-048', status: 'Failed', segments: 1, createdAt: '2026-11-05T14:35', deliveredAt: '', failureReason: 'Insufficient message balance', retryEligible: false, estimatedCost: 0.65, recipientType: 'Teacher', reviewed: true, retryCount: 0 },
  { smsId: 'SMS-2026-0021', recipientId: 'PAR-2026-058', recipientName: 'Mrs. Precious Mahlangu', phoneNumber: '+27835556677', message: 'A student record update was completed. Please check the parent portal for the latest details.', category: 'Student Notifications', sourceModule: 'Students', relatedRecordId: 'STU-2026-004', status: 'Delivered', segments: 1, createdAt: '2026-11-02T11:10', deliveredAt: '2026-11-02T11:11', failureReason: '', retryEligible: false, estimatedCost: 0.65, recipientType: 'Parent', reviewed: false, retryCount: 0 },
  { smsId: 'SMS-2026-0022', recipientId: 'GRADES-08', recipientName: 'Grade 8 Cohort', phoneNumber: '+27860000008', message: 'Welcome to the 2026 academic year. The opening assembly starts at 07:45 in the main hall.', category: 'Emergency Alerts', sourceModule: 'Announcements', relatedRecordId: 'ANN-2026-001', status: 'Delivered', segments: 3, createdAt: '2026-10-28T08:30', deliveredAt: '2026-10-28T08:33', failureReason: '', retryEligible: false, estimatedCost: 1.95, recipientType: 'Group', reviewed: false, retryCount: 0 },
  { smsId: 'SMS-2026-0023', recipientId: 'PAR-2026-013', recipientName: 'Mr. Bongani Khumalo', phoneNumber: '+27823334455', message: 'Scheduled portal maintenance notice. No action is required from parents.', category: 'Administrative Messages', sourceModule: 'Notifications', relatedRecordId: 'SYS-MAINT-2026-11-22', status: 'Rejected', segments: 1, createdAt: '2026-10-25T15:45', deliveredAt: '', failureReason: 'Message rejected', retryEligible: false, estimatedCost: 0.65, recipientType: 'Parent', reviewed: false, retryCount: 0 },
  { smsId: 'SMS-2026-0024', recipientId: 'STU-2026-045', recipientName: 'Amahle Dube', phoneNumber: '+27829995566', message: 'Attendance records for your class have been submitted successfully.', category: 'Attendance Alerts', sourceModule: 'Academic Activities', relatedRecordId: 'ATT-2026-118', status: 'Delivered', segments: 1, createdAt: '2026-10-20T07:25', deliveredAt: '2026-10-20T07:26', failureReason: '', retryEligible: false, estimatedCost: 0.65, recipientType: 'Student', reviewed: false, retryCount: 0 },
  { smsId: 'SMS-2026-0025', recipientId: 'PAR-2026-090', recipientName: 'Mrs. Lindiwe Dube', phoneNumber: '+27834446699', message: 'Enrollment approval completed for the current academic year.', category: 'Enrollment Updates', sourceModule: 'Classes & Enrollments', relatedRecordId: 'ENR-2026-039', status: 'Delivered', segments: 1, createdAt: '2026-10-15T10:05', deliveredAt: '2026-10-15T10:06', failureReason: '', retryEligible: false, estimatedCost: 0.65, recipientType: 'Parent', reviewed: false, retryCount: 0 },
  { smsId: 'SMS-2026-0026', recipientId: 'ADMIN-001', recipientName: 'Principal', phoneNumber: '+27861110001', message: 'Security notification: unusual administrator login detected. Please review the alert.', category: 'Administrative Messages', sourceModule: 'Notifications', relatedRecordId: 'NOT-2026-018', status: 'Delivered', segments: 1, createdAt: '2026-10-10T06:50', deliveredAt: '2026-10-10T06:51', failureReason: '', retryEligible: false, estimatedCost: 0.65, recipientType: 'Administrator', reviewed: false, retryCount: 0 },
]

function loadRecords(): SmsRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const p = JSON.parse(raw) as { records?: SmsRecord[] }
      if (Array.isArray(p.records)) return p.records
    }
  } catch { /* ignore */ }
  return JSON.parse(JSON.stringify(SMS_SEED)) as SmsRecord[]
}
function isFailure(r: SmsRecord) { return r.status === 'Failed' || r.status === 'Rejected' }
function money(v: number) { return `R${Number(v || 0).toFixed(2)}` }
function maskPhone(v: string) { return v.length <= 8 ? `${v.slice(0, 2)}••••${v.slice(-3)}` : `${v.slice(0, 5)}•••${v.slice(-4)}` }
function formatDateTime(v: string) {
  if (!v) return '—'
  const d = new Date(v)
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', '')
}
function daysAgo(v: string) {
  const a = new Date(`${v.slice(0, 10)}T00:00:00`)
  const b = new Date('2026-11-18T00:00:00')
  return Math.floor((b.getTime() - a.getTime()) / 86400000)
}
function matchesPeriod(r: SmsRecord, period: string) {
  if (period === 'today') return r.createdAt.slice(0, 10) === '2026-11-18'
  if (period === 'week') { const d = daysAgo(r.createdAt); return d >= 0 && d <= 7 }
  if (period === 'month') { const d = daysAgo(r.createdAt); return d >= 0 && d <= 30 }
  if (period === 'academic') return r.createdAt.slice(0, 4) === '2026'
  return true
}
function categoryIcon(c: string) {
  const map: Record<string, string> = {
    Announcements: 'speakerphone', 'Enrollment Updates': 'file-check', 'Student Notifications': 'school',
    'Teacher Notifications': 'users-group', 'Attendance Alerts': 'calendar-check', 'Examination Notices': 'book',
    'Emergency Alerts': 'alert-triangle', 'Administrative Messages': 'settings',
  }
  return map[c] || 'message-circle'
}
function relatedRoute(s: string) {
  if (s === 'Announcements') return '/admin/announcements'
  if (s === 'Notifications') return '/admin/notifications'
  if (s === 'Students') return '/admin/students'
  if (s === 'Teachers & Users') return '/admin/teachers'
  return ''
}

function SmsLogsInner() {
  const { globalQuery, showToast } = useAdminShell()
  const exportWrapRef = useRef<HTMLDivElement>(null)
  const [records, setRecords] = useState<SmsRecord[]>(loadRecords)
  const [view, setView] = useState<ViewTab>('overview')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | SmsStatus>('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [sourceFilter, setSourceFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState('all')
  const [recipientTypeFilter, setRecipientTypeFilter] = useState('all')
  const [usagePeriod, setUsagePeriod] = useState<'today' | 'week' | 'month' | 'academic'>('week')
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [drawerId, setDrawerId] = useState<string | null>(null)
  const [exportOpen, setExportOpen] = useState(false)
  const [confirmState, setConfirmState] = useState<{ title: string; message: string; action: () => void } | null>(null)

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify({ records })) }, [records])
  useEffect(() => {
    if (globalQuery) { setSearch(globalQuery); setView('all'); setPage(1) }
  }, [globalQuery])
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (exportWrapRef.current && !exportWrapRef.current.contains(e.target as Node)) setExportOpen(false)
    }
    document.addEventListener('click', onDocClick)
    return () => document.removeEventListener('click', onDocClick)
  }, [])

  const stats = useMemo(() => {
    const total = records.length
    const delivered = records.filter((r) => r.status === 'Delivered').length
    const pending = records.filter((r) => r.status === 'Pending').length
    const failed = records.filter(isFailure).length
    const cost = records.reduce((n, r) => n + r.estimatedCost, 0)
    return { total, delivered, pending, failed, rate: total ? Math.round((delivered / total) * 100) : 0, cost }
  }, [records])

  const usageRows = useMemo(() => records.filter((r) => matchesPeriod(r, usagePeriod)), [records, usagePeriod])
  const usageStats = useMemo(() => ({
    total: usageRows.length,
    delivered: usageRows.filter((r) => r.status === 'Delivered').length,
    failed: usageRows.filter(isFailure).length,
    segments: usageRows.reduce((n, r) => n + r.segments, 0),
    cost: usageRows.reduce((n, r) => n + r.estimatedCost, 0),
  }), [usageRows])

  const statusBreakdown = useMemo(() => {
    const items = [
      { key: 'delivered', label: 'Delivered', count: usageStats.delivered },
      { key: 'pending', label: 'Pending', count: usageRows.filter((r) => r.status === 'Pending').length },
      { key: 'failed', label: 'Failed', count: usageRows.filter((r) => r.status === 'Failed').length },
      { key: 'rejected', label: 'Rejected', count: usageRows.filter((r) => r.status === 'Rejected').length },
    ]
    const max = Math.max(1, ...items.map((x) => x.count))
    return items.map((x) => ({ ...x, pct: Math.round((x.count / max) * 100) }))
  }, [usageRows, usageStats])

  const categoryBreakdown = useMemo(() => {
    const items = CATEGORIES.map((c) => ({ label: c, count: usageRows.filter((r) => r.category === c).length })).filter((x) => x.count > 0).sort((a, b) => b.count - a.count)
    return items.map((x) => ({ ...x, pct: Math.round((x.count / Math.max(1, usageRows.length)) * 100) }))
  }, [usageRows])

  const recent = useMemo(() => records.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5), [records])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return records.filter((r) => {
      if (view === 'delivered' && r.status !== 'Delivered') return false
      if (view === 'pending' && r.status !== 'Pending') return false
      if (view === 'failed' && !isFailure(r)) return false
      if (q && !`${r.smsId} ${r.recipientName} ${r.phoneNumber} ${maskPhone(r.phoneNumber)} ${r.message}`.toLowerCase().includes(q)) return false
      if (statusFilter !== 'all' && r.status !== statusFilter) return false
      if (categoryFilter !== 'all' && r.category !== categoryFilter) return false
      if (sourceFilter !== 'all' && r.sourceModule !== sourceFilter) return false
      if (dateFilter !== 'all' && !matchesPeriod(r, dateFilter)) return false
      if (recipientTypeFilter !== 'all' && r.recipientType !== recipientTypeFilter) return false
      return true
    }).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }, [records, view, search, statusFilter, categoryFilter, sourceFilter, dateFilter, recipientTypeFilter])

  const pageSize = 8
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const pageRows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)

  const selectedRecord = selectedId ? records.find((r) => r.smsId === selectedId) ?? null : null
  const drawerRecord = drawerId ? records.find((r) => r.smsId === drawerId) ?? null : null

  function openDetail(id: string) { setSelectedId(id); setDrawerId(id) }

  function markReviewed(id: string) {
    setRecords((prev) => prev.map((r) => (r.smsId === id ? { ...r, reviewed: true } : r)))
    showToast('SMS record marked for review')
  }

  function simulateRetry(r: SmsRecord) {
    if (!isFailure(r) || !r.retryEligible) { showToast('This message is not eligible for retry'); return }
    setConfirmState({
      title: 'Simulate SMS retry?',
      message: `This will only update local prototype data for ${r.smsId}. No real SMS message will be sent.`,
      action: () => {
        setRecords((prev) => prev.map((x) => (x.smsId === r.smsId ? { ...x, status: 'Pending', failureReason: '', deliveredAt: '', retryEligible: false, retryCount: x.retryCount + 1, reviewed: true } : x)))
        showToast(`Simulated retry queued for ${r.smsId}`)
      },
    })
  }

  function exportCSV(scope: 'all' | 'delivered' | 'pending' | 'failed' | 'message') {
    const rows = scope === 'delivered' ? records.filter((r) => r.status === 'Delivered')
      : scope === 'pending' ? records.filter((r) => r.status === 'Pending')
        : scope === 'failed' ? records.filter(isFailure)
          : scope === 'message' && selectedRecord ? [selectedRecord] : records
    const labels: Record<string, string> = { all: 'All SMS records', delivered: 'Delivered messages', pending: 'Pending messages', failed: 'Failed messages', message: 'Selected SMS record' }
    showToast(`${labels[scope]} CSV prepared (${rows.length} rows)`)
    setExportOpen(false)
  }

  function statusPill(s: SmsStatus) {
    const icon = s === 'Delivered' ? 'circle-check' : s === 'Pending' ? 'clock' : s === 'Failed' ? 'alert-circle' : 'ban'
    return <span className={`status-pill ${s.toLowerCase()}`}><i className={`ti ti-${icon}`} />{s}</span>
  }
  function retryPill(r: SmsRecord) {
    if (r.retryCount > 0) return <span className="action-pill reviewed"><i className="ti ti-refresh" />Retry queued</span>
    if (r.reviewed) return <span className="action-pill reviewed"><i className="ti ti-bookmark" />Marked for review</span>
    if (r.retryEligible) return <span className="action-pill eligible"><i className="ti ti-refresh" />Eligible</span>
    return <span className="action-pill ineligible"><i className="ti ti-ban" />Not eligible</span>
  }

  function renderTimeline(r: SmsRecord) {
    const finalLabel = r.status === 'Delivered' ? 'Delivered (simulated)' : r.status === 'Pending' ? 'Awaiting simulated delivery' : r.status === 'Failed' ? 'Delivery failed (simulated)' : 'Message rejected (simulated)'
    const finalClass = r.status === 'Delivered' ? 'done' : r.status === 'Pending' ? 'current' : 'failed'
    const steps = [
      { label: 'Message created', time: formatDateTime(r.createdAt), cls: 'done', desc: 'Record created in this prototype.', icon: 'file-plus' },
      { label: 'Message queued', time: formatDateTime(r.createdAt), cls: 'done', desc: 'Placed in a simulated local queue.', icon: 'list' },
      { label: 'Submitted to gateway (simulated)', time: formatDateTime(r.createdAt), cls: r.status === 'Pending' ? 'current' : 'done', desc: 'No real SMS gateway is connected.', icon: 'send' },
      { label: finalLabel, time: formatDateTime(r.deliveredAt || r.createdAt), cls: finalClass, desc: r.failureReason || (r.status === 'Delivered' ? 'Simulated delivery recorded.' : 'Pending in local mock data.'), icon: r.status === 'Delivered' ? 'circle-check' : r.status === 'Pending' ? 'clock' : 'alert-circle' },
    ]
    return (
      <div className="timeline">
        {steps.map((s) => (
          <div className={`timeline-step ${s.cls}`} key={s.label}>
            <div className="timeline-dot"><i className={`ti ti-${s.icon}`} /></div>
            <div><div className="timeline-label">{s.label}</div><div className="timeline-time">{s.time}</div><div className="timeline-desc">{s.desc}</div></div>
          </div>
        ))}
      </div>
    )
  }

  function renderDetailGrid(r: SmsRecord) {
    return (
      <div className="detail-info-grid">
        <div className="info-block"><div className="info-label">Message ID</div><div className="info-val">{r.smsId}</div></div>
        <div className="info-block"><div className="info-label">Recipient</div><div className="info-val">{r.recipientName}</div></div>
        <div className="info-block"><div className="info-label">Recipient ID</div><div className="info-val">{r.recipientId}</div></div>
        <div className="info-block"><div className="info-label">Phone number</div><div className="info-val">{maskPhone(r.phoneNumber)}</div></div>
        <div className="info-block"><div className="info-label">Category</div><div className="info-val">{r.category}</div></div>
        <div className="info-block"><div className="info-label">Status</div><div className="info-val">{statusPill(r.status)}</div></div>
        <div className="info-block"><div className="info-label">Date submitted</div><div className="info-val">{formatDateTime(r.createdAt)}</div></div>
        <div className="info-block"><div className="info-label">Delivery timestamp</div><div className="info-val">{formatDateTime(r.deliveredAt)}</div></div>
        <div className="info-block"><div className="info-label">Message segments</div><div className="info-val">{r.segments}</div></div>
        <div className="info-block"><div className="info-label">Estimated cost</div><div className="info-val">{money(r.estimatedCost)}</div></div>
        <div className="info-block"><div className="info-label">Source module</div><div className="info-val">{r.sourceModule}</div></div>
        <div className="info-block"><div className="info-label">Related record</div><div className="info-val">{r.relatedRecordId}</div></div>
        <div className="info-block"><div className="info-label">Announcement ID</div><div className="info-val">{r.sourceModule === 'Announcements' ? r.relatedRecordId : '—'}</div></div>
        <div className="info-block"><div className="info-label">Notification ID</div><div className="info-val">{r.sourceModule === 'Notifications' ? r.relatedRecordId : '—'}</div></div>
        <div className="info-block wide"><div className="info-label">Failure reason</div><div className="info-val">{r.failureReason || 'Not applicable'}</div></div>
        <div className="info-block wide"><div className="info-label">Retry status</div><div className="info-val">{r.retryCount ? `Simulated retry queued (${r.retryCount})` : 'No retry recorded'}</div></div>
      </div>
    )
  }

  return (
    <div className="adm-sms-logs" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <section className="page-header">
        <div>
          <div className="breadcrumb"><Link to="/admin">Dashboard</Link><i className="ti ti-chevron-right" /><span>Communication</span><i className="ti ti-chevron-right" /><span>SMS Logs</span></div>
          <h1 className="page-title">SMS Logs</h1>
          <p className="page-subtitle">Monitor simulated SMS delivery, inspect failures and analyse message usage across Ubuntufy.</p>
        </div>
        <div className="header-actions">
          <div className="count-chip"><i className="ti ti-message-circle" /><strong>{stats.total}</strong> messages</div>
          <div className="export-wrap" ref={exportWrapRef}>
            <button type="button" className="btn-navy" onClick={() => setExportOpen((o) => !o)}><i className="ti ti-download" />Export CSV <i className="ti ti-chevron-down" /></button>
            <div className={`export-menu${exportOpen ? ' open' : ''}`}>
              <div className="export-menu-title">Export records</div>
              <button type="button" onClick={() => exportCSV('all')}><i className="ti ti-files" />All SMS records</button>
              <button type="button" onClick={() => exportCSV('delivered')}><i className="ti ti-circle-check" />Delivered messages</button>
              <button type="button" onClick={() => exportCSV('pending')}><i className="ti ti-clock" />Pending messages</button>
              <button type="button" onClick={() => exportCSV('failed')}><i className="ti ti-alert-circle" />Failed messages</button>
            </div>
          </div>
        </div>
      </section>

      <div className="tabs">
        {([
          ['overview', 'SMS Overview', 'ti-chart-dots', stats.total],
          ['all', 'All SMS Logs', 'ti-files', stats.total],
          ['delivered', 'Delivered', 'ti-circle-check', stats.delivered],
          ['pending', 'Pending', 'ti-clock', stats.pending],
          ['failed', 'Failed', 'ti-alert-circle', stats.failed],
          ['details', 'Message Details', 'ti-list-details', selectedId ? 1 : 0],
        ] as const).map(([key, label, icon, count]) => (
          <button key={key} type="button" className={`tab-btn${view === key ? ' active' : ''}`} onClick={() => { setView(key); setStatusFilter('all'); setPage(1) }}>
            <i className={`ti ${icon}`} />{label} <span className="tab-count">{count}</span>
          </button>
        ))}
      </div>

      <section className="stat-grid">
        <div className="stat-card"><div className="stat-card-top"><div className="stat-icon-wrap blue"><i className="ti ti-message-circle" /></div><span className="mini-badge">2026</span></div><div><div className="stat-lbl">Total SMS Messages</div><div className="stat-value">{stats.total}</div><div className="stat-desc">All logged messages</div></div><div className="stat-sub blue"><i className="ti ti-list" /><span>Simulated records only</span></div></div>
        <div className="stat-card"><div className="stat-card-top"><div className="stat-icon-wrap green"><i className="ti ti-circle-check" /></div><span className="mini-badge green">Complete</span></div><div><div className="stat-lbl">Successfully Delivered</div><div className="stat-value">{stats.delivered}</div><div className="stat-desc">Shown as delivered in mock data</div></div><div className="stat-sub green"><i className="ti ti-send" /><span>No real gateway used</span></div></div>
        <div className="stat-card priority"><div className="stat-card-top"><div className="stat-icon-wrap amber"><i className="ti ti-clock" /></div><span className="mini-badge amber">Queue</span></div><div><div className="stat-lbl amber">Pending Delivery</div><div className="stat-value">{stats.pending}</div><div className="stat-desc">Awaiting simulated delivery</div></div><div className="stat-sub amber"><i className="ti ti-hourglass" /><span>Monitor only</span></div></div>
        <div className="stat-card"><div className="stat-card-top"><div className="stat-icon-wrap red"><i className="ti ti-alert-circle" /></div><span className="mini-badge red">Attention</span></div><div><div className="stat-lbl">Failed Messages</div><div className="stat-value">{stats.failed}</div><div className="stat-desc">Includes rejected records</div></div><div className="stat-sub red"><i className="ti ti-refresh" /><span>Retry where eligible</span></div></div>
        <div className="stat-card"><div className="stat-card-top"><div className="stat-icon-wrap purple"><i className="ti ti-chart-line" /></div><span className="mini-badge">Rate</span></div><div><div className="stat-lbl">Delivery Rate</div><div className="stat-value">{stats.rate}%</div><div className="stat-desc">Delivered divided by total logs</div></div><div className="stat-sub"><i className="ti ti-info-circle" /><span>Calculated from mock data</span></div></div>
        <div className="stat-card"><div className="stat-card-top"><div className="stat-icon-wrap teal"><i className="ti ti-coin" /></div><span className="mini-badge">Estimate</span></div><div><div className="stat-lbl">Estimated SMS Usage</div><div className="stat-value">{money(stats.cost)}</div><div className="stat-desc">Based on message segments</div></div><div className="stat-sub"><i className="ti ti-info-circle" /><span>Simulated cost only</span></div></div>
      </section>

      {view === 'overview' && (
        <div className="view-panel active">
          <section>
            <div className="section-head"><div><h2 className="section-title">Quick Actions</h2><p className="section-subtitle">Monitoring shortcuts for the SMS logs dashboard.</p></div></div>
            <div className="quick-grid">
              <div className="quick-card" onClick={() => setView('all')}><div className="quick-icon"><i className="ti ti-files" /></div><div className="quick-label">View All SMS</div><div className="quick-value">{stats.total}</div><div className="quick-desc">Open the complete log</div></div>
              <div className="quick-card" onClick={() => setView('delivered')}><div className="quick-icon green"><i className="ti ti-circle-check" /></div><div className="quick-label">View Delivered</div><div className="quick-value">{stats.delivered}</div><div className="quick-desc">Inspect completed messages</div></div>
              <div className="quick-card" onClick={() => setView('pending')}><div className="quick-icon amber"><i className="ti ti-clock" /></div><div className="quick-label">View Pending</div><div className="quick-value">{stats.pending}</div><div className="quick-desc">Review queued messages</div></div>
              <div className="quick-card" onClick={() => setView('failed')}><div className="quick-icon red"><i className="ti ti-alert-circle" /></div><div className="quick-label">View Failed</div><div className="quick-value">{stats.failed}</div><div className="quick-desc">Inspect failures and retries</div></div>
              <div className="quick-card" onClick={() => exportCSV('all')}><div className="quick-icon purple"><i className="ti ti-download" /></div><div className="quick-label">Export SMS Logs</div><div className="quick-value"><i className="ti ti-file-spreadsheet" /></div><div className="quick-desc">Prepare local CSV</div></div>
              <div className="quick-card" onClick={() => document.getElementById('usageSection')?.scrollIntoView({ behavior: 'smooth' })}><div className="quick-icon blue"><i className="ti ti-chart-bar" /></div><div className="quick-label">View Usage Summary</div><div className="quick-value">{money(stats.cost)}</div><div className="quick-desc">Review simulated cost</div></div>
            </div>
          </section>

          <section id="usageSection">
            <div className="section-head">
              <div><h2 className="section-title">SMS Usage &amp; Cost Overview</h2><p className="section-subtitle">{usagePeriod === 'academic' ? 'This academic year (2026)' : usagePeriod === 'month' ? 'Last 30 days' : usagePeriod === 'week' ? 'Last 7 days' : 'Today'}: {usageStats.total} simulated SMS records.</p></div>
              <select className="filter-select" value={usagePeriod} onChange={(e) => setUsagePeriod(e.target.value as typeof usagePeriod)}>
                <option value="today">Today</option><option value="week">Last 7 days</option><option value="month">Last 30 days</option><option value="academic">This academic year</option>
              </select>
            </div>
            <div className="overview-card">
              <div className="overview-card-head"><div className="overview-card-title">Usage Snapshot</div><span className="mini-badge">Simulated estimate</span></div>
              <div className="usage-grid">
                <div className="usage-tile"><div className="stat-lbl">Total messages</div><div className="stat-value">{usageStats.total}</div></div>
                <div className="usage-tile"><div className="stat-lbl">Delivered</div><div className="stat-value">{usageStats.delivered}</div></div>
                <div className="usage-tile"><div className="stat-lbl">Failed / rejected</div><div className="stat-value">{usageStats.failed}</div></div>
                <div className="usage-tile"><div className="stat-lbl">Message segments</div><div className="stat-value">{usageStats.segments}</div></div>
                <div className="usage-tile"><div className="stat-lbl">Estimated cost</div><div className="stat-value">{money(usageStats.cost)}</div></div>
              </div>
              <div className="sim-note">Assumption: {money(COST_PER_SEGMENT)} per message segment. This estimate is not provider billing and no SMS messages are sent.</div>
            </div>
          </section>

          <section className="overview-grid">
            <div className="overview-card">
              <div className="overview-card-head"><div className="overview-card-title">Recent SMS Activity</div><button type="button" className="btn-clear" onClick={() => setView('all')}><i className="ti ti-arrow-right" />View all</button></div>
              <div>
                {recent.map((r) => (
                  <div className="recent-item" key={r.smsId}>
                    <div className="recent-main">
                      <div className="recent-title">{r.smsId} · {r.recipientName}</div>
                      <div className="recent-meta"><span>{r.category}</span><span>·</span>{statusPill(r.status)}<span>{formatDateTime(r.createdAt)}</span></div>
                    </div>
                    <button type="button" className="mini-btn" onClick={() => openDetail(r.smsId)}><i className="ti ti-eye" />View</button>
                  </div>
                ))}
              </div>
            </div>
            <div className="overview-card">
              <div className="overview-card-head"><div className="overview-card-title">Message Category Analysis</div><span className="mini-badge">{usageRows.length} messages</span></div>
              <div>
                {categoryBreakdown.map((x) => (
                  <div className="breakdown-row" key={x.label}>
                    <div className="breakdown-head"><span>{x.label}</span><strong>{x.count} · {x.pct}%</strong></div>
                    <div className="breakdown-track"><div className="breakdown-fill" style={{ width: `${x.pct}%` }} /></div>
                  </div>
                ))}
              </div>
              <div className="pref-section-title">Delivery status</div>
              <div style={{ marginTop: 10 }}>
                {statusBreakdown.map((x) => (
                  <div className="breakdown-row" key={x.key}>
                    <div className="breakdown-head"><span>{x.label}</span><strong>{x.count}</strong></div>
                    <div className="breakdown-track"><div className={`breakdown-fill ${x.key}`} style={{ width: `${x.pct}%` }} /></div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {view !== 'overview' && view !== 'details' && (
        <div className="view-panel active">
          <section>
            <div className="section-head">
              <div>
                <h2 className="section-title">{view === 'delivered' ? 'Delivered Messages' : view === 'pending' ? 'Pending Messages' : view === 'failed' ? 'Failed Messages' : 'All SMS Logs'}</h2>
                <p className="section-subtitle">{view === 'failed' ? 'Inspect failure reasons, review flags and simulated retry eligibility.' : 'Search, filter and monitor simulated SMS delivery records.'}</p>
              </div>
              <span className="mini-badge">{filtered.length} messages</span>
            </div>
            <div className="table-card">
              <div className="filter-bar">
                <div className="filter-controls">
                  <div className="table-input-search"><i className="ti ti-search" /><input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} placeholder="ID, recipient, phone or content…" /></div>
                  <select className="filter-select" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value as 'all' | SmsStatus); setPage(1) }}><option value="all">All statuses</option><option>Delivered</option><option>Pending</option><option>Failed</option><option>Rejected</option></select>
                  <select className="filter-select" value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setPage(1) }}><option value="all">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
                  <select className="filter-select" value={sourceFilter} onChange={(e) => { setSourceFilter(e.target.value); setPage(1) }}><option value="all">All sources</option>{SOURCE_MODULES.map((s) => <option key={s}>{s}</option>)}</select>
                  <select className="filter-select" value={dateFilter} onChange={(e) => { setDateFilter(e.target.value); setPage(1) }}><option value="all">Any date</option><option value="today">Today</option><option value="week">Last 7 days</option><option value="month">Last 30 days</option><option value="academic">This academic year</option></select>
                  <select className="filter-select" value={recipientTypeFilter} onChange={(e) => { setRecipientTypeFilter(e.target.value); setPage(1) }}><option value="all">All recipient types</option>{RECIPIENT_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
                  <button type="button" className="btn-clear" onClick={() => { setSearch(''); setStatusFilter('all'); setCategoryFilter('all'); setSourceFilter('all'); setDateFilter('all'); setRecipientTypeFilter('all'); setPage(1) }}><i className="ti ti-filter-off" />Clear</button>
                </div>
              </div>
              <div className="responsive-table-wrap">
                <table className="data-table">
                  <thead>
                    {view === 'failed' ? (
                      <tr><th>Message ID</th><th>Recipient</th><th>Phone</th><th>Failure date</th><th>Failure reason</th><th>Category</th><th>Retry eligibility</th><th style={{ textAlign: 'right' }}>Actions</th></tr>
                    ) : (
                      <tr><th>Message ID</th><th>Recipient</th><th>Phone</th><th>Category</th><th>Message preview</th><th>Date &amp; time</th><th>Status</th><th>Segments</th><th style={{ textAlign: 'right' }}>Actions</th></tr>
                    )}
                  </thead>
                  <tbody>
                    {pageRows.length === 0 ? (
                      <tr><td colSpan={view === 'failed' ? 8 : 9}><div className="empty-state"><div className="empty-state-icon"><i className="ti ti-message-circle-off" /></div><h3>No SMS records found</h3><p>Try another search term or clear the active filters.</p></div></td></tr>
                    ) : pageRows.map((r) => view === 'failed' ? (
                      <tr key={r.smsId} onClick={() => openDetail(r.smsId)}>
                        <td><div className="id-cell">{r.smsId}</div></td>
                        <td><div className="recipient-cell">{r.recipientName}</div><div className="recipient-sub">{r.recipientId}</div></td>
                        <td className="muted-cell">{maskPhone(r.phoneNumber)}</td>
                        <td className="muted-cell">{formatDateTime(r.createdAt)}</td>
                        <td className="muted-cell">{r.failureReason || '—'}</td>
                        <td><span className="category-pill">{r.category}</span></td>
                        <td>{retryPill(r)}</td>
                        <td>
                          <div className="action-btns" onClick={(e) => e.stopPropagation()}>
                            <button type="button" className="act-btn" title="View details" onClick={() => openDetail(r.smsId)}><i className="ti ti-eye" /></button>
                            {!r.reviewed && <button type="button" className="act-btn amber" title="Mark for review" onClick={() => markReviewed(r.smsId)}><i className="ti ti-bookmark" /></button>}
                            {r.retryEligible && <button type="button" className="act-btn amber" title="Simulate retry" onClick={() => simulateRetry(r)}><i className="ti ti-refresh" /></button>}
                          </div>
                        </td>
                      </tr>
                    ) : (
                      <tr key={r.smsId} onClick={() => openDetail(r.smsId)}>
                        <td><div className="id-cell">{r.smsId}</div></td>
                        <td><div className="recipient-cell">{r.recipientName}</div><div className="recipient-sub">{r.recipientType} · {r.recipientId}</div></td>
                        <td className="muted-cell">{maskPhone(r.phoneNumber)}</td>
                        <td><span className="category-pill"><i className={`ti ti-${categoryIcon(r.category)}`} />{r.category}</span></td>
                        <td><div className="preview-cell" title={r.message}>{r.message.length > 82 ? `${r.message.slice(0, 82)}…` : r.message}</div></td>
                        <td className="muted-cell">{formatDateTime(r.createdAt)}</td>
                        <td>{statusPill(r.status)}</td>
                        <td className="muted-cell">{r.segments}</td>
                        <td>
                          <div className="action-btns" onClick={(e) => e.stopPropagation()}>
                            <button type="button" className="act-btn" title="View details" onClick={() => openDetail(r.smsId)}><i className="ti ti-eye" /></button>
                            {isFailure(r) && !r.reviewed && <button type="button" className="act-btn amber" title="Mark for review" onClick={() => markReviewed(r.smsId)}><i className="ti ti-bookmark" /></button>}
                            {isFailure(r) && r.retryEligible && <button type="button" className="act-btn amber" title="Simulate retry" onClick={() => simulateRetry(r)}><i className="ti ti-refresh" /></button>}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="table-footer">
                <div className="page-info">{filtered.length ? `Showing ${(safePage - 1) * pageSize + 1}–${Math.min(safePage * pageSize, filtered.length)} of ${filtered.length} messages` : 'Showing 0 of 0 messages'}</div>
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

      {view === 'details' && (
        <div className="view-panel active">
          {!selectedRecord ? (
            <div className="table-card">
              <div className="empty-state">
                <div className="empty-state-icon"><i className="ti ti-list-details" /></div>
                <h3>No message selected</h3>
                <p>Open any SMS record from the log tables to inspect its full details here.</p>
                <button type="button" className="btn-navy" onClick={() => setView('all')}><i className="ti ti-files" />Browse SMS Logs</button>
              </div>
            </div>
          ) : (
            <section>
              <div className="section-head">
                <div><h2 className="section-title">Message Details · {selectedRecord.smsId}</h2><p className="section-subtitle">Complete simulated delivery record and status timeline.</p></div>
                <button type="button" className="btn-outline" onClick={() => setDrawerId(selectedRecord.smsId)}><i className="ti ti-maximize" />Open in drawer</button>
              </div>
              <div className="detail-layout">
                <div>
                  <div className="detail-card"><div className="overview-card-head"><div className="overview-card-title">Full message content</div><span className="mini-badge">Simulated record</span></div><div className="detail-message">{selectedRecord.message}</div></div>
                  <div className="detail-card"><div className="overview-card-head"><div className="overview-card-title">Record details</div>{retryPill(selectedRecord)}</div>{renderDetailGrid(selectedRecord)}</div>
                </div>
                <div className="detail-card"><div className="overview-card-head"><div className="overview-card-title">Status timeline</div><span className="mini-badge">Simulated</span></div>{renderTimeline(selectedRecord)}</div>
              </div>
            </section>
          )}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button type="button" className="btn-clear" onClick={() => setConfirmState({ title: 'Reset demo data?', message: 'Restore the original SMS log records and clear local changes?', action: () => { setRecords(JSON.parse(JSON.stringify(SMS_SEED))); setSelectedId(null); showToast('Demo data restored') } })}>
          <i className="ti ti-refresh" />Reset demo data
        </button>
      </div>

      {/* Detail Drawer */}
      <div className={`drawer-overlay${drawerRecord ? ' open' : ''}`} onClick={() => setDrawerId(null)}>
        {drawerRecord && (
          <div className="drawer" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-hero">
              <button type="button" className="drawer-close" onClick={() => setDrawerId(null)}><i className="ti ti-x" /></button>
              <div className="drawer-title">{drawerRecord.smsId} · {drawerRecord.recipientName}</div>
              <div className="drawer-meta-row">{statusPill(drawerRecord.status)}<span>{drawerRecord.category}</span><span>{maskPhone(drawerRecord.phoneNumber)}</span></div>
            </div>
            <div className="drawer-body">
              <div className="detail-card"><div className="overview-card-head"><div className="overview-card-title">Full message content</div><span className="mini-badge">Simulated record</span></div><div className="detail-message">{drawerRecord.message}</div></div>
              <div className="detail-card"><div className="overview-card-head"><div className="overview-card-title">Record details</div>{retryPill(drawerRecord)}</div>{renderDetailGrid(drawerRecord)}</div>
              <div><div className="drawer-section-title">Status timeline</div>{renderTimeline(drawerRecord)}</div>
            </div>
            <div className="drawer-actions">
              <button type="button" className="btn-outline" onClick={() => setDrawerId(null)}>Close</button>
              {isFailure(drawerRecord) && !drawerRecord.reviewed && <button type="button" className="btn-outline" onClick={() => markReviewed(drawerRecord.smsId)}><i className="ti ti-bookmark" />Mark for review</button>}
              {isFailure(drawerRecord) && drawerRecord.retryEligible && <button type="button" className="btn-amber" onClick={() => simulateRetry(drawerRecord)}><i className="ti ti-refresh" />Simulate retry</button>}
              {relatedRoute(drawerRecord.sourceModule) && <Link className="btn-outline" to={relatedRoute(drawerRecord.sourceModule)}><i className="ti ti-arrow-right" />View Related</Link>}
              <button type="button" className="btn-outline" onClick={() => exportCSV('message')}><i className="ti ti-download" />Export Record</button>
            </div>
          </div>
        )}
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

export default function AdminSmsLogs() {
  return (
    <AdminLayout
      topbarTitle="Communication"
      topbarSub="SMS delivery logs and usage"
      searchPlaceholder="Search SMS logs…"
      searchShortcut="/"
    >
      <SmsLogsInner />
    </AdminLayout>
  )
}
