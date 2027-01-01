import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import AdminLayout from '../../layouts/AdminLayout'
import { useAdminShell } from './adminShellContext'
import './styles/reports.css'

type ViewTab = 'catalogue' | 'preview' | 'history'
type ReportKind = 'table' | 'chart' | 'capacity' | 'trend'

interface ReportFilters {
  dateRange: string
  year: string
  grade: string
  class: string
  teacher: string
  studentStatus: string
  enrollmentStatus: string
}

interface ReportDef {
  id: string
  category: string
  name: string
  description: string
  icon: string
  tone: string
  dataset: string
  kind: ReportKind
  groupField?: string
  filters: string[]
  columns: Array<[string, string]>
  fixedStatus?: string
}

interface HistoryEntry {
  id: string
  reportId: string
  name: string
  category: string
  generatedBy: string
  generatedAt: string
  format: string
  records: number
  status: string
  filters: ReportFilters
}

const HISTORY_KEY = 'ubuntify_reports_history_v1'
const SETTINGS_KEY = 'ubuntify_school_settings_v1'
const PROTOTYPE_TODAY = '2026-11-18'
const CATEGORIES = ['Student Reports', 'Academic Reports', 'Staff Reports', 'Enrollment Reports', 'Administrative Reports']
const DATE_LABELS: Record<string, string> = { today: 'Today', week: 'Last 7 days', month: 'Last 30 days', term: 'This term', academic: 'Academic year', all: 'All dates' }
const STUDENT_STATUSES = ['Active', 'Pending', 'Inactive', 'Rejected']
const ENROLLMENT_STATUSES = ['Approved', 'Pending', 'Rejected', 'Inactive']
const FIRST_NAMES = ['Amahle', 'Bongani', 'Neo', 'Sipho', 'Thandi', 'Johan', 'Lerato', 'Kabelo', 'Sarah', 'Daniel', 'Ayanda', 'Musa', 'Zanele', 'Sibusiso', 'Nomvula', 'Pieter', 'Precious', 'Andile', 'Lindiwe', 'Mpho', 'Tebogo', 'Nomsa', 'Ruan', 'Karabo', 'Dineo', 'Siyabonga', 'Annelie', 'Vuyo', 'Michaela', 'Tumelo']
const SURNAMES = ['Dube', 'Khumalo', 'Mokoena', 'Ndlovu', 'van Wyk', 'Dlamini', 'Peters', 'Cele', 'Mahlangu', 'Botha', 'Nkosi', 'Sithole', 'Van der Merwe', 'Zulu', 'Mabaso', 'Olivier', 'Molekane', 'Gcaba', 'Fourie', 'Baloyi']
const DEPARTMENTS = ['Languages', 'Mathematics', 'Sciences', 'Humanities', 'Technology']
const SUBJECT_SEEDS: Array<[string, string, string]> = [['English', 'ENG', '8–12'], ['Mathematics', 'MAT', '8–12'], ['Physical Science', 'PSC', '10–12'], ['Biology', 'BIO', '10–12'], ['History', 'HIS', '8–11'], ['Geography', 'GEO', '8–12'], ['Information Technology', 'IT', '10–12'], ['Life Orientation', 'LO', '8–12']]

function pad(n: number) { return String(n).padStart(2, '0') }
function nameAt(i: number) { return `${FIRST_NAMES[i % FIRST_NAMES.length]} ${SURNAMES[Math.floor(i / FIRST_NAMES.length) % SURNAMES.length]}` }
function loadContext() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    if (raw) {
      const s = JSON.parse(raw) as { academic?: { currentYear?: string; years?: Array<{ label: string }> }; appearance?: { displayName?: string }; general?: { schoolName?: string } }
      return {
        year: String(s.academic?.currentYear || '2026'),
        schoolName: String(s.appearance?.displayName || s.general?.schoolName || 'Ubuntufy High School'),
        years: (s.academic?.years || []).map((y) => String(y.label)),
      }
    }
  } catch { /* ignore */ }
  return { year: '2026', schoolName: 'Ubuntufy High School', years: ['2026', '2025', '2024'] }
}

function buildDatasets(year: string) {
  const dateAt = (i: number) => `${year}-${pad(1 + (i % 11))}-${pad(1 + ((i * 7) % 27))}`
  const classPlan = [5, 5, 5, 5, 4]
  let cc = 0
  const classes: Array<Record<string, unknown>> = []
  classPlan.forEach((count, gi) => {
    for (let j = 0; j < count; j++) {
      cc++
      const grade = String(8 + gi)
      const className = grade + ['A', 'B', 'C', 'D', 'E'][j]
      const capacity = 40 + (j % 3) * 2
      classes.push({ classId: `CLS-${String(cc).padStart(3, '0')}`, className, name: className, grade, capacity, enrollment: Math.max(29, capacity - 2 - ((cc * 3) % 8)), teacherId: `TCH-${String((cc % 38) + 1).padStart(3, '0')}`, status: 'Active', year })
    }
  })
  const teachers: Array<Record<string, unknown>> = Array.from({ length: 38 }, (_, i) => {
    const primary = classes[i % classes.length]
    const secondary = classes[(i + 7) % classes.length]
    const clsList = secondary.className !== primary.className ? [primary.className, secondary.className] : [primary.className]
    return { teacherId: `TCH-${String(i + 1).padStart(3, '0')}`, name: nameAt(i), department: DEPARTMENTS[i % DEPARTMENTS.length], employeeId: `EMP-${String(i + 1).padStart(3, '0')}`, classes: clsList, subjects: [SUBJECT_SEEDS[i % SUBJECT_SEEDS.length][0], SUBJECT_SEEDS[(i + 3) % SUBJECT_SEEDS.length][0]], status: i % 19 === 0 ? 'Inactive' : 'Active', year }
  })
  const students: Array<Record<string, unknown>> = Array.from({ length: 486 }, (_, i) => {
    const cls = classes[i % classes.length]
    const teacher = teachers.find((t) => t.teacherId === cls.teacherId) || teachers[0]
    const status = i % 20 === 0 ? 'Rejected' : i % 14 === 0 ? 'Inactive' : i % 9 === 0 ? 'Pending' : 'Active'
    const date = dateAt(i)
    return { studentId: `STU-${String(i + 1).padStart(3, '0')}`, name: nameAt(i + 3), grade: cls.grade, className: cls.className, gender: i % 2 === 0 ? 'Female' : 'Male', status, teacherId: teacher.teacherId, teacherName: teacher.name, admissionDate: date, date, year }
  })
  const enrollments: Array<Record<string, unknown>> = students.map((s, i) => {
    const status = s.status === 'Active' ? 'Approved' : s.status === 'Pending' ? 'Pending' : s.status === 'Rejected' ? 'Rejected' : 'Inactive'
    const d = new Date(`${String(s.admissionDate)}T00:00:00`)
    return { enrollmentId: `ENR-${String(i + 1).padStart(3, '0')}`, studentId: s.studentId, studentName: s.name, grade: s.grade, className: s.className, teacherName: s.teacherName, status, date: s.admissionDate, admissionDate: s.admissionDate, month: d.toLocaleDateString('en-GB', { month: 'short' }), year }
  })
  const transfers: Array<Record<string, unknown>> = Array.from({ length: 18 }, (_, i) => ({
    transferId: `TRF-${String(i + 1).padStart(3, '0')}`, studentName: nameAt(i + 11),
    fromClass: classes[i % classes.length].className, toClass: classes[(i + 5) % classes.length].className,
    grade: classes[(i + 5) % classes.length].grade, status: i % 7 === 0 ? 'Pending' : i % 11 === 0 ? 'Rejected' : 'Approved',
    date: dateAt(i + 4), year,
  }))
  const subjects: Array<Record<string, unknown>> = SUBJECT_SEEDS.map((s, i) => ({
    subjectId: `SUB-${String(i + 1).padStart(3, '0')}`, name: s[0], code: s[1], grades: s[2],
    enrollment: Math.round(486 * (0.34 + (i % 5) * 0.13)), status: 'Active', date: dateAt(i + 2), year,
  }))
  const announcements: Array<Record<string, unknown>> = Array.from({ length: 12 }, (_, i) => ({
    announcementId: `ANN-${String(17 - i).padStart(3, '0')}`,
    title: ['Grade 12 examination timetable', 'Parent-teacher meeting schedule', 'Staff development day', 'Term assembly programme', 'Portal maintenance notice', 'Community outreach week'][i % 6],
    audience: ['Parents', 'All', 'Teachers', 'Students'][i % 4], status: i % 5 === 0 ? 'Scheduled' : 'Published', date: dateAt(i + 6), year,
  }))
  const notifications: Array<Record<string, unknown>> = Array.from({ length: 14 }, (_, i) => ({
    notificationId: `NOT-${String(i + 1).padStart(3, '0')}`,
    title: ['Enrollment approval required', 'High-priority staff notice', 'SMS delivery review', 'New announcement published', 'Class capacity warning'][i % 5],
    audience: ['Administrators', 'Teachers', 'Parents', 'All'][i % 4], priority: i % 4 === 0 ? 'High' : 'Normal', status: i % 6 === 0 ? 'Unread' : 'Read', date: dateAt(i + 3), year,
  }))
  const sms: Array<Record<string, unknown>> = Array.from({ length: 16 }, (_, i) => ({
    smsId: `SMS-${String(i + 1).padStart(3, '0')}`, recipient: ['Parents', 'Teachers', 'Grade 12 learners', 'Administrators'][i % 4],
    messageType: ['Attendance alert', 'Enrollment update', 'Emergency notice', 'Fee reminder'][i % 4],
    status: i % 5 === 0 ? 'Failed' : i % 4 === 0 ? 'Pending' : 'Delivered', recipientCount: 18 + ((i * 17) % 140), date: dateAt(i + 2), year,
  }))
  const audit: Array<Record<string, unknown>> = Array.from({ length: 18 }, (_, i) => ({
    auditId: `AUD-${String(i + 1).padStart(3, '0')}`, user: ['A. Mokoena', 'N. Khumalo', 'S. Dube'][i % 3],
    module: ['Students', 'Teachers & Users', 'Classes & Enrollments', 'Announcements', 'Notifications', 'SMS Logs', 'Reports & Exports', 'School Settings'][i % 8],
    action: ['Updated record', 'Viewed report', 'Changed setting', 'Approved request', 'Exported data'][i % 5],
    status: i % 9 === 0 ? 'Flagged' : 'Recorded', date: dateAt(i + 1), year,
  }))
  const activity: Array<Record<string, unknown>> = Array.from({ length: 20 }, (_, i) => {
    const source = i % 5
    const item = [announcements, notifications, sms, enrollments, audit][source][i % 10]
    return {
      activityId: `ACT-${String(i + 1).padStart(3, '0')}`,
      type: ['Announcement', 'Notification', 'SMS', 'Enrollment', 'Audit'][source],
      module: ['Announcements', 'Notifications', 'SMS Logs', 'Enrollments', 'Audit Logs'][source],
      description: String(item.title || item.action || `Enrollment ${String(item.enrollmentId)} processed`),
      status: String(item.status || 'Recorded'), date: String(item.date || dateAt(i)), year,
    }
  })
  const classesWithTeacher: Array<Record<string, unknown>> = classes.map((c) => {
    const t = teachers.find((x) => x.teacherId === c.teacherId)
    return { ...c, teacherName: t?.name || 'Unassigned' }
  })
  return { classes: classesWithTeacher, teachers, students, enrollments, transfers, subjects, announcements, notifications, sms, audit, activity }
}

const REPORTS: ReportDef[] = [
  { id: 'student-register', category: 'Student Reports', name: 'Student Register', description: 'Learner identifiers, grade placement, class assignment and admission status.', icon: 'users', tone: 'blue', dataset: 'students', kind: 'table', filters: ['dateRange', 'year', 'grade', 'class', 'studentStatus'], columns: [['studentId', 'Student ID'], ['name', 'Student'], ['grade', 'Grade'], ['className', 'Class'], ['gender', 'Gender'], ['status', 'Status'], ['admissionDate', 'Admission date']] },
  { id: 'student-demographics', category: 'Student Reports', name: 'Student Demographics', description: 'Learner distribution by gender for the selected academic period.', icon: 'gender-transgender', tone: 'purple', dataset: 'students', kind: 'chart', groupField: 'gender', filters: ['dateRange', 'year', 'grade', 'class'], columns: [] },
  { id: 'student-enrollment-summary', category: 'Student Reports', name: 'Student Enrollment Summary', description: 'Enrollment records with approval status by learner and class.', icon: 'file-check', tone: 'green', dataset: 'enrollments', kind: 'chart', groupField: 'status', filters: ['dateRange', 'year', 'grade', 'class', 'enrollmentStatus'], columns: [] },
  { id: 'student-status-report', category: 'Student Reports', name: 'Student Status Report', description: 'Current student status breakdown for active, pending and inactive records.', icon: 'user-check', tone: 'teal', dataset: 'students', kind: 'chart', groupField: 'status', filters: ['dateRange', 'year', 'grade', 'class', 'studentStatus'], columns: [] },
  { id: 'student-transfers-report', category: 'Student Reports', name: 'Student Transfers Report', description: 'Approved, pending and rejected class transfer requests.', icon: 'arrows-exchange', tone: 'amber', dataset: 'transfers', kind: 'table', filters: ['dateRange', 'year', 'grade'], columns: [['transferId', 'Transfer ID'], ['studentName', 'Student'], ['fromClass', 'From'], ['toClass', 'To'], ['grade', 'Grade'], ['status', 'Status'], ['date', 'Date']] },
  { id: 'students-by-grade', category: 'Student Reports', name: 'Students by Grade', description: 'Student counts across each grade in the selected academic year.', icon: 'ladder', tone: 'blue', dataset: 'students', kind: 'chart', groupField: 'grade', filters: ['year', 'studentStatus'], columns: [] },
  { id: 'students-by-class', category: 'Student Reports', name: 'Students by Class', description: 'Student distribution across individual classes.', icon: 'building-store', tone: 'purple', dataset: 'students', kind: 'chart', groupField: 'className', filters: ['year', 'grade', 'studentStatus'], columns: [] },
  { id: 'class-register', category: 'Academic Reports', name: 'Class Register', description: 'Class list with grade, class teacher, enrollment and capacity.', icon: 'building-store', tone: 'blue', dataset: 'classes', kind: 'table', filters: ['year', 'grade', 'class', 'teacher'], columns: [['classId', 'Class ID'], ['className', 'Class'], ['grade', 'Grade'], ['teacherName', 'Class teacher'], ['enrollment', 'Enrollment'], ['capacity', 'Capacity'], ['status', 'Status']] },
  { id: 'class-capacity-report', category: 'Academic Reports', name: 'Class Capacity Report', description: 'Occupancy and spare seats by class to reveal over-subscribed and under-filled classes.', icon: 'chart-bar', tone: 'amber', dataset: 'classes', kind: 'capacity', filters: ['year', 'grade', 'class'], columns: [] },
  { id: 'subject-enrollment-report', category: 'Academic Reports', name: 'Subject Enrollment Report', description: 'Subject-level enrollment totals and grade coverage.', icon: 'book', tone: 'purple', dataset: 'subjects', kind: 'table', filters: ['year', 'dateRange'], columns: [['subjectId', 'Subject ID'], ['name', 'Subject'], ['code', 'Code'], ['grades', 'Grades'], ['enrollment', 'Enrollment'], ['status', 'Status']] },
  { id: 'teacher-allocation-report', category: 'Academic Reports', name: 'Teacher Allocation Report', description: 'Teaching staff allocation across departments, classes and subjects.', icon: 'users-group', tone: 'teal', dataset: 'teachers', kind: 'table', filters: ['year', 'teacher'], columns: [['teacherId', 'Teacher ID'], ['name', 'Teacher'], ['department', 'Department'], ['classes', 'Classes'], ['subjects', 'Subjects'], ['status', 'Status']] },
  { id: 'class-distribution-report', category: 'Academic Reports', name: 'Class Distribution Report', description: 'Number of classes offered at each grade level.', icon: 'chart-pie', tone: 'green', dataset: 'classes', kind: 'chart', groupField: 'grade', filters: ['year', 'grade'], columns: [] },
  { id: 'teacher-register', category: 'Staff Reports', name: 'Teacher Register', description: 'Employee identifiers, departments and employment status.', icon: 'id-card', tone: 'blue', dataset: 'teachers', kind: 'table', filters: ['dateRange', 'year', 'teacher'], columns: [['teacherId', 'Teacher ID'], ['name', 'Teacher'], ['employeeId', 'Employee ID'], ['department', 'Department'], ['status', 'Status']] },
  { id: 'staff-distribution-report', category: 'Staff Reports', name: 'Staff Distribution Report', description: 'Teacher distribution by department across the school.', icon: 'chart-pie', tone: 'purple', dataset: 'teachers', kind: 'chart', groupField: 'department', filters: ['year'], columns: [] },
  { id: 'teacher-class-allocation', category: 'Staff Reports', name: 'Teacher-Class Allocation', description: 'Direct mapping of teachers to their assigned classes.', icon: 'hierarchy', tone: 'green', dataset: 'classes', kind: 'table', filters: ['year', 'grade', 'class', 'teacher'], columns: [['classId', 'Class ID'], ['className', 'Class'], ['grade', 'Grade'], ['teacherName', 'Class teacher'], ['enrollment', 'Enrollment'], ['capacity', 'Capacity']] },
  { id: 'staff-account-status', category: 'Staff Reports', name: 'Staff Account Status', description: 'Active and inactive staff account distribution.', icon: 'user-check', tone: 'teal', dataset: 'teachers', kind: 'chart', groupField: 'status', filters: ['year', 'teacher'], columns: [] },
  { id: 'enrollment-summary', category: 'Enrollment Reports', name: 'Enrollment Summary', description: 'Application outcomes by stage for the selected enrollment period.', icon: 'file-check', tone: 'green', dataset: 'enrollments', kind: 'chart', groupField: 'status', filters: ['dateRange', 'year', 'grade', 'class', 'enrollmentStatus'], columns: [] },
  { id: 'pending-applications', category: 'Enrollment Reports', name: 'Pending Applications', description: 'Applications awaiting approval or rejection.', icon: 'clock-hour-4', tone: 'amber', dataset: 'enrollments', kind: 'table', filters: ['dateRange', 'year', 'grade', 'class'], columns: [['enrollmentId', 'Enrollment ID'], ['studentName', 'Student'], ['grade', 'Grade'], ['className', 'Class'], ['date', 'Applied date'], ['status', 'Status']], fixedStatus: 'Pending' },
  { id: 'approved-enrollments', category: 'Enrollment Reports', name: 'Approved Enrollments', description: 'Applications approved for admission in the selected period.', icon: 'circle-check', tone: 'green', dataset: 'enrollments', kind: 'table', filters: ['dateRange', 'year', 'grade', 'class'], columns: [['enrollmentId', 'Enrollment ID'], ['studentName', 'Student'], ['grade', 'Grade'], ['className', 'Class'], ['date', 'Approved date'], ['status', 'Status']], fixedStatus: 'Approved' },
  { id: 'rejected-applications', category: 'Enrollment Reports', name: 'Rejected Applications', description: 'Applications declined for the selected academic period.', icon: 'circle-x', tone: 'red', dataset: 'enrollments', kind: 'table', filters: ['dateRange', 'year', 'grade', 'class'], columns: [['enrollmentId', 'Enrollment ID'], ['studentName', 'Student'], ['grade', 'Grade'], ['className', 'Class'], ['date', 'Decision date'], ['status', 'Status']], fixedStatus: 'Rejected' },
  { id: 'enrollment-trends', category: 'Enrollment Reports', name: 'Enrollment Trends', description: 'Monthly application volume for the configured academic year.', icon: 'chart-line', tone: 'blue', dataset: 'enrollments', kind: 'trend', groupField: 'month', filters: ['year'], columns: [] },
  { id: 'student-allocation-report', category: 'Enrollment Reports', name: 'Student Allocation Report', description: 'Approved learners allocated to grades and classes.', icon: 'hierarchy', tone: 'purple', dataset: 'enrollments', kind: 'table', filters: ['year', 'grade', 'class', 'enrollmentStatus'], columns: [['enrollmentId', 'Enrollment ID'], ['studentName', 'Student'], ['grade', 'Grade'], ['className', 'Class'], ['teacherName', 'Class teacher'], ['status', 'Status']] },
  { id: 'school-overview', category: 'Administrative Reports', name: 'School Overview', description: 'Headline school metrics across students, staff, classes and enrollment.', icon: 'layout-dashboard', tone: 'blue', dataset: 'activity', kind: 'table', filters: ['dateRange', 'year'], columns: [['activityId', 'Activity ID'], ['type', 'Type'], ['module', 'Module'], ['description', 'Description'], ['status', 'Status'], ['date', 'Date']] },
  { id: 'school-activity-summary', category: 'Administrative Reports', name: 'School Activity Summary', description: 'Recent activity across announcements, enrollments, notifications and SMS logs.', icon: 'activity', tone: 'amber', dataset: 'activity', kind: 'chart', groupField: 'module', filters: ['dateRange', 'year'], columns: [] },
  { id: 'announcement-summary', category: 'Administrative Reports', name: 'Announcement Summary', description: 'Published and scheduled announcements with audience information.', icon: 'speakerphone', tone: 'purple', dataset: 'announcements', kind: 'table', filters: ['dateRange', 'year'], columns: [['announcementId', 'Announcement ID'], ['title', 'Title'], ['audience', 'Audience'], ['status', 'Status'], ['date', 'Date']] },
  { id: 'sms-usage-summary', category: 'Administrative Reports', name: 'SMS Usage Summary', description: 'Local SMS log summary by message type and delivery status.', icon: 'message-circle', tone: 'teal', dataset: 'sms', kind: 'table', filters: ['dateRange', 'year'], columns: [['smsId', 'SMS ID'], ['recipient', 'Recipient group'], ['messageType', 'Message type'], ['recipientCount', 'Recipients'], ['status', 'Status'], ['date', 'Date']] },
  { id: 'audit-activity-summary', category: 'Administrative Reports', name: 'Audit Activity Summary', description: 'Administrative actions recorded in local mock audit logs.', icon: 'history', tone: 'green', dataset: 'audit', kind: 'table', filters: ['dateRange', 'year'], columns: [['auditId', 'Audit ID'], ['user', 'User'], ['module', 'Module'], ['action', 'Action'], ['status', 'Status'], ['date', 'Date']] },
]

const HISTORY_SEED: HistoryEntry[] = [
  ['RPT-2026-006', 'student-register', 'Student Register', '2026-11-18T08:35', 'CSV', 486],
  ['RPT-2026-005', 'enrollment-summary', 'Enrollment Summary', '2026-11-17T15:20', 'Excel-style CSV', 486],
  ['RPT-2026-004', 'class-capacity-report', 'Class Capacity Report', '2026-11-16T10:05', 'PDF simulation', 24],
  ['RPT-2026-003', 'teacher-register', 'Teacher Register', '2026-11-12T12:40', 'CSV', 38],
  ['RPT-2026-002', 'announcement-summary', 'Announcement Summary', '2026-11-05T09:15', 'CSV', 12],
  ['RPT-2026-001', 'audit-activity-summary', 'Audit Activity Summary', '2026-10-28T07:50', 'PDF simulation', 18],
].map((x) => {
  const rep = REPORTS.find((r) => r.id === x[1])
  return {
    id: String(x[0]), reportId: String(x[1]), name: String(x[2]), category: rep?.category || 'Administrative Reports',
    generatedBy: 'A. Mokoena', generatedAt: String(x[3]), format: String(x[4]), records: Number(x[5]), status: 'Ready',
    filters: { dateRange: 'academic', year: '2026', grade: 'all', class: 'all', teacher: 'all', studentStatus: 'all', enrollmentStatus: 'all' },
  }
})

function loadHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY)
    if (raw) {
      const p = JSON.parse(raw) as { history?: HistoryEntry[] }
      if (Array.isArray(p.history) && p.history.length) return p.history
    }
  } catch { /* ignore */ }
  return JSON.parse(JSON.stringify(HISTORY_SEED)) as HistoryEntry[]
}
function withinRange(v: string, range: string, year: string) {
  if (!range || range === 'all') return true
  const s = v.slice(0, 10)
  if (!s) return true
  if (range === 'today') return s === PROTOTYPE_TODAY
  const a = new Date(`${s}T00:00:00`)
  const b = new Date(`${PROTOTYPE_TODAY}T00:00:00`)
  const days = Math.floor((b.getTime() - a.getTime()) / 86400000)
  if (range === 'week') return days >= 0 && days <= 7
  if (range === 'month') return days >= 0 && days <= 30
  if (range === 'term') return days >= 0 && days <= 90
  if (range === 'academic') return s.slice(0, 4) === year
  return true
}
function formatDateTime(v: string) {
  if (!v) return '—'
  const d = new Date(v)
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', '')
}
function cellText(v: unknown) { return Array.isArray(v) ? v.join(', ') : v == null || v === '' ? '—' : String(v) }
function statusClass(v: unknown) { return String(v ?? '').toLowerCase().replace(/[^a-z]/g, '') }

function ReportsInner() {
  const { globalQuery, showToast } = useAdminShell()
  const context = useMemo(loadContext, [])
  const yearOptions = useMemo(() => Array.from(new Set([context.year, ...context.years, '2026', '2025', '2024'].filter(Boolean))), [context])
  const [year, setYear] = useState(context.year)
  const datasets = useMemo(() => buildDatasets(year), [year])

  const [history, setHistory] = useState<HistoryEntry[]>(loadHistory)
  const [view, setView] = useState<ViewTab>('catalogue')
  const [category, setCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [dateRange, setDateRange] = useState('academic')
  const [catSort, setCatSort] = useState<'name' | 'category' | 'records'>('name')

  const [previewId, setPreviewId] = useState<string | null>(null)
  const [previewFilters, setPreviewFilters] = useState<ReportFilters | null>(null)
  const [previewFormat, setPreviewFormat] = useState('CSV')
  const [generatedAt, setGeneratedAt] = useState('')
  const [previewSort, setPreviewSort] = useState<{ key: string; dir: 'asc' | 'desc' }>({ key: '', dir: 'asc' })

  const [histSearch, setHistSearch] = useState('')
  const [histCat, setHistCat] = useState('all')
  const [histFmt, setHistFmt] = useState('all')
  const [histDate, setHistDate] = useState('all')
  const [histSort, setHistSort] = useState<'newest' | 'oldest' | 'name' | 'format'>('newest')
  const [histPage, setHistPage] = useState(1)

  const [genOpen, setGenOpen] = useState(false)
  const [genCat, setGenCat] = useState('all')
  const [genReportId, setGenReportId] = useState(REPORTS[0].id)
  const [genFilters, setGenFilters] = useState<ReportFilters>({ dateRange: 'academic', year: context.year, grade: 'all', class: 'all', teacher: 'all', studentStatus: 'all', enrollmentStatus: 'all' })
  const [genFormat, setGenFormat] = useState('CSV')

  const [printEntry, setPrintEntry] = useState<{ report: ReportDef; filters: ReportFilters; format: string; generatedAt: string } | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)

  useEffect(() => { localStorage.setItem(HISTORY_KEY, JSON.stringify({ history })) }, [history])
  useEffect(() => {
    if (globalQuery) { setSearch(globalQuery); setView('catalogue') }
  }, [globalQuery])

  function getRows(report: ReportDef, filters: ReportFilters) {
    const raw = (datasets as Record<string, Array<Record<string, unknown>>>)[report.dataset] || []
    return raw.filter((r) => {
      if (report.fixedStatus && r.status !== report.fixedStatus) return false
      if (filters.dateRange && filters.dateRange !== 'all') {
        const d = String(r.date || r.admissionDate || r.generatedAt || '')
        if (d && !withinRange(d, filters.dateRange, year)) return false
      }
      if (filters.year && filters.year !== 'all' && r.year && String(r.year) !== filters.year) return false
      if (filters.grade && filters.grade !== 'all' && String(r.grade) !== filters.grade) return false
      if (filters.class && filters.class !== 'all') {
        const v = String(r.className || r.name || '')
        const inList = Array.isArray(r.classes) && r.classes.includes(filters.class)
        if (v !== filters.class && !inList) return false
      }
      if (filters.teacher && filters.teacher !== 'all') {
        const v = String(r.teacherName || (report.dataset === 'teachers' ? r.name : ''))
        if (v !== filters.teacher && !(Array.isArray(r.classes) && r.classes.length)) return false
      }
      if (filters.studentStatus !== 'all' && report.dataset === 'students' && r.status !== filters.studentStatus) return false
      if (filters.enrollmentStatus !== 'all' && report.dataset === 'enrollments' && r.status !== filters.enrollmentStatus) return false
      return true
    })
  }

  function defaultFilters(report: ReportDef): ReportFilters {
    return { dateRange: report.filters.includes('dateRange') ? dateRange : 'all', year, grade: 'all', class: 'all', teacher: 'all', studentStatus: 'all', enrollmentStatus: 'all' }
  }

  function groupedChart(report: ReportDef, rows: Array<Record<string, unknown>>) {
    const map: Record<string, number> = {}
    const gf = report.groupField || 'status'
    rows.forEach((r) => { const k = String(r[gf] || 'Unspecified'); map[k] = (map[k] || 0) + 1 })
    const tones = ['', 'green', 'amber', 'blue', 'purple', 'teal']
    return Object.keys(map).map((k, i) => ({
      label: k, count: map[k], percent: rows.length ? Math.round((map[k] / rows.length) * 100) : 0, tone: tones[i % tones.length],
    })).sort((a, b) => (gf === 'month' ? a.label.localeCompare(b.label) : b.count - a.count))
  }

  const summary = useMemo(() => ({
    students: datasets.students.length,
    teachers: datasets.teachers.length,
    classes: datasets.classes.length,
    enrollments: datasets.enrollments.length,
    pending: datasets.enrollments.filter((e) => e.status === 'Pending').length,
    active: datasets.students.filter((s) => s.status === 'Active').length,
    allocated: datasets.teachers.filter((t) => Array.isArray(t.classes) && t.classes.length > 0).length,
  }), [datasets])

  const filteredCatalogue = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = REPORTS.filter((r) => {
      if (category !== 'all' && r.category !== category) return false
      if (q && !`${r.name} ${r.description} ${r.category}`.toLowerCase().includes(q)) return false
      return true
    })
    list.sort((a, b) => {
      if (catSort === 'category') return a.category.localeCompare(b.category) || a.name.localeCompare(b.name)
      if (catSort === 'records') return getRows(b, defaultFilters(b)).length - getRows(a, defaultFilters(a)).length
      return a.name.localeCompare(b.name)
    })
    return list
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, search, catSort, dateRange, year, datasets])

  const filteredHistory = useMemo(() => {
    const q = histSearch.trim().toLowerCase()
    const list = history.filter((h) => {
      if (q && !`${h.name} ${h.reportId} ${h.generatedBy} ${h.category} ${h.format}`.toLowerCase().includes(q)) return false
      if (histCat !== 'all' && h.category !== histCat) return false
      if (histFmt !== 'all' && h.format !== histFmt) return false
      if (histDate !== 'all' && !withinRange(h.generatedAt, histDate, year)) return false
      return true
    })
    list.sort((a, b) => {
      if (histSort === 'oldest') return a.generatedAt.localeCompare(b.generatedAt)
      if (histSort === 'name') return a.name.localeCompare(b.name)
      if (histSort === 'format') return a.format.localeCompare(b.format) || b.generatedAt.localeCompare(a.generatedAt)
      return b.generatedAt.localeCompare(a.generatedAt)
    })
    return list
  }, [history, histSearch, histCat, histFmt, histDate, histSort, year])

  const histPageSize = 7
  const histTotalPages = Math.max(1, Math.ceil(filteredHistory.length / histPageSize))
  const safeHistPage = Math.min(histPage, histTotalPages)
  const histSlice = filteredHistory.slice((safeHistPage - 1) * histPageSize, safeHistPage * histPageSize)

  const previewReport = previewId ? REPORTS.find((r) => r.id === previewId) ?? null : null
  const previewRows = useMemo(() => {
    if (!previewReport) return []
    const rows = getRows(previewReport, previewFilters || defaultFilters(previewReport))
    if (!previewSort.key) return rows
    return rows.slice().sort((a, b) => {
      const av = a[previewSort.key]; const bv = b[previewSort.key]
      const cmp = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av ?? '').localeCompare(String(bv ?? ''))
      return previewSort.dir === 'desc' ? -cmp : cmp
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewReport, previewFilters, previewSort, datasets])

  const genReport = REPORTS.find((r) => r.id === genReportId) || REPORTS[0]
  const genCategoryReports = REPORTS.filter((r) => genCat === 'all' || r.category === genCat)

  function openGenerate(id: string | null) {
    const r = id ? REPORTS.find((x) => x.id === id) : null
    setGenCat(r ? r.category : 'all')
    setGenReportId(r ? r.id : REPORTS[0].id)
    setGenFilters(r ? defaultFilters(r) : { dateRange, year, grade: 'all', class: 'all', teacher: 'all', studentStatus: 'all', enrollmentStatus: 'all' })
    setGenOpen(true)
  }

  function openPreview(id: string) {
    const r = REPORTS.find((x) => x.id === id)
    if (!r) return
    setPreviewId(r.id)
    setPreviewFilters(defaultFilters(r))
    setPreviewFormat('CSV')
    setGeneratedAt(new Date().toISOString())
    setPreviewSort({ key: '', dir: 'asc' })
    setView('preview')
    showToast(`Opened ${r.name} preview`)
  }

  function handleGenerateSubmit(e: FormEvent) {
    e.preventDefault()
    const rows = getRows(genReport, genFilters)
    const maxN = history.reduce((m, h) => Math.max(m, parseInt(h.id.split('-').pop() || '0', 10) || 0), 0)
    const entry: HistoryEntry = {
      id: `RPT-${year}-${String(maxN + 1).padStart(3, '0')}`,
      reportId: genReport.id, name: genReport.name, category: genReport.category,
      generatedBy: 'A. Mokoena', generatedAt: new Date().toISOString(), format: genFormat, records: rows.length, status: 'Ready', filters: { ...genFilters },
    }
    setHistory((prev) => [entry, ...prev])
    setPreviewId(genReport.id)
    setPreviewFilters({ ...genFilters })
    setPreviewFormat(genFormat)
    setGeneratedAt(entry.generatedAt)
    setPreviewSort({ key: '', dir: 'asc' })
    setGenOpen(false)
    setView('preview')
    showToast(`Generated ${genReport.name}`)
    if (genFormat === 'PDF simulation') {
      setPrintEntry({ report: genReport, filters: { ...genFilters }, format: genFormat, generatedAt: entry.generatedAt })
    }
  }

  return (
    <div className="adm-reports" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <section className="page-header">
        <div>
          <div className="breadcrumb"><Link to="/admin">Dashboard</Link><i className="ti ti-chevron-right" /><span>School Management</span><i className="ti ti-chevron-right" /><span>Reports &amp; Exports</span></div>
          <h1 className="page-title">Reports &amp; Exports</h1>
          <p className="page-subtitle">Generate, preview and export school reports from consistent local mock records.</p>
        </div>
        <div className="header-actions">
          <select className="range-select" value={year} onChange={(e) => { setYear(e.target.value); showToast(`Academic year set to ${e.target.value}`) }}>{yearOptions.map((y) => <option key={y}>{y}</option>)}</select>
          <select className="range-select" value={dateRange} onChange={(e) => { setDateRange(e.target.value); showToast(`Date range: ${DATE_LABELS[e.target.value]}`) }}>
            {Object.entries(DATE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <button type="button" className="btn-outline" onClick={() => showToast('Report data refreshed from local settings')}><i className="ti ti-refresh" />Refresh</button>
          <button type="button" className="btn-navy" onClick={() => openGenerate(null)}><i className="ti ti-file-plus" />Generate Report</button>
        </div>
      </section>

      <section className="stat-grid">
        <div className="stat-card"><div className="stat-card-top"><div className="stat-icon-wrap blue"><i className="ti ti-users" /></div><span className="mini-badge">{year}</span></div><div><div className="stat-lbl">Total Students</div><div className="stat-value">{summary.students}</div><div className="stat-desc">Learners on roll</div></div><div className="stat-sub blue"><i className="ti ti-trending-up" /><span>+4.2% vs last term</span></div></div>
        <div className="stat-card"><div className="stat-card-top"><div className="stat-icon-wrap purple"><i className="ti ti-users-group" /></div><span className="mini-badge">Staff</span></div><div><div className="stat-lbl">Total Teachers</div><div className="stat-value">{summary.teachers}</div><div className="stat-desc">Active teaching staff</div></div><div className="stat-sub"><i className="ti ti-user-check" /><span>{summary.allocated} allocated to classes</span></div></div>
        <div className="stat-card"><div className="stat-card-top"><div className="stat-icon-wrap teal"><i className="ti ti-building-store" /></div><span className="mini-badge">Active</span></div><div><div className="stat-lbl">Total Classes</div><div className="stat-value">{summary.classes}</div><div className="stat-desc">Current academic year</div></div><div className="stat-sub"><i className="ti ti-layout-grid" /><span>5 grades represented</span></div></div>
        <div className="stat-card"><div className="stat-card-top"><div className="stat-icon-wrap green"><i className="ti ti-file-check" /></div><span className="mini-badge green">Enrollment</span></div><div><div className="stat-lbl">Total Enrollments</div><div className="stat-value">{summary.enrollments}</div><div className="stat-desc">Application records</div></div><div className="stat-sub green"><i className="ti ti-arrow-up-right" /><span>94% approval rate</span></div></div>
        <div className="stat-card"><div className="stat-card-top"><div className="stat-icon-wrap amber"><i className="ti ti-clock-hour-4" /></div><span className="mini-badge amber">Action</span></div><div><div className="stat-lbl">Pending Enrollments</div><div className="stat-value">{summary.pending}</div><div className="stat-desc">Awaiting decision</div></div><div className="stat-sub amber"><i className="ti ti-alert-circle" /><span>Review required</span></div></div>
        <div className="stat-card priority"><div className="stat-card-top"><div className="stat-icon-wrap green"><i className="ti ti-user-check" /></div><span className="mini-badge green">Live</span></div><div><div className="stat-lbl">Active Students</div><div className="stat-value">{summary.active}</div><div className="stat-desc">Currently enrolled</div></div><div className="stat-sub green"><i className="ti ti-circle-check" /><span>{history.length} reports generated</span></div></div>
      </section>

      <div className="tabs">
        <button type="button" className={`tab-btn${view === 'catalogue' ? ' active' : ''}`} onClick={() => setView('catalogue')}><i className="ti ti-layout-grid" />Report Catalogue <span className="tab-count">{REPORTS.length}</span></button>
        <button type="button" className={`tab-btn${view === 'preview' ? ' active' : ''}`} onClick={() => setView('preview')}><i className="ti ti-file-search" />Report Preview <span className="tab-count">{previewReport ? 1 : 0}</span></button>
        <button type="button" className={`tab-btn${view === 'history' ? ' active' : ''}`} onClick={() => setView('history')}><i className="ti ti-history" />Export History <span className="tab-count">{history.length}</span></button>
      </div>

      {view === 'catalogue' && (
        <div className="view-panel active">
          <section>
            <div className="section-head"><div><h2 className="section-title">Report Catalogue</h2><p className="section-subtitle">Preview or generate reports across students, academics, staff, enrollment and administration.</p></div><span className="mini-badge">{filteredCatalogue.length} report{filteredCatalogue.length === 1 ? '' : 's'}</span></div>
            <div className="table-card">
              <div className="filter-bar">
                <div className="cat-pills">
                  <button type="button" className={`cat-pill${category === 'all' ? ' active' : ''}`} onClick={() => setCategory('all')}>All Reports <span className="count-badge">{REPORTS.length}</span></button>
                  {CATEGORIES.map((c) => (
                    <button key={c} type="button" className={`cat-pill${category === c ? ' active' : ''}`} onClick={() => setCategory(c)}>
                      {c.replace(' Reports', '')} <span className="count-badge">{REPORTS.filter((r) => r.category === c).length}</span>
                    </button>
                  ))}
                </div>
                <div className="filter-controls">
                  <div className="table-input-search"><i className="ti ti-search" /><input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search reports..." /></div>
                  <select className="filter-select" value={year} onChange={(e) => setYear(e.target.value)}>{yearOptions.map((y) => <option key={y}>{y}</option>)}</select>
                  <select className="filter-select" value={dateRange} onChange={(e) => setDateRange(e.target.value)}>{Object.entries(DATE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
                  <select className="filter-select" value={catSort} onChange={(e) => setCatSort(e.target.value as typeof catSort)}><option value="name">Sort: Name A–Z</option><option value="category">Sort: Category</option><option value="records">Sort: Record count</option></select>
                  <button type="button" className="btn-clear" onClick={() => { setCategory('all'); setSearch(''); setDateRange('academic'); setCatSort('name'); showToast('Report filters cleared') }}><i className="ti ti-filter-off" />Clear filters</button>
                </div>
              </div>
              <div style={{ padding: 18 }}>
                {filteredCatalogue.length === 0 ? (
                  <div className="empty-state"><div className="empty-state-icon"><i className="ti ti-file-search" /></div><h3>No reports found</h3><p>Try another search term, category, academic year or date range.</p></div>
                ) : (
                  <div className="report-grid">
                    {filteredCatalogue.map((r) => (
                      <article className="report-card" key={r.id}>
                        <div className="report-card-head">
                          <div className={`report-icon ${r.tone}`}><i className={`ti ti-${r.icon}`} /></div>
                          <div><div className="report-title">{r.name}</div><div className="report-category">{r.category}</div></div>
                        </div>
                        <div className="report-desc">{r.description}</div>
                        <div className="report-meta">
                          <span><i className={`ti ti-${r.kind === 'table' ? 'table' : 'chart-bar'}`} />{r.kind === 'table' ? 'Table report' : 'Visual report'}</span>
                          <span><i className="ti ti-database" />{getRows(r, defaultFilters(r)).length} records</span>
                          <span><i className="ti ti-adjustments" />{r.filters.length} filters</span>
                        </div>
                        <div className="report-actions">
                          <button type="button" className="mini-btn" onClick={() => openPreview(r.id)}><i className="ti ti-eye" />Preview</button>
                          <button type="button" className="mini-btn" onClick={() => openGenerate(r.id)}><i className="ti ti-file-plus" />Generate</button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      )}

      {view === 'preview' && (
        <div className="view-panel active">
          {!previewReport ? (
            <div className="table-card">
              <div className="empty-state">
                <div className="empty-state-icon"><i className="ti ti-file-search" /></div>
                <h3>No report selected</h3>
                <p>Choose a report from the catalogue or generate a new one to see a local preview.</p>
                <button type="button" className="btn-navy" onClick={() => openGenerate(null)}><i className="ti ti-file-plus" />Generate Report</button>
              </div>
            </div>
          ) : (() => {
            const filters = previewFilters || defaultFilters(previewReport)
            const range = DATE_LABELS[filters.dateRange] || 'All dates'
            const groups = previewReport.kind === 'chart' || previewReport.kind === 'trend' ? groupedChart(previewReport, previewRows) : []
            const maxTrend = Math.max(1, ...groups.map((g) => g.count))
            return (
              <div className="preview-shell">
                <div className="preview-hero">
                  <div><h2>{previewReport.name}</h2><p>{previewReport.description}</p></div>
                  <div className="preview-hero-actions">
                    <button type="button" onClick={() => setView('catalogue')}><i className="ti ti-arrow-left" />Return to Reports</button>
                    <button type="button" onClick={() => showToast(`CSV export prepared for ${previewReport.name} (${filters.year})`)}><i className="ti ti-download" />Export CSV</button>
                    <button type="button" onClick={() => setPrintEntry({ report: previewReport, filters, format: previewFormat, generatedAt })}><i className="ti ti-printer" />Print Report</button>
                    <button type="button" onClick={() => openGenerate(previewReport.id)}><i className="ti ti-refresh" />Regenerate</button>
                  </div>
                </div>
                <div className="preview-meta-grid">
                  <div className="preview-meta"><div className="preview-meta-label">School</div><div className="preview-meta-value">{context.schoolName}</div></div>
                  <div className="preview-meta"><div className="preview-meta-label">Academic year</div><div className="preview-meta-value">{filters.year}</div></div>
                  <div className="preview-meta"><div className="preview-meta-label">Date range</div><div className="preview-meta-value">{range}</div></div>
                  <div className="preview-meta"><div className="preview-meta-label">Generated</div><div className="preview-meta-value">{formatDateTime(generatedAt)}</div></div>
                  <div className="preview-meta"><div className="preview-meta-label">Records</div><div className="preview-meta-value">{previewRows.length}</div></div>
                  <div className="preview-meta"><div className="preview-meta-label">Format</div><div className="preview-meta-value">{previewFormat}</div></div>
                </div>
                <div className="preview-body">
                  <div>
                    <div className="stat-lbl" style={{ marginBottom: 8 }}>Applied filters</div>
                    <div className="filter-chips">
                      {previewReport.filters.map((k) => <span className="filter-chip" key={k}>{k.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase())}: {filters[k as keyof ReportFilters]}</span>)}
                    </div>
                  </div>
                  <div className="preview-summary">
                    <div className="preview-tile"><div className="stat-lbl">Records</div><div className="stat-value">{previewRows.length}</div><div className="stat-desc"><i className="ti ti-database" /> Current selection</div></div>
                    <div className="preview-tile"><div className="stat-lbl">{previewReport.kind === 'capacity' ? 'Avg utilisation' : previewReport.kind === 'chart' ? 'Groups' : 'Matches'}</div><div className="stat-value">{previewReport.kind === 'capacity' ? `${previewRows.length ? Math.round(previewRows.reduce((n, r) => n + (Number(r.enrollment) / Number(r.capacity)) * 100, 0) / previewRows.length) : 0}%` : previewReport.kind === 'chart' ? groups.length : previewRows.length}</div><div className="stat-desc"><i className="ti ti-chart-dots" /> Current selection</div></div>
                    <div className="preview-tile"><div className="stat-lbl">Academic year</div><div className="stat-value">{filters.year}</div><div className="stat-desc"><i className="ti ti-calendar" /> Current selection</div></div>
                    <div className="preview-tile"><div className="stat-lbl">Output format</div><div className="stat-value">{previewFormat}</div><div className="stat-desc"><i className="ti ti-download" /> Ready to export</div></div>
                  </div>
                  <div>
                    <div className="section-head"><div><h3 className="section-title">{previewReport.kind === 'table' ? 'Record preview' : 'Visual preview'}</h3><p className="section-subtitle">{previewRows.length} local mock records used for this report.</p></div><span className="mini-badge">{previewReport.category}</span></div>
                    {previewReport.kind === 'chart' && (
                      <div className="chart-grid">{groups.map((g) => <div className="chart-row" key={g.label}><div className="chart-head"><strong>{g.label}</strong><span>{g.count} records · {g.percent}%</span></div><div className="chart-track"><div className={`chart-fill ${g.tone}`} style={{ width: `${Math.max(g.percent, 3)}%` }} /></div></div>)}</div>
                    )}
                    {previewReport.kind === 'trend' && (
                      <div className="chart-grid">{groups.map((g) => <div className="chart-row" key={g.label}><div className="chart-head"><strong>{g.label}</strong><span>{g.count} applications</span></div><div className="chart-track"><div className="chart-fill blue" style={{ width: `${Math.max(3, Math.round((g.count / maxTrend) * 100))}%` }} /></div></div>)}</div>
                    )}
                    {previewReport.kind === 'capacity' && (
                      <div className="capacity-list">
                        {previewRows.map((c) => {
                          const enr = Number(c.enrollment); const cap = Number(c.capacity); const pct = Math.round((enr / cap) * 100)
                          return (
                            <div className="capacity-item" key={String(c.classId)}>
                              <div className="capacity-head"><strong>{String(c.className)} · Grade {String(c.grade)}</strong><span>{pct}% occupied</span></div>
                              <div className="capacity-track"><div className={`capacity-fill${pct >= 95 ? ' high' : pct < 80 ? ' low' : ''}`} style={{ width: `${Math.min(pct, 100)}%` }} /></div>
                              <div className="capacity-foot"><span>{enr} enrolled</span><span>{cap} capacity · {cap - enr} spare seats</span></div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                    {previewReport.kind === 'table' && (
                      <div className="table-card">
                        <div className="responsive-table-wrap">
                          <table>
                            <thead>
                              <tr>
                                {previewReport.columns.map(([key, label]) => (
                                  <th key={key}><button type="button" className="mini-btn" onClick={() => setPreviewSort((s) => ({ key, dir: s.key === key && s.dir === 'asc' ? 'desc' : 'asc' }))}>{label}{previewSort.key === key && <i className={`ti ti-arrow-${previewSort.dir === 'asc' ? 'up' : 'down'}`} />}</button></th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {previewRows.slice(0, 40).map((r, i) => (
                                <tr key={i}>
                                  {previewReport.columns.map(([key]) => {
                                    const v = r[key]
                                    if (key === 'status') return <td key={key}><span className={`status-pill ${statusClass(v)}`}>{cellText(v)}</span></td>
                                    if (key === 'name' || key === 'studentName' || key === 'teacherName') return <td key={key} className="id-cell">{cellText(v)}</td>
                                    return <td key={key} className="muted-cell">{cellText(v)}</td>
                                  })}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        <div className="table-footer"><div className="page-info">Showing {Math.min(40, previewRows.length)} of {previewRows.length} filtered records</div><div className="page-info">Sorted by {previewSort.key || 'default order'}</div></div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })()}
        </div>
      )}

      {view === 'history' && (
        <div className="view-panel active">
          <section>
            <div className="section-head"><div><h2 className="section-title">Export History</h2><p className="section-subtitle">Recently generated reports stored in this browser.</p></div><span className="mini-badge">{filteredHistory.length} generated</span></div>
            <div className="table-card">
              <div className="filter-bar">
                <div className="filter-controls">
                  <div className="table-input-search"><i className="ti ti-search" /><input type="text" value={histSearch} onChange={(e) => { setHistSearch(e.target.value); setHistPage(1) }} placeholder="Search generated reports..." /></div>
                  <select className="filter-select" value={histCat} onChange={(e) => { setHistCat(e.target.value); setHistPage(1) }}><option value="all">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
                  <select className="filter-select" value={histFmt} onChange={(e) => { setHistFmt(e.target.value); setHistPage(1) }}><option value="all">All formats</option><option>CSV</option><option>Excel-style CSV</option><option>PDF simulation</option></select>
                  <select className="filter-select" value={histDate} onChange={(e) => { setHistDate(e.target.value); setHistPage(1) }}><option value="all">Any date</option><option value="today">Today</option><option value="week">Last 7 days</option><option value="month">Last 30 days</option><option value="academic">Academic year</option></select>
                  <select className="filter-select" value={histSort} onChange={(e) => setHistSort(e.target.value as typeof histSort)}><option value="newest">Sort: Newest</option><option value="oldest">Sort: Oldest</option><option value="name">Sort: Name A–Z</option><option value="format">Sort: Format</option></select>
                  <button type="button" className="btn-clear" onClick={() => { setHistSearch(''); setHistCat('all'); setHistFmt('all'); setHistDate('all'); setHistSort('newest'); setHistPage(1) }}><i className="ti ti-filter-off" />Clear filters</button>
                </div>
              </div>
              <div className="responsive-table-wrap">
                <table>
                  <thead><tr><th>Report name</th><th>Category</th><th>Generated by</th><th>Date generated</th><th>Format</th><th>Records</th><th>Status</th><th style={{ textAlign: 'right' }}>Action</th></tr></thead>
                  <tbody>
                    {histSlice.length === 0 ? (
                      <tr><td colSpan={8}><div className="empty-state"><div className="empty-state-icon"><i className="ti ti-file-search" /></div><h3>No generated reports found</h3></div></td></tr>
                    ) : histSlice.map((h) => {
                      const rep = REPORTS.find((r) => r.id === h.reportId)
                      return (
                        <tr key={h.id}>
                          <td className="id-cell">{h.name}</td>
                          <td className="muted-cell">{h.category}</td>
                          <td className="muted-cell">{h.generatedBy}</td>
                          <td className="muted-cell">{formatDateTime(h.generatedAt)}</td>
                          <td className="muted-cell">{h.format}</td>
                          <td className="muted-cell">{h.records}</td>
                          <td><span className={`status-pill ${statusClass(h.status)}`}>{h.status}</span></td>
                          <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                            <button type="button" className="mini-btn" onClick={() => { if (rep) { setPreviewId(rep.id); setPreviewFilters(h.filters); setPreviewFormat(h.format); setGeneratedAt(h.generatedAt); setView('preview') } }}><i className="ti ti-eye" />Preview</button>{' '}
                            <button type="button" className="mini-btn" onClick={() => { if (h.format === 'PDF simulation' && rep) setPrintEntry({ report: rep, filters: h.filters, format: h.format, generatedAt: h.generatedAt }); else showToast(`CSV export prepared for ${h.name}`) }}><i className="ti ti-download" />Export</button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
              <div className="table-footer">
                <div className="page-info">Showing {filteredHistory.length ? (safeHistPage - 1) * histPageSize + 1 : 0}–{Math.min(safeHistPage * histPageSize, filteredHistory.length)} of {filteredHistory.length} reports</div>
                <div className="page-btns">
                  <button type="button" className="page-btn" disabled={safeHistPage === 1} onClick={() => setHistPage(safeHistPage - 1)}><i className="ti ti-chevron-left" /></button>
                  {Array.from({ length: histTotalPages }, (_, i) => i + 1).map((p) => <button key={p} type="button" className={`page-btn${p === safeHistPage ? ' active' : ''}`} onClick={() => setHistPage(p)}>{p}</button>)}
                  <button type="button" className="page-btn" disabled={safeHistPage === histTotalPages} onClick={() => setHistPage(safeHistPage + 1)}><i className="ti ti-chevron-right" /></button>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button type="button" className="btn-clear" onClick={() => setConfirmReset(true)}><i className="ti ti-refresh" />Reset demo data</button>
      </div>

      {/* Generate Report Modal */}
      <div className={`overlay${genOpen ? ' open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setGenOpen(false) }}>
        <div className="sheet" role="dialog" aria-modal="true">
          <div className="sheet-hd"><div><div className="sheet-title">Generate Report</div><div className="sheet-subtitle">Build a report preview from local mock records.</div></div><button type="button" className="sheet-close" onClick={() => setGenOpen(false)}><i className="ti ti-x" /></button></div>
          <form onSubmit={handleGenerateSubmit}>
            <div className="form-grid">
              <div className="field"><label>Report category</label><select value={genCat} onChange={(e) => { setGenCat(e.target.value); const next = REPORTS.find((r) => e.target.value === 'all' || r.category === e.target.value); if (next) setGenReportId(next.id) }}><option value="all">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></div>
              <div className="field"><label>Report type</label><select value={genReportId} onChange={(e) => setGenReportId(e.target.value)}>{genCategoryReports.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></div>
              {genReport.filters.includes('year') && <div className="field"><label>Academic year</label><select value={genFilters.year} onChange={(e) => setGenFilters({ ...genFilters, year: e.target.value })}>{yearOptions.map((y) => <option key={y}>{y}</option>)}</select></div>}
              {genReport.filters.includes('dateRange') && <div className="field"><label>Date range</label><select value={genFilters.dateRange} onChange={(e) => setGenFilters({ ...genFilters, dateRange: e.target.value })}>{Object.entries(DATE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>}
              {genReport.filters.includes('grade') && <div className="field"><label>Grade filter</label><select value={genFilters.grade} onChange={(e) => setGenFilters({ ...genFilters, grade: e.target.value })}><option value="all">All grades</option>{['8', '9', '10', '11', '12'].map((g) => <option key={g}>{g}</option>)}</select></div>}
              {genReport.filters.includes('class') && <div className="field"><label>Class filter</label><select value={genFilters.class} onChange={(e) => setGenFilters({ ...genFilters, class: e.target.value })}><option value="all">All classes</option>{datasets.classes.map((c) => <option key={String(c.classId)}>{String(c.className)}</option>)}</select></div>}
              {genReport.filters.includes('teacher') && <div className="field"><label>Teacher filter</label><select value={genFilters.teacher} onChange={(e) => setGenFilters({ ...genFilters, teacher: e.target.value })}><option value="all">All teachers</option>{datasets.teachers.map((t) => <option key={String(t.teacherId)}>{String(t.name)}</option>)}</select></div>}
              {genReport.filters.includes('studentStatus') && <div className="field"><label>Student status</label><select value={genFilters.studentStatus} onChange={(e) => setGenFilters({ ...genFilters, studentStatus: e.target.value })}><option value="all">All statuses</option>{STUDENT_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>}
              {genReport.filters.includes('enrollmentStatus') && <div className="field"><label>Enrollment status</label><select value={genFilters.enrollmentStatus} onChange={(e) => setGenFilters({ ...genFilters, enrollmentStatus: e.target.value })}><option value="all">All statuses</option>{ENROLLMENT_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>}
              <div className="field"><label>Output format</label><select value={genFormat} onChange={(e) => setGenFormat(e.target.value)}><option>CSV</option><option>Excel-style CSV</option><option>PDF simulation</option></select><div className="field-hint">Exports are simulated in this interactive prototype.</div></div>
            </div>
            <div className="sheet-actions">
              <button type="button" className="btn-outline" onClick={() => setGenFilters({ dateRange: 'academic', year, grade: 'all', class: 'all', teacher: 'all', studentStatus: 'all', enrollmentStatus: 'all' })}><i className="ti ti-rotate" />Reset Filters</button>
              <button type="button" className="btn-outline" onClick={() => setGenOpen(false)}>Cancel</button>
              <button type="submit" className="btn-navy"><i className="ti ti-file-plus" />Generate Report</button>
            </div>
          </form>
        </div>
      </div>

      {/* Print Preview Modal */}
      <div className={`overlay${printEntry ? ' open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setPrintEntry(null) }}>
        {printEntry && (
          <div className="sheet print-sheet" role="dialog" aria-modal="true">
            <div className="sheet-hd"><div><div className="sheet-title">Print-friendly report preview</div><div className="sheet-subtitle">Simulated PDF layout generated from local mock records.</div></div><button type="button" className="sheet-close" onClick={() => setPrintEntry(null)}><i className="ti ti-x" /></button></div>
            <div className="print-note">This is a simulated PDF preview. No backend PDF service is connected.</div>
            <div className="print-report-head">
              <h2>{printEntry.report.name}</h2>
              <p>{context.schoolName} · {printEntry.report.category} · Academic year {printEntry.filters.year}</p>
              <p>Generated {formatDateTime(printEntry.generatedAt)} · {DATE_LABELS[printEntry.filters.dateRange] || 'All dates'} · {printEntry.format} · {getRows(printEntry.report, printEntry.filters).length} records</p>
            </div>
            <div className="sheet-actions">
              <button type="button" className="btn-outline" onClick={() => setPrintEntry(null)}>Close</button>
              <button type="button" className="btn-navy" onClick={() => { setPrintEntry(null); showToast('Print-ready report view prepared') }}><i className="ti ti-printer" />Prepare Print View</button>
            </div>
          </div>
        )}
      </div>

      {/* Confirm Reset Modal */}
      <div className={`overlay${confirmReset ? ' open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setConfirmReset(false) }}>
        <div className="sheet narrow" role="dialog" aria-modal="true">
          <div className="sheet-hd"><div className="sheet-title">Reset demo data</div><button type="button" className="sheet-close" onClick={() => setConfirmReset(false)}><i className="ti ti-x" /></button></div>
          <p style={{ fontSize: 13.5, color: 'var(--muted)', lineHeight: 1.6 }}>This clears generated report history and restores the seeded prototype records.</p>
          <div className="sheet-actions">
            <button type="button" className="btn-outline" onClick={() => setConfirmReset(false)}>Cancel</button>
            <button type="button" className="btn-navy" onClick={() => { setHistory(JSON.parse(JSON.stringify(HISTORY_SEED))); setConfirmReset(false); showToast('Demo data reset') }}>Confirm</button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function AdminReports() {
  return (
    <AdminLayout
      topbarTitle="School Management"
      topbarSub="Reporting centre"
      searchPlaceholder="Search reports..."
      searchShortcut="/"
    >
      <ReportsInner />
    </AdminLayout>
  )
}
