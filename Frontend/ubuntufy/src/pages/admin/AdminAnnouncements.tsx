import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import AdminLayout from '../../layouts/AdminLayout'
import { useAdminShell } from './adminShellContext'
import './styles/announcements.css'

type AnnStatus = 'Draft' | 'Scheduled' | 'Published' | 'Archived'
type ViewTab = 'overview' | 'all' | 'published' | 'drafts' | 'scheduled' | 'archived'

interface AnnouncementRecord {
  announcementId: string
  title: string
  content: string
  category: string
  authorId: string
  audienceType: string
  audienceIds: string[]
  status: AnnStatus
  createdAt: string
  publishedAt: string
  scheduledAt: string
  expiresAt: string
  attachment: boolean
}

const STORAGE_KEY = 'ubuntify_announcements_v1'
const CATEGORIES = ['General Notice', 'Academic', 'Examination', 'Events', 'Emergency', 'Administration', 'Sports', 'Holidays']
const AUTHORS: Record<string, string> = { ADM001: 'A. Mokoena', ADM002: 'Mrs. Nomvula Khumalo', ADM003: 'Mr. Johan Pretorius' }
const GRADES = ['Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12']
const CLASSES = GRADES.flatMap((g) => ['A', 'B'].map((s) => ({ id: `class-${g.replace('Grade ', '')}${s}`, label: `${g}${s}`, count: 30 })))
const RECIPIENT_COUNTS: Record<string, number> = {
  everyone: 2876, students: 1248, teachers: 86, parents: 1542,
  'grade-8': 260, 'grade-9': 254, 'grade-10': 248, 'grade-11': 244, 'grade-12': 242,
  'group-sgb': 12, 'group-smt': 8, 'group-grade-heads': 10, 'group-subject-teachers': 64,
  ...Object.fromEntries(CLASSES.map((c) => [c.id, c.count])),
}
const AUDIENCE_LABELS: Record<string, string> = {
  everyone: 'Everyone', students: 'Students', teachers: 'Teachers', parents: 'Parents',
  'grade-8': 'Grade 8', 'grade-9': 'Grade 9', 'grade-10': 'Grade 10', 'grade-11': 'Grade 11', 'grade-12': 'Grade 12',
  'group-sgb': 'SGB', 'group-smt': 'School Management Team', 'group-grade-heads': 'Grade Heads', 'group-subject-teachers': 'Subject Teachers',
  ...Object.fromEntries(CLASSES.map((c) => [c.id, c.label])),
}

const ANNOUNCEMENT_SEED: AnnouncementRecord[] = [
  { announcementId: 'ANN-2026-001', title: '2026 Academic Year Opening', content: 'Welcome back to all students, parents and staff. The 2026 academic year begins with a full school assembly on Monday. Please ensure learners are in correct school uniform and arrive before 07:45.', category: 'General Notice', authorId: 'ADM001', audienceType: 'Everyone', audienceIds: ['everyone'], status: 'Published', createdAt: '2026-01-08', publishedAt: '2026-01-14', scheduledAt: '', expiresAt: '2026-12-15', attachment: false },
  { announcementId: 'ANN-2026-002', title: 'Grade 12 Final Examinations Timetable', content: 'The final examination timetable is now available. Candidates should collect a printed copy from the grade office and confirm all subject arrangements with their subject teachers by Friday.', category: 'Examination', authorId: 'ADM002', audienceType: 'Custom', audienceIds: ['grade-12', 'teachers', 'parents'], status: 'Published', createdAt: '2026-10-24', publishedAt: '2026-10-28', scheduledAt: '', expiresAt: '2026-12-05', attachment: true },
  { announcementId: 'ANN-2026-003', title: 'Spring Sports Day', content: 'Sports Day will take place on the school grounds. Learners should bring their house colours, water bottles and suitable footwear. Parents are welcome to attend.', category: 'Sports', authorId: 'ADM003', audienceType: 'Everyone', audienceIds: ['everyone'], status: 'Published', createdAt: '2026-09-04', publishedAt: '2026-09-12', scheduledAt: '', expiresAt: '2026-09-30', attachment: false },
  { announcementId: 'ANN-2026-004', title: 'Parent-Teacher Meetings', content: 'Term four parent-teacher meetings have been scheduled. Appointments may be arranged through the class teacher. Each slot allows fifteen minutes for a progress discussion.', category: 'Events', authorId: 'ADM002', audienceType: 'Custom', audienceIds: ['parents', 'teachers'], status: 'Scheduled', createdAt: '2026-11-10', publishedAt: '', scheduledAt: '2026-11-20T09:00', expiresAt: '2026-12-10', attachment: true },
  { announcementId: 'ANN-2026-005', title: 'School Closure: Heritage Day', content: 'The school will be closed for Heritage Day. Normal classes resume the following school day. Please arrange transport and supervision accordingly.', category: 'Holidays', authorId: 'ADM001', audienceType: 'Everyone', audienceIds: ['everyone'], status: 'Published', createdAt: '2026-09-15', publishedAt: '2026-09-20', scheduledAt: '', expiresAt: '2026-09-26', attachment: false },
  { announcementId: 'ANN-2026-006', title: 'Uniform Policy Update', content: 'A revised uniform policy will take effect next term. The update clarifies acceptable footwear, jersey colours and winter outerwear. A summary will be sent home after principal approval.', category: 'Administration', authorId: 'ADM001', audienceType: 'Custom', audienceIds: ['students', 'parents'], status: 'Draft', createdAt: '2026-11-12', publishedAt: '', scheduledAt: '', expiresAt: '', attachment: false },
  { announcementId: 'ANN-2026-007', title: 'Library Operating Hours', content: 'The library is open from 07:30 to 16:30 on school days. Learners may borrow up to three books at a time and should return reference material by the Friday of each week.', category: 'Academic', authorId: 'ADM003', audienceType: 'Everyone', audienceIds: ['everyone'], status: 'Published', createdAt: '2026-10-28', publishedAt: '2026-11-02', scheduledAt: '', expiresAt: '', attachment: false },
  { announcementId: 'ANN-2026-008', title: 'Emergency Evacuation Drill', content: 'A controlled evacuation drill will be held during the second period. Learners must follow their educator’s instructions and assemble quietly at the designated muster points.', category: 'Emergency', authorId: 'ADM001', audienceType: 'Everyone', audienceIds: ['everyone'], status: 'Published', createdAt: '2026-11-08', publishedAt: '2026-11-10', scheduledAt: '', expiresAt: '', attachment: false },
  { announcementId: 'ANN-2026-009', title: 'Grade 8 Orientation Programme', content: 'Grade 8 learners completed a two-day orientation programme covering school routines, code of conduct and learning support services.', category: 'Academic', authorId: 'ADM002', audienceType: 'Specific grades', audienceIds: ['grade-8', 'parents'], status: 'Archived', createdAt: '2026-01-12', publishedAt: '2026-01-20', scheduledAt: '', expiresAt: '2026-02-10', attachment: false },
  { announcementId: 'ANN-2026-010', title: 'Transport Subscription Reminder', content: 'Families using school transport should confirm November subscriptions before the end of the week. Unpaid accounts may affect seat allocation for the final term.', category: 'Administration', authorId: 'ADM001', audienceType: 'Parents', audienceIds: ['parents'], status: 'Scheduled', createdAt: '2026-11-14', publishedAt: '', scheduledAt: '2026-11-24T08:00', expiresAt: '2026-11-30', attachment: false },
  { announcementId: 'ANN-2026-011', title: 'Science Fair Entries', content: 'Entries for the annual science fair are now open. Groups of up to three learners may submit a project proposal to the science department.', category: 'Academic', authorId: 'ADM003', audienceType: 'Custom', audienceIds: ['grade-10', 'grade-11', 'teachers'], status: 'Draft', createdAt: '2026-11-15', publishedAt: '', scheduledAt: '', expiresAt: '2026-12-01', attachment: false },
  { announcementId: 'ANN-2026-012', title: 'Community Outreach Week', content: 'Students will participate in community outreach activities focused on environmental clean-up and literacy support. Please sign the permission form via the grade office.', category: 'Events', authorId: 'ADM002', audienceType: 'Everyone', audienceIds: ['everyone'], status: 'Published', createdAt: '2026-09-28', publishedAt: '2026-10-05', scheduledAt: '', expiresAt: '2026-10-20', attachment: true },
  { announcementId: 'ANN-2026-013', title: 'Staff Development Workshop', content: 'All teaching staff are required to attend the professional development workshop on differentiated assessment. Substitute arrangements are coordinated by the SMT.', category: 'Administration', authorId: 'ADM001', audienceType: 'Custom', audienceIds: ['teachers', 'group-smt'], status: 'Published', createdAt: '2026-10-08', publishedAt: '2026-10-15', scheduledAt: '', expiresAt: '2026-10-31', attachment: false },
  { announcementId: 'ANN-2026-014', title: 'Midyear Report Cards Released', content: 'Midyear report cards are now available to learners and parents via the school portal. Please review the report and contact the class teacher with any queries.', category: 'Academic', authorId: 'ADM002', audienceType: 'Custom', audienceIds: ['parents', 'students'], status: 'Archived', createdAt: '2026-06-20', publishedAt: '2026-06-25', scheduledAt: '', expiresAt: '2026-07-10', attachment: false },
  { announcementId: 'ANN-2026-015', title: 'Winter Exam Support Classes', content: 'Additional mathematics and science support classes will run after school for Grade 12 candidates. The schedule is available from the relevant subject teachers.', category: 'Academic', authorId: 'ADM003', audienceType: 'Specific grades', audienceIds: ['grade-12'], status: 'Scheduled', createdAt: '2026-11-11', publishedAt: '', scheduledAt: '2026-11-21T14:00', expiresAt: '2026-12-01', attachment: false },
  { announcementId: 'ANN-2026-016', title: 'Debate Team Selection', content: 'Interested learners should submit a short motivation to the English department. Shortlisted candidates will attend an interview and practice session.', category: 'Events', authorId: 'ADM003', audienceType: 'Students', audienceIds: ['students'], status: 'Draft', createdAt: '2026-11-16', publishedAt: '', scheduledAt: '', expiresAt: '2026-11-30', attachment: false },
  { announcementId: 'ANN-2026-017', title: 'Digital Learning Platform Maintenance', content: 'The learning portal will be unavailable for scheduled maintenance. Saved work should be submitted before the maintenance window begins.', category: 'Administration', authorId: 'ADM001', audienceType: 'Everyone', audienceIds: ['everyone'], status: 'Published', createdAt: '2026-11-13', publishedAt: '2026-11-15', scheduledAt: '', expiresAt: '2026-11-18', attachment: false },
  { announcementId: 'ANN-2026-018', title: 'Year-End Function Venue Change', content: 'The year-end function venue has changed to the school hall. Timings remain unchanged and formal invitations will follow with the final programme.', category: 'Events', authorId: 'ADM002', audienceType: 'Custom', audienceIds: ['parents', 'teachers'], status: 'Archived', createdAt: '2026-10-26', publishedAt: '2026-10-30', scheduledAt: '', expiresAt: '2026-11-15', attachment: false },
]

function loadAnnouncements(): AnnouncementRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as { announcements?: AnnouncementRecord[] }
      if (Array.isArray(parsed.announcements)) return parsed.announcements
    }
  } catch { /* ignore */ }
  return JSON.parse(JSON.stringify(ANNOUNCEMENT_SEED)) as AnnouncementRecord[]
}

function estimateRecipients(ids: string[]) {
  if (!ids.length) return 0
  if (ids.includes('everyone')) return RECIPIENT_COUNTS.everyone
  return Array.from(new Set(ids)).reduce((n, id) => n + (RECIPIENT_COUNTS[id] || 0), 0)
}
function audienceTypeFor(ids: string[]) {
  if (!ids.length) return 'Custom'
  if (ids.includes('everyone')) return 'Everyone'
  if (ids.every((x) => x.startsWith('grade-'))) return 'Specific grades'
  if (ids.every((x) => x.startsWith('class-'))) return 'Specific classes'
  if (ids.every((x) => x.startsWith('group-'))) return 'Selected user groups'
  return 'Custom'
}
function audienceSummary(ids: string[]) {
  if (!ids.length) return 'No audience selected'
  if (ids.includes('everyone')) return 'Everyone'
  const labels = ids.slice(0, 2).map((x) => AUDIENCE_LABELS[x] || x)
  return ids.length > 2 ? `${labels.join(', ')} +${ids.length - 2} more` : labels.join(', ')
}
function deliveryFor(a: AnnouncementRecord) {
  const total = estimateRecipients(a.audienceIds)
  const n = parseInt(a.announcementId.slice(-3), 10) || 1
  const rate = 0.82 + (n % 8) / 100
  const readRate = 0.55 + (n % 5) / 100
  const delivered = Math.round(total * rate)
  return { delivered, read: Math.round(delivered * readRate), rate: Math.round(readRate * 100) }
}
function primaryDate(a: AnnouncementRecord) { return a.publishedAt || a.scheduledAt || a.createdAt || '' }
function formatDate(v: string, withTime = false) {
  if (!v) return '—'
  const d = new Date(v.length === 10 ? `${v}T00:00:00` : v)
  if (Number.isNaN(d.getTime())) return '—'
  const opts: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric', ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}) }
  return d.toLocaleDateString('en-GB', opts).replace(',', '')
}
function authorName(id: string) { return AUTHORS[id] || 'Unknown author' }
function getInitials(name: string) { return name.split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0]).join('').toUpperCase() }
function todayISO() {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 10)
}
function nowLocal() {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 16)
}
function daysAgo(v: string) {
  if (!v) return Infinity
  const a = new Date(`${v.slice(0, 10)}T00:00:00`)
  const b = new Date(`${todayISO()}T00:00:00`)
  return Math.floor((b.getTime() - a.getTime()) / 86400000)
}

const VIEW_STATUS: Record<ViewTab, 'all' | AnnStatus> = {
  overview: 'all', all: 'all', published: 'Published', drafts: 'Draft', scheduled: 'Scheduled', archived: 'Archived',
}
const VIEW_LABELS: Record<string, string> = {
  all: 'All Announcements', published: 'Published Announcements', drafts: 'Draft Announcements', scheduled: 'Scheduled Announcements', archived: 'Archived Announcements',
}
const VIEW_SUBTITLES: Record<string, string> = {
  all: 'Search and manage every school announcement.',
  published: 'Official communications currently visible to recipients.',
  drafts: 'Unpublished announcements awaiting review.',
  scheduled: 'Announcements queued for future publication.',
  archived: 'Completed communications kept for reference.',
}

const AUDIENCE_GROUPS = [
  { title: 'Primary audience', items: [{ id: 'everyone', label: 'Everyone' }, { id: 'students', label: 'Students' }, { id: 'teachers', label: 'Teachers' }, { id: 'parents', label: 'Parents' }] },
  { title: 'Specific grades', items: GRADES.map((g) => ({ id: `grade-${g.replace('Grade ', '')}`, label: g })) },
  { title: 'Specific classes', items: CLASSES.map((c) => ({ id: c.id, label: c.label })) },
  { title: 'Selected user groups', items: [{ id: 'group-sgb', label: 'SGB' }, { id: 'group-smt', label: 'School Management Team' }, { id: 'group-grade-heads', label: 'Grade Heads' }, { id: 'group-subject-teachers', label: 'Subject Teachers' }] },
]

function AnnouncementsInner() {
  const { globalQuery, showToast } = useAdminShell()
  const [announcements, setAnnouncements] = useState<AnnouncementRecord[]>(loadAnnouncements)
  const [view, setView] = useState<ViewTab>('overview')
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState<'all' | AnnStatus>('all')
  const [audienceFilter, setAudienceFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState('all')
  const [yearFilter, setYearFilter] = useState('all')
  const [page, setPage] = useState(1)

  const [drawerId, setDrawerId] = useState<string | null>(null)
  const [editorOpen, setEditorOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [formTitle, setFormTitle] = useState('')
  const [formContent, setFormContent] = useState('')
  const [formCategory, setFormCategory] = useState('')
  const [formExpiry, setFormExpiry] = useState('')
  const [formAttachment, setFormAttachment] = useState(false)
  const [formAudiences, setFormAudiences] = useState<string[]>(['students', 'parents'])
  const [publishMode, setPublishMode] = useState<'draft' | 'publish' | 'schedule'>('draft')
  const [formSchedule, setFormSchedule] = useState('')
  const [formErr, setFormErr] = useState('')

  const [confirmState, setConfirmState] = useState<{ title: string; message: string; action: () => void } | null>(null)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ announcements }))
  }, [announcements])

  useEffect(() => {
    if (globalQuery) {
      setSearch(globalQuery)
      setView('all')
      setStatusFilter('all')
      setPage(1)
    }
  }, [globalQuery])

  const counts = useMemo(() => ({
    total: announcements.length,
    published: announcements.filter((a) => a.status === 'Published').length,
    drafts: announcements.filter((a) => a.status === 'Draft').length,
    scheduled: announcements.filter((a) => a.status === 'Scheduled').length,
    archived: announcements.filter((a) => a.status === 'Archived').length,
    recipients: announcements.reduce((n, a) => n + estimateRecipients(a.audienceIds), 0),
  }), [announcements])

  const nextScheduled = useMemo(() => {
    const list = announcements.filter((a) => a.status === 'Scheduled').sort((a, b) => (a.scheduledAt || '').localeCompare(b.scheduledAt || ''))
    return list[0] ? `Next: ${formatDate(list[0].scheduledAt, true)}` : 'No upcoming releases'
  }, [announcements])

  const deliveryStats = useMemo(() => {
    const pub = announcements.filter((a) => a.status === 'Published' || a.status === 'Archived')
    const totals = pub.map(deliveryFor)
    const delivered = totals.reduce((n, d) => n + d.delivered, 0)
    const avg = totals.length ? Math.round(totals.reduce((n, d) => n + d.rate, 0) / totals.length) : 0
    const scheduledReach = announcements.filter((a) => a.status === 'Scheduled').reduce((n, a) => n + estimateRecipients(a.audienceIds), 0)
    return { delivered, avg, scheduledReach }
  }, [announcements])

  const recent = useMemo(
    () => announcements.slice().sort((a, b) => primaryDate(b).localeCompare(primaryDate(a))).slice(0, 5),
    [announcements],
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return announcements.filter((a) => {
      if (q && !`${a.title} ${a.content} ${authorName(a.authorId)}`.toLowerCase().includes(q)) return false
      if (categoryFilter !== 'all' && a.category !== categoryFilter) return false
      if (statusFilter !== 'all' && a.status !== statusFilter) return false
      if (audienceFilter !== 'all') {
        const ids = a.audienceIds
        if (audienceFilter === 'everyone' && !ids.includes('everyone')) return false
        if (audienceFilter === 'students' && !(ids.includes('everyone') || ids.includes('students') || ids.some((x) => x.startsWith('grade-') || x.startsWith('class-')))) return false
        if (audienceFilter === 'teachers' && !(ids.includes('everyone') || ids.includes('teachers') || ids.some((x) => x.startsWith('group-')))) return false
        if (audienceFilter === 'parents' && !(ids.includes('everyone') || ids.includes('parents'))) return false
        if (audienceFilter === 'grades' && !ids.some((x) => x.startsWith('grade-'))) return false
        if (audienceFilter === 'classes' && !ids.some((x) => x.startsWith('class-'))) return false
        if (audienceFilter === 'groups' && !ids.some((x) => x.startsWith('group-'))) return false
      }
      if (dateFilter !== 'all') {
        const d = daysAgo(primaryDate(a))
        if (dateFilter === 'today' && d !== 0) return false
        if (dateFilter === 'week' && !(d >= 0 && d <= 7)) return false
        if (dateFilter === 'month' && primaryDate(a).slice(0, 7) !== todayISO().slice(0, 7)) return false
        if (dateFilter === 'lastmonth') {
          const prev = new Date(); prev.setMonth(prev.getMonth() - 1)
          if (primaryDate(a).slice(0, 7) !== prev.toISOString().slice(0, 7)) return false
        }
        if (dateFilter === 'future' && !(a.scheduledAt > nowLocal())) return false
      }
      if (yearFilter !== 'all' && primaryDate(a).slice(0, 4) !== yearFilter) return false
      return true
    }).sort((a, b) => primaryDate(b).localeCompare(primaryDate(a)))
  }, [announcements, search, categoryFilter, statusFilter, audienceFilter, dateFilter, yearFilter])

  const pageSize = 8
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const pageRows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)
  const drawerAnn = drawerId ? announcements.find((a) => a.announcementId === drawerId) ?? null : null

  function switchView(next: ViewTab) {
    setView(next)
    setStatusFilter(VIEW_STATUS[next])
    setPage(1)
  }

  function openEditor(id: string | null = null, forceSchedule = false) {
    const a = id ? announcements.find((x) => x.announcementId === id) : null
    setFormErr('')
    setEditId(a ? a.announcementId : null)
    setFormTitle(a ? a.title : '')
    setFormContent(a ? a.content : '')
    setFormCategory(a ? a.category : '')
    setFormExpiry(a ? a.expiresAt : '')
    setFormAttachment(a ? a.attachment : false)
    setFormAudiences(a ? a.audienceIds : ['students', 'parents'])
    const mode = forceSchedule ? 'schedule' : a ? (a.status === 'Scheduled' ? 'schedule' : a.status === 'Published' ? 'publish' : 'draft') : 'draft'
    setPublishMode(mode)
    if (forceSchedule && !(a?.scheduledAt)) {
      const d = new Date(); d.setDate(d.getDate() + 1); d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
      setFormSchedule(d.toISOString().slice(0, 16))
    } else {
      setFormSchedule(a?.scheduledAt || '')
    }
    setEditorOpen(true)
  }

  function toggleAudience(id: string) {
    if (id === 'everyone') {
      setFormAudiences((prev) => (prev.includes('everyone') ? [] : ['everyone']))
    } else {
      setFormAudiences((prev) => {
        const clean = prev.filter((x) => x !== 'everyone')
        return clean.includes(id) ? clean.filter((x) => x !== id) : [...clean, id]
      })
    }
  }

  function nextId() {
    let n = 1
    let id = `ANN-2026-${String(n).padStart(3, '0')}`
    while (announcements.some((a) => a.announcementId === id)) { n++; id = `ANN-2026-${String(n).padStart(3, '0')}` }
    return id
  }

  function saveAnnouncement(e: FormEvent) {
    e.preventDefault()
    if (!formTitle.trim() || !formContent.trim() || !formCategory) {
      setFormErr('Please complete all required fields before saving.')
      return
    }
    if (!formAudiences.length) {
      setFormErr('Select at least one audience group.')
      return
    }
    if (publishMode === 'schedule' && !formSchedule) {
      setFormErr('Select a scheduled date and time.')
      return
    }
    const existing = editId ? announcements.find((x) => x.announcementId === editId) : null
    const status: AnnStatus = publishMode === 'publish' ? 'Published' : publishMode === 'schedule' ? 'Scheduled' : 'Draft'
    const now = nowLocal().slice(0, 10)
    const rec: AnnouncementRecord = {
      announcementId: existing ? existing.announcementId : nextId(),
      title: formTitle.trim(),
      content: formContent.trim(),
      category: formCategory,
      authorId: existing ? existing.authorId : 'ADM001',
      audienceType: audienceTypeFor(formAudiences),
      audienceIds: formAudiences,
      status,
      createdAt: existing ? existing.createdAt : now,
      publishedAt: publishMode === 'publish' ? now : '',
      scheduledAt: publishMode === 'schedule' ? formSchedule : '',
      expiresAt: formExpiry,
      attachment: formAttachment,
    }
    setAnnouncements((prev) => (existing ? prev.map((a) => (a.announcementId === existing.announcementId ? rec : a)) : [...prev, rec]))
    setEditorOpen(false)
    showToast(existing ? 'Announcement updated' : status === 'Scheduled' ? 'Announcement scheduled' : status === 'Published' ? 'Announcement published' : 'Draft saved')
  }

  function publishNow(id: string) {
    const now = nowLocal().slice(0, 10)
    setAnnouncements((prev) => prev.map((a) => (a.announcementId === id ? { ...a, status: 'Published', publishedAt: now, scheduledAt: '' } : a)))
    setDrawerId(null)
    showToast('Announcement published (simulated)')
  }

  function archiveAnn(a: AnnouncementRecord) {
    setConfirmState({
      title: 'Archive announcement?',
      message: `“${a.title}” will move to the archived section and will no longer appear as published.`,
      action: () => {
        setAnnouncements((prev) => prev.map((x) => (x.announcementId === a.announcementId ? { ...x, status: 'Archived' } : x)))
        setDrawerId(null)
        showToast('Announcement archived')
      },
    })
  }

  function cancelSchedule(a: AnnouncementRecord) {
    setConfirmState({
      title: 'Cancel scheduled publication?',
      message: `“${a.title}” will return to drafts and will not be published automatically.`,
      action: () => {
        setAnnouncements((prev) => prev.map((x) => (x.announcementId === a.announcementId ? { ...x, status: 'Draft', scheduledAt: '' } : x)))
        showToast('Scheduled publication cancelled')
      },
    })
  }

  function duplicateAnn(a: AnnouncementRecord) {
    const copy: AnnouncementRecord = {
      ...JSON.parse(JSON.stringify(a)),
      announcementId: nextId(),
      title: `${a.title.replace(/\s*\(Copy(?:\s+\d+)?\)$/, '')} (Copy)`,
      status: 'Draft',
      createdAt: nowLocal().slice(0, 10),
      publishedAt: '',
      scheduledAt: '',
    }
    setAnnouncements((prev) => [...prev, copy])
    setDrawerId(null)
    showToast('Announcement duplicated as a draft')
  }

  function deleteAnn(a: AnnouncementRecord) {
    setConfirmState({
      title: 'Delete draft?',
      message: `“${a.title}” will be permanently removed from this prototype.`,
      action: () => {
        setAnnouncements((prev) => prev.filter((x) => x.announcementId !== a.announcementId))
        setDrawerId(null)
        showToast('Draft deleted')
      },
    })
  }

  function restoreAnn(id: string) {
    setAnnouncements((prev) => prev.map((a) => (a.announcementId === id ? { ...a, status: 'Draft', publishedAt: '' } : a)))
    showToast('Announcement restored as a draft')
  }

  function statusPill(status: AnnStatus) {
    const s = status.toLowerCase()
    const icon = s === 'published' ? 'circle-check' : s === 'scheduled' ? 'calendar-event' : s === 'archived' ? 'archive' : 'file'
    return <span className={`status-pill ${s}`}><i className={`ti ti-${icon}`} />{status}</span>
  }

  return (
    <div className="adm-announcements" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <section className="page-header">
        <div>
          <div className="breadcrumb"><Link to="/admin">Dashboard</Link><i className="ti ti-chevron-right" /><span>Communication</span><i className="ti ti-chevron-right" /><span>Announcements</span></div>
          <h1 className="page-title">Announcements</h1>
          <p className="page-subtitle">Create, schedule, publish and archive official school communications for all stakeholders.</p>
        </div>
        <div className="header-actions">
          <div className="count-chip"><i className="ti ti-megaphone" /><strong>{counts.total}</strong> announcements</div>
          <button type="button" className="btn-navy" onClick={() => openEditor(null)}><i className="ti ti-plus" />Create Announcement</button>
        </div>
      </section>

      <div className="tabs">
        {([
          ['overview', 'Overview', 'ti-chart-dots', counts.total],
          ['all', 'All Announcements', 'ti-files', counts.total],
          ['published', 'Published', 'ti-circle-check', counts.published],
          ['drafts', 'Drafts', 'ti-file', counts.drafts],
          ['scheduled', 'Scheduled', 'ti-calendar-event', counts.scheduled],
          ['archived', 'Archived', 'ti-archive', counts.archived],
        ] as const).map(([key, label, icon, count]) => (
          <button key={key} type="button" className={`tab-btn${view === key ? ' active' : ''}`} onClick={() => switchView(key)}>
            <i className={`ti ${icon}`} />{label} <span className="tab-count">{count}</span>
          </button>
        ))}
      </div>

      <section className="stat-grid">
        <div className="stat-card"><div className="stat-card-top"><div className="stat-icon-wrap blue"><i className="ti ti-megaphone" /></div><span className="mini-badge">2026</span></div><div><div className="stat-lbl">Total Announcements</div><div className="stat-value">{counts.total}</div><div className="stat-desc">All records in the current year</div></div><div className="stat-sub blue"><i className="ti ti-list" /><span>Across all statuses</span></div></div>
        <div className="stat-card"><div className="stat-card-top"><div className="stat-icon-wrap green"><i className="ti ti-circle-check" /></div><span className="mini-badge green">Live</span></div><div><div className="stat-lbl">Published</div><div className="stat-value">{counts.published}</div><div className="stat-desc">Visible to selected audiences</div></div><div className="stat-sub green"><i className="ti ti-send" /><span>Simulated delivery only</span></div></div>
        <div className="stat-card priority"><div className="stat-card-top"><div className="stat-icon-wrap amber"><i className="ti ti-file" /></div><span className="mini-badge amber">Pending</span></div><div><div className="stat-lbl amber">Drafts</div><div className="stat-value">{counts.drafts}</div><div className="stat-desc">Not published yet</div></div><div className="stat-sub amber"><i className="ti ti-pencil" /><span>Ready for review</span></div></div>
        <div className="stat-card"><div className="stat-card-top"><div className="stat-icon-wrap purple"><i className="ti ti-calendar-event" /></div><span className="mini-badge">Queued</span></div><div><div className="stat-lbl">Scheduled</div><div className="stat-value">{counts.scheduled}</div><div className="stat-desc">Set for future publication</div></div><div className="stat-sub"><i className="ti ti-clock" /><span>{nextScheduled}</span></div></div>
        <div className="stat-card"><div className="stat-card-top"><div className="stat-icon-wrap teal"><i className="ti ti-archive" /></div><span className="mini-badge">History</span></div><div><div className="stat-lbl">Archived</div><div className="stat-value">{counts.archived}</div><div className="stat-desc">Completed communications</div></div><div className="stat-sub"><i className="ti ti-history" /><span>Kept for reference</span></div></div>
        <div className="stat-card"><div className="stat-card-top"><div className="stat-icon-wrap blue"><i className="ti ti-users" /></div><span className="mini-badge">Estimate</span></div><div><div className="stat-lbl">Total Recipients</div><div className="stat-value">{counts.recipients.toLocaleString()}</div><div className="stat-desc">Across all recorded audiences</div></div><div className="stat-sub"><i className="ti ti-info-circle" /><span>Based on mock school data</span></div></div>
      </section>

      {view === 'overview' ? (
        <div className="view-panel active">
          <section>
            <div className="section-head"><div><h2 className="section-title">Quick Actions</h2><p className="section-subtitle">Jump straight into the most common announcement tasks.</p></div></div>
            <div className="quick-grid">
              <div className="quick-card" onClick={() => openEditor(null)}><div className="quick-icon"><i className="ti ti-plus" /></div><div className="quick-label">Create Announcement</div><div className="quick-value">{counts.total}</div><div className="quick-desc">Start a new notice or message</div></div>
              <div className="quick-card" onClick={() => switchView('drafts')}><div className="quick-icon amber"><i className="ti ti-file" /></div><div className="quick-label">View Drafts</div><div className="quick-value">{counts.drafts}</div><div className="quick-desc">Continue unfinished announcements</div></div>
              <div className="quick-card" onClick={() => switchView('scheduled')}><div className="quick-icon purple"><i className="ti ti-calendar-event" /></div><div className="quick-label">View Scheduled</div><div className="quick-value">{counts.scheduled}</div><div className="quick-desc">Review upcoming publications</div></div>
              <div className="quick-card" onClick={() => switchView('published')}><div className="quick-icon green"><i className="ti ti-circle-check" /></div><div className="quick-label">View Published</div><div className="quick-value">{counts.published}</div><div className="quick-desc">Check live school communications</div></div>
              <div className="quick-card" onClick={() => switchView('archived')}><div className="quick-icon blue"><i className="ti ti-archive" /></div><div className="quick-label">View Archived</div><div className="quick-value">{counts.archived}</div><div className="quick-desc">Browse completed announcements</div></div>
            </div>
          </section>

          <section className="overview-grid">
            <div className="overview-card">
              <div className="overview-card-head"><div className="overview-card-title">Recent Announcements</div><button type="button" className="btn-clear" onClick={() => switchView('all')}><i className="ti ti-arrow-right" />View all</button></div>
              <div>
                {recent.map((a) => (
                  <div className="recent-item" key={a.announcementId}>
                    <div className="recent-main">
                      <div className="recent-title">{a.title}</div>
                      <div className="recent-meta"><span>{a.category}</span><span>·</span><span>{authorName(a.authorId)}</span><span>·</span><span>{formatDate(primaryDate(a))}</span>{statusPill(a.status)}</div>
                    </div>
                    <button type="button" className="mini-btn" onClick={() => setDrawerId(a.announcementId)}><i className="ti ti-eye" />View</button>
                  </div>
                ))}
              </div>
            </div>
            <div className="overview-card">
              <div className="overview-card-head"><div className="overview-card-title">Simulated Delivery Snapshot</div><span className="mini-badge">Prototype data</span></div>
              <div className="delivery-grid">
                <div className="delivery-tile"><div className="stat-lbl">Total Delivered</div><div className="stat-value">{deliveryStats.delivered.toLocaleString()}</div><div className="stat-sub green"><i className="ti ti-send" /><span>Across published notices</span></div></div>
                <div className="delivery-tile"><div className="stat-lbl">Average Read Rate</div><div className="stat-value">{deliveryStats.avg}%</div><div className="stat-sub blue"><i className="ti ti-eye" /><span>Simulated opens</span></div></div>
                <div className="delivery-tile"><div className="stat-lbl">Scheduled Reach</div><div className="stat-value">{deliveryStats.scheduledReach.toLocaleString()}</div><div className="stat-sub"><i className="ti ti-users" /><span>Estimated recipients</span></div></div>
                <div className="delivery-tile"><div className="stat-lbl">Awaiting Review</div><div className="stat-value">{counts.drafts}</div><div className="stat-sub amber"><i className="ti ti-pencil" /><span>Draft announcements</span></div></div>
              </div>
            </div>
          </section>
        </div>
      ) : (
        <div className="view-panel active">
          <section>
            <div className="section-head">
              <div><h2 className="section-title">{VIEW_LABELS[view] || VIEW_LABELS.all}</h2><p className="section-subtitle">{VIEW_SUBTITLES[view] || VIEW_SUBTITLES.all}</p></div>
              <span className="mini-badge">{filtered.length} announcements</span>
            </div>
            <div className="table-card">
              <div className="filter-bar">
                <div className="filter-controls">
                  <div className="table-input-search"><i className="ti ti-search" /><input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} placeholder="Title, content or author…" /></div>
                  <select className="filter-select" value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setPage(1) }}><option value="all">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
                  <select className="filter-select" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value as 'all' | AnnStatus); setPage(1) }}><option value="all">All statuses</option><option>Published</option><option>Draft</option><option>Scheduled</option><option>Archived</option></select>
                  <select className="filter-select" value={audienceFilter} onChange={(e) => { setAudienceFilter(e.target.value); setPage(1) }}><option value="all">All audiences</option><option value="everyone">Everyone</option><option value="students">Students</option><option value="teachers">Teachers</option><option value="parents">Parents</option><option value="grades">Specific grades</option><option value="classes">Specific classes</option><option value="groups">User groups</option></select>
                  <select className="filter-select" value={dateFilter} onChange={(e) => { setDateFilter(e.target.value); setPage(1) }}><option value="all">Any date</option><option value="today">Today</option><option value="week">Last 7 days</option><option value="month">This month</option><option value="lastmonth">Last month</option><option value="future">Upcoming</option></select>
                  <select className="filter-select" value={yearFilter} onChange={(e) => { setYearFilter(e.target.value); setPage(1) }}><option value="all">All years</option><option>2026</option><option>2025</option></select>
                  <button type="button" className="btn-clear" onClick={() => { setSearch(''); setCategoryFilter('all'); setStatusFilter(VIEW_STATUS[view]); setAudienceFilter('all'); setDateFilter('all'); setYearFilter('all'); setPage(1) }}><i className="ti ti-filter-off" />Clear</button>
                </div>
              </div>
              <div className="responsive-table-wrap">
                <table className="data-table">
                  <thead><tr><th>Announcement</th><th>Category</th><th>Author</th><th>Target audience</th><th>Publication date</th><th>Scheduled date</th><th>Status</th><th style={{ textAlign: 'right' }}>Actions</th></tr></thead>
                  <tbody>
                    {pageRows.length === 0 ? (
                      <tr><td colSpan={8}><div className="empty-state"><div className="empty-state-icon"><i className="ti ti-file-search" /></div><h3>No announcements found</h3><p>Try another search term or clear the active filters.</p></div></td></tr>
                    ) : pageRows.map((a) => (
                      <tr key={a.announcementId}>
                        <td><div className="announcement-title-cell">{a.title}<div className="announcement-id">{a.announcementId}</div></div></td>
                        <td><span className="category-pill">{a.category}</span></td>
                        <td><div className="author-cell"><span className="author-av">{getInitials(authorName(a.authorId))}</span><span>{authorName(a.authorId)}</span></div></td>
                        <td><div className="audience-cell">{audienceSummary(a.audienceIds)}</div></td>
                        <td className="muted-cell">{formatDate(a.publishedAt)}</td>
                        <td className="muted-cell">{formatDate(a.scheduledAt, true)}</td>
                        <td>{statusPill(a.status)}</td>
                        <td>
                          <div className="action-btns">
                            <button type="button" className="act-btn" title="View details" onClick={() => setDrawerId(a.announcementId)}><i className="ti ti-eye" /></button>
                            <button type="button" className="act-btn" title="Edit" onClick={() => openEditor(a.announcementId)}><i className="ti ti-edit" /></button>
                            {(a.status === 'Draft' || a.status === 'Scheduled') && <button type="button" className="act-btn amber" title="Publish now" onClick={() => publishNow(a.announcementId)}><i className="ti ti-circle-check" /></button>}
                            {a.status === 'Draft' && <button type="button" className="act-btn" title="Schedule" onClick={() => openEditor(a.announcementId, true)}><i className="ti ti-calendar-event" /></button>}
                            {a.status === 'Scheduled' && <button type="button" className="act-btn" title="Cancel scheduled publication" onClick={() => cancelSchedule(a)}><i className="ti ti-calendar-x" /></button>}
                            {a.status === 'Archived' && <button type="button" className="act-btn" title="Restore as draft" onClick={() => restoreAnn(a.announcementId)}><i className="ti ti-rotate" /></button>}
                            <button type="button" className="act-btn" title="Duplicate" onClick={() => duplicateAnn(a)}><i className="ti ti-copy" /></button>
                            {a.status === 'Draft' && <button type="button" className="act-btn danger" title="Delete draft" onClick={() => deleteAnn(a)}><i className="ti ti-trash" /></button>}
                            {(a.status === 'Published' || a.status === 'Scheduled') && <button type="button" className="act-btn" title="Archive" onClick={() => archiveAnn(a)}><i className="ti ti-archive" /></button>}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="table-footer">
                <div className="page-info">{filtered.length ? `Showing ${(safePage - 1) * pageSize + 1}–${Math.min(safePage * pageSize, filtered.length)} of ${filtered.length} announcements` : 'Showing 0 of 0 announcements'}</div>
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
        <button type="button" className="btn-clear" onClick={() => setConfirmState({ title: 'Reset demo data?', message: 'Restore the original announcements and remove local prototype changes?', action: () => { setAnnouncements(JSON.parse(JSON.stringify(ANNOUNCEMENT_SEED))); showToast('Demo data restored') } })}>
          <i className="ti ti-refresh" />Reset demo data
        </button>
      </div>

      {/* Detail Drawer */}
      <div className={`drawer-overlay${drawerAnn ? ' open' : ''}`} onClick={() => setDrawerId(null)}>
        {drawerAnn && (() => {
          const d = deliveryFor(drawerAnn)
          const showDelivery = drawerAnn.status === 'Published' || drawerAnn.status === 'Archived'
          return (
            <div className="drawer" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
              <div className="drawer-hero">
                <button type="button" className="drawer-close" onClick={() => setDrawerId(null)}><i className="ti ti-x" /></button>
                <div className="drawer-title">{drawerAnn.title}</div>
                <div className="drawer-meta-row"><span>{drawerAnn.category}</span>{statusPill(drawerAnn.status)}</div>
              </div>
              <div className="drawer-body">
                <div>
                  <div className="drawer-section-title">Announcement Content</div>
                  <div className="announcement-content-box">{drawerAnn.content}</div>
                  {drawerAnn.attachment && <div className="list-row" style={{ marginTop: 10 }}><strong><i className="ti ti-paperclip" /> Attachment indicator</strong><span>Simulated only</span></div>}
                </div>
                <div>
                  <div className="drawer-section-title">Details</div>
                  <div className="drawer-info-grid">
                    <div className="info-block"><div className="info-label">Announcement ID</div><div className="info-val">{drawerAnn.announcementId}</div></div>
                    <div className="info-block"><div className="info-label">Author</div><div className="info-val">{authorName(drawerAnn.authorId)}</div></div>
                    <div className="info-block"><div className="info-label">Category</div><div className="info-val">{drawerAnn.category}</div></div>
                    <div className="info-block"><div className="info-label">Status</div><div className="info-val">{drawerAnn.status}</div></div>
                    <div className="info-block"><div className="info-label">Created</div><div className="info-val">{formatDate(drawerAnn.createdAt)}</div></div>
                    <div className="info-block"><div className="info-label">Publication date</div><div className="info-val">{formatDate(drawerAnn.publishedAt)}</div></div>
                    <div className="info-block"><div className="info-label">Scheduled date</div><div className="info-val">{formatDate(drawerAnn.scheduledAt, true)}</div></div>
                    <div className="info-block"><div className="info-label">Expiry date</div><div className="info-val">{formatDate(drawerAnn.expiresAt)}</div></div>
                    <div className="info-block wide"><div className="info-label">Target audience</div><div className="audience-chips">{drawerAnn.audienceIds.map((x) => <span key={x} className="audience-chip">{AUDIENCE_LABELS[x] || x}</span>)}</div></div>
                    <div className="info-block wide"><div className="info-label">Estimated recipients</div><div className="info-val">{estimateRecipients(drawerAnn.audienceIds).toLocaleString()} · {drawerAnn.audienceType}</div></div>
                  </div>
                </div>
                <div>
                  <div className="drawer-section-title">Simulated Delivery</div>
                  {showDelivery ? (
                    <div className="delivery-grid">
                      <div className="delivery-tile"><div className="stat-lbl">Delivered</div><div className="stat-value">{d.delivered.toLocaleString()}</div></div>
                      <div className="delivery-tile"><div className="stat-lbl">Read</div><div className="stat-value">{d.read.toLocaleString()}</div></div>
                      <div className="delivery-tile"><div className="stat-lbl">Read rate</div><div className="stat-value">{d.rate}%</div></div>
                      <div className="delivery-tile"><div className="stat-lbl">Mode</div><div className="stat-value" style={{ fontSize: 15 }}>Prototype simulation</div></div>
                    </div>
                  ) : (
                    <div className="empty-state" style={{ padding: '24px 10px' }}><div className="empty-state-icon"><i className="ti ti-send" /></div><h3>No delivery data yet</h3><p>Delivery information appears after an announcement is published.</p></div>
                  )}
                </div>
              </div>
              <div className="drawer-actions">
                <button type="button" className="btn-outline" onClick={() => setDrawerId(null)}>Close</button>
                <button type="button" className="btn-outline" onClick={() => duplicateAnn(drawerAnn)}><i className="ti ti-copy" />Duplicate</button>
                {drawerAnn.status !== 'Published' && <button type="button" className="btn-amber" onClick={() => publishNow(drawerAnn.announcementId)}><i className="ti ti-circle-check" />Publish</button>}
                {(drawerAnn.status === 'Published' || drawerAnn.status === 'Scheduled') && <button type="button" className="btn-outline" onClick={() => archiveAnn(drawerAnn)}><i className="ti ti-archive" />Archive</button>}
                <button type="button" className="btn-navy" onClick={() => { setDrawerId(null); openEditor(drawerAnn.announcementId) }}><i className="ti ti-edit" />Edit</button>
              </div>
            </div>
          )
        })()}
      </div>

      {/* Create / Edit Modal */}
      <div className={`overlay${editorOpen ? ' open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setEditorOpen(false) }}>
        <div className="sheet" role="dialog" aria-modal="true">
          <div className="sheet-hd"><div className="sheet-title">{editId ? 'Edit Announcement' : 'Create Announcement'}</div><button type="button" className="sheet-close" onClick={() => setEditorOpen(false)}><i className="ti ti-x" /></button></div>
          {formErr && <div className="error-box">{formErr}</div>}
          <form onSubmit={saveAnnouncement} noValidate>
            <div className="form-section-title">Announcement Content</div>
            <div className="form-grid">
              <div className="field span-2"><label>Announcement title <span className="req">*</span></label><input value={formTitle} onChange={(e) => setFormTitle(e.target.value)} placeholder="e.g. Grade 12 examination timetable" /></div>
              <div className="field span-2"><label>Message body <span className="req">*</span></label><textarea value={formContent} onChange={(e) => setFormContent(e.target.value)} placeholder="Write the full message stakeholders will receive…" /></div>
              <div className="field"><label>Category <span className="req">*</span></label><select value={formCategory} onChange={(e) => setFormCategory(e.target.value)}><option value="">Select category</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></div>
              <div className="field"><label>Expiry date</label><input type="date" value={formExpiry} onChange={(e) => setFormExpiry(e.target.value)} /><span className="hint">Optional — leave blank for no expiry.</span></div>
              <div className="field span-2"><label className="check-field"><input type="checkbox" checked={formAttachment} onChange={(e) => setFormAttachment(e.target.checked)} /> Include simulated attachment indicator</label><span className="hint">This prototype does not upload real files.</span></div>
            </div>

            <div className="form-section-title">Target Audience</div>
            <div className="audience-grid">
              {AUDIENCE_GROUPS.map((g) => (
                <div className="audience-group" key={g.title}>
                  <div className="audience-group-title">{g.title}</div>
                  <div className="audience-options">
                    {g.items.map((item) => {
                      const disabled = item.id !== 'everyone' && formAudiences.includes('everyone')
                      return (
                        <label key={item.id} className={`check-chip${disabled ? ' disabled' : ''}`}>
                          <input type="checkbox" checked={formAudiences.includes(item.id)} disabled={disabled} onChange={() => toggleAudience(item.id)} />
                          {item.label}
                        </label>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
            <div className="recipient-box"><span>Estimated recipients from mock school data</span><strong>{estimateRecipients(formAudiences).toLocaleString()}</strong></div>

            <div className="form-section-title">Publication Settings</div>
            <div className="publish-options">
              {([['draft', 'Save as Draft'], ['publish', 'Publish Now'], ['schedule', 'Schedule Publication']] as const).map(([val, label]) => (
                <label className="publish-option" key={val}>
                  <input type="radio" name="publishMode" value={val} checked={publishMode === val} onChange={() => setPublishMode(val)} /> {label}
                </label>
              ))}
            </div>
            {publishMode === 'schedule' && (
              <div className="scheduled-fields show">
                <div className="field"><label>Scheduled date and time <span className="req">*</span></label><input type="datetime-local" value={formSchedule} onChange={(e) => setFormSchedule(e.target.value)} /></div>
                <div className="field"><label>Reminder</label><input value="Notifications and SMS logs are simulated." readOnly /></div>
              </div>
            )}

            <div className="sheet-actions">
              <button type="button" className="btn-outline" onClick={() => setEditorOpen(false)}>Cancel</button>
              <button type="submit" className="btn-navy"><i className="ti ti-device-floppy" />Save Announcement</button>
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

export default function AdminAnnouncements() {
  return (
    <AdminLayout
      topbarTitle="Communication"
      topbarSub="Announcements and school updates"
      searchPlaceholder="Search announcements…"
      searchShortcut="⌘ K"
    >
      <AnnouncementsInner />
    </AdminLayout>
  )
}
