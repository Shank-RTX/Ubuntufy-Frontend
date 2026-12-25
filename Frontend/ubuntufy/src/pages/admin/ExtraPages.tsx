import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { clsx } from 'clsx'
import toast from 'react-hot-toast'
import { notificationApi } from '../../api/notificationApi'
import Button from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import Input from '../../components/common/Input'
import Loader from '../../components/common/Loader'
import PageHeader from '../../components/common/PageHeader'
import { useAuth } from '../../hooks/useAuth'
import { useStudents } from '../../hooks/useStudents'
import AdminLayout from '../../layouts/AdminLayout'
import type { ActivityItem, Announcement } from '../../types/api.types'
import { APP_VERSION, SCHOOL_CIRCUIT, SCHOOL_NAME } from '../../utils/constants'
import { initials, todayISO } from '../../utils/formatDate'

const STAFF = [
  { id: 'EMP-101', name: 'Mrs. Nomvula Khumalo', title: 'Principal', department: 'School Leadership', email: 'n.khumalo@westridgehigh.edu.za', phone: '+27 11 555 0100', tone: 'bg-secondary-container/15 text-secondary' },
  { id: 'EMP-102', name: 'Mr. Sipho Ndlovu', title: 'Senior Teacher', department: 'Mathematics', email: 's.ndlovu@westridgehigh.edu.za', phone: '+27 11 555 0101', tone: 'bg-primary/15 text-primary' },
  { id: 'EMP-103', name: 'Mrs. Lerato Dlamini', title: 'Grade Head', department: 'Physical Science', email: 'l.dlamini@westridgehigh.edu.za', phone: '+27 11 555 0102', tone: 'bg-tertiary-fixed/15 text-tertiary-fixed' },
  { id: 'EMP-104', name: 'Mr. Thabo Mokoena', title: 'Educator', department: 'English HL', email: 't.mokoena@westridgehigh.edu.za', phone: '+27 11 555 0103', tone: 'bg-teal-soft/15 text-teal-soft' },
  { id: 'EMP-105', name: 'Ms. Zanele Mthembu', title: 'School Administrator', department: 'Administration', email: 'z.mthembu@westridgehigh.edu.za', phone: '+27 11 555 0104', tone: 'bg-purple-soft/15 text-purple-soft' },
  { id: 'EMP-106', name: 'Mr. David Molefe', title: 'Educator', department: 'Life Sciences', email: 'd.molefe@westridgehigh.edu.za', phone: '+27 11 555 0105', tone: 'bg-primary/15 text-primary' },
]

const TONE_STYLES: Record<ActivityItem['tone'], string> = {
  blue: 'bg-primary/15 text-primary',
  gold: 'bg-secondary-container/15 text-secondary',
  green: 'bg-tertiary-fixed/15 text-tertiary-fixed',
  red: 'bg-error-container/20 text-error',
  purple: 'bg-purple-soft/15 text-purple-soft',
  teal: 'bg-teal-soft/15 text-teal-soft',
}

const FAQS = [
  { icon: 'person_add', question: 'How do I admit a new learner?', answer: 'Open Students, select Admit Student, and complete the learner and guardian details. The record is added to the register immediately.' },
  { icon: 'campaign', question: 'How are announcements delivered?', answer: 'Announcements are logged as parent notifications and SMS messages. Delivery status appears under Notifications & SMS Logs.' },
  { icon: 'calendar_check', question: 'When are parents notified of attendance?', answer: 'When a teacher finalises a class register, parents receive an attendance notification and SMS for every marked learner.' },
  { icon: 'assessment', question: 'Can I export student records?', answer: 'Yes. Use Reports & Exports to download the current learner register as a CSV spreadsheet.' },
]

export function TeachersPage() {
  return (
    <AdminLayout>
      <div className="flex flex-col gap-6 sm:gap-8">
        <PageHeader
          eyebrow={SCHOOL_NAME}
          title="Teachers & Users"
          subtitle={`School staff and administrators at ${SCHOOL_NAME} · ${SCHOOL_CIRCUIT}.`}
        />
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {STAFF.map((member) => (
            <article key={member.id} className="ub-card rounded-2xl p-5">
              <div className="flex items-center gap-4">
                <span className={clsx('flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-lg font-black', member.tone)}>
                  {initials(member.name)}
                </span>
                <div className="min-w-0">
                  <p className="ub-label-caps text-outline">{member.id}</p>
                  <h3 className="truncate text-base font-bold text-on-surface">{member.name}</h3>
                  <p className="text-xs text-on-surface-variant">{member.title} · {member.department}</p>
                </div>
              </div>
              <div className="mt-4 flex flex-col gap-2 border-t border-outline-variant pt-4 text-xs text-primary">
                <span className="inline-flex items-center gap-2"><span className="material-symbols-outlined text-[16px]">mail</span>{member.email}</span>
                <span className="inline-flex items-center gap-2"><span className="material-symbols-outlined text-[16px]">call</span>{member.phone}</span>
              </div>
            </article>
          ))}
        </section>
        <p className="text-xs text-outline">{STAFF.length} staff members on record · {SCHOOL_NAME}</p>
      </div>
    </AdminLayout>
  )
}

export function AnnouncementsPage() {
  const { students } = useStudents()
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [subject, setSubject] = useState('')
  const [audience, setAudience] = useState('All Parents')
  const [body, setBody] = useState('')

  useEffect(() => {
    let active = true
    void notificationApi.listAnnouncements().then((items) => {
      if (!active) return
      setAnnouncements(items)
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [])

  async function handleSend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!subject.trim()) {
      toast.error('Enter an announcement subject.')
      return
    }
    setSending(true)
    const created = await notificationApi.addAnnouncement({
      subject: subject.trim(),
      audience: audience.trim() || 'All Parents',
      recipients: students.length,
      body: body.trim() || undefined,
    })
    setAnnouncements((previous) => [created, ...previous])
    setSubject('')
    setBody('')
    setSending(false)
    toast.success('Announcement sent and logged.')
  }

  return (
    <AdminLayout>
      <div className="flex flex-col gap-6 sm:gap-8">
        <PageHeader
          eyebrow="Communication"
          title="Announcements"
          subtitle="Compose and track official notices sent to parents."
        />

        <form onSubmit={(event) => void handleSend(event)} className="ub-card rounded-2xl p-6">
          <p className="ub-label-caps text-primary">Composer</p>
          <h3 className="mt-1 text-lg font-bold text-on-surface">Send a School Announcement</h3>
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input
              label="Subject"
              icon="subject"
              placeholder="e.g. Parent–Teacher Conference"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
            />
            <Input
              label="Audience"
              icon="groups"
              placeholder="e.g. All Parents"
              value={audience}
              onChange={(event) => setAudience(event.target.value)}
            />
          </div>
          <div className="mt-4">
            <label htmlFor="announcement-body" className="mb-1.5 block text-sm font-bold text-on-surface">Message (optional)</label>
            <textarea
              id="announcement-body"
              rows={3}
              value={body}
              onChange={(event) => setBody(event.target.value)}
              placeholder="Add any additional details for parents…"
              className="ub-input resize-y"
            />
          </div>
          <div className="mt-5 flex justify-end">
            <Button type="submit" icon="send" loading={sending}>Send Announcement</Button>
          </div>
        </form>

        <section className="ub-card rounded-2xl p-6">
          <p className="ub-label-caps text-primary">History</p>
          <h3 className="mt-1 text-lg font-bold text-on-surface">Sent Announcements</h3>
          {loading ? (
            <Loader label="Loading announcements…" />
          ) : announcements.length === 0 ? (
            <div className="mt-4">
              <EmptyState icon="campaign" title="No announcements" description="Compose your first school announcement above." />
            </div>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead>
                  <tr className="border-b border-outline-variant text-xs uppercase tracking-wide text-outline">
                    <th className="pb-3 pr-4 font-bold">Subject</th>
                    <th className="pb-3 pr-4 font-bold">Audience</th>
                    <th className="pb-3 pr-4 font-bold">Recipients</th>
                    <th className="pb-3 pr-4 font-bold">Date</th>
                    <th className="pb-3 font-bold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {announcements.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3 pr-4 font-semibold text-on-surface">{item.subject}</td>
                      <td className="py-3 pr-4 text-on-surface-variant">{item.audience}</td>
                      <td className="py-3 pr-4 text-on-surface-variant">{item.recipients}</td>
                      <td className="py-3 pr-4 text-xs text-outline">{item.date}</td>
                      <td className="py-3">
                        <span className="rounded-full bg-tertiary-fixed px-3 py-1 text-xs font-bold text-on-tertiary-fixed">
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </AdminLayout>
  )
}

export function ReportsPage() {
  const { students, loading } = useStudents()
  const grades = Array.from(new Set(students.map((student) => student.grade))).sort()
  const summary = grades.map((grade) => {
    const group = students.filter((student) => student.grade === grade)
    return {
      grade,
      count: group.length,
      attendance: Math.round(group.reduce((sum, student) => sum + student.attendanceRate, 0) / group.length),
      averageMark: Math.round(group.reduce((sum, student) => sum + student.avgMark, 0) / group.length),
    }
  })
  const overallAttendance = students.length
    ? Math.round(students.reduce((sum, student) => sum + student.attendanceRate, 0) / students.length)
    : 0
  const overallMark = students.length
    ? Math.round(students.reduce((sum, student) => sum + student.avgMark, 0) / students.length)
    : 0

  function downloadCsv() {
    const columns = ['Student ID', 'Name', 'Grade', 'Class', 'Attendance Rate', 'Average Mark', 'Parent', 'Phone', 'Email']
    const rows = students.map((student) => [
      student.id,
      student.name,
      student.grade,
      student.className,
      `${student.attendanceRate}%`,
      `${student.avgMark}%`,
      student.parentName,
      student.phone,
      student.email,
    ])
    const csv = [columns, ...rows]
      .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(','))
      .join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `ubuntufy-student-report-${todayISO()}.csv`
    anchor.click()
    URL.revokeObjectURL(url)
    toast.success('Student report exported as CSV.')
  }

  return (
    <AdminLayout>
      <div className="flex flex-col gap-6 sm:gap-8">
        <PageHeader
          eyebrow="Reports & Exports"
          title="Reports"
          subtitle="Grade-level summaries and an export-ready learner register."
          action={<Button icon="download" onClick={downloadCsv} disabled={students.length === 0}>Export CSV</Button>}
        />

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="ub-card p-5">
            <p className="ub-label-caps text-outline">Learners</p>
            <p className="mt-2 text-3xl font-black text-on-surface">{students.length}</p>
          </div>
          <div className="ub-card p-5">
            <p className="ub-label-caps text-outline">Average Attendance</p>
            <p className="mt-2 text-3xl font-black text-tertiary-fixed">{overallAttendance}%</p>
          </div>
          <div className="ub-card p-5">
            <p className="ub-label-caps text-outline">Average Mark</p>
            <p className="mt-2 text-3xl font-black text-primary">{overallMark}%</p>
          </div>
        </section>

        <section className="ub-card rounded-2xl p-6">
          <p className="ub-label-caps text-primary">Term 4</p>
          <h3 className="mt-1 text-lg font-bold text-on-surface">Summary by Grade</h3>
          {loading ? (
            <Loader label="Building report…" />
          ) : summary.length === 0 ? (
            <div className="mt-4">
              <EmptyState icon="assessment" title="No data to report" description="Admit students to generate grade summaries." />
            </div>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead>
                  <tr className="border-b border-outline-variant text-xs uppercase tracking-wide text-outline">
                    <th className="pb-3 pr-4 font-bold">Grade</th>
                    <th className="pb-3 pr-4 font-bold">Learners</th>
                    <th className="pb-3 pr-4 font-bold">Avg Attendance</th>
                    <th className="pb-3 font-bold">Avg Mark</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {summary.map((row) => (
                    <tr key={row.grade}>
                      <td className="py-3 pr-4 font-semibold text-on-surface">{row.grade}</td>
                      <td className="py-3 pr-4 text-on-surface-variant">{row.count}</td>
                      <td className="py-3 pr-4 font-bold text-tertiary-fixed">{row.attendance}%</td>
                      <td className="py-3 font-bold text-primary">{row.averageMark}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="ub-card rounded-2xl p-6">
          <p className="ub-label-caps text-primary">Export Preview</p>
          <h3 className="mt-1 text-lg font-bold text-on-surface">Learner Register</h3>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead>
                <tr className="border-b border-outline-variant text-xs uppercase tracking-wide text-outline">
                  <th className="pb-3 pr-4 font-bold">Student ID</th>
                  <th className="pb-3 pr-4 font-bold">Name</th>
                  <th className="pb-3 pr-4 font-bold">Grade / Class</th>
                  <th className="pb-3 pr-4 font-bold">Attendance</th>
                  <th className="pb-3 font-bold">Avg Mark</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {students.map((student) => (
                  <tr key={student.id}>
                    <td className="py-3 pr-4 font-mono text-xs text-outline">{student.id}</td>
                    <td className="py-3 pr-4 font-semibold text-on-surface">{student.name}</td>
                    <td className="py-3 pr-4 text-on-surface-variant">{student.grade} · {student.className}</td>
                    <td className="py-3 pr-4 font-bold text-tertiary-fixed">{student.attendanceRate}%</td>
                    <td className="py-3 font-bold text-primary">{student.avgMark}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AdminLayout>
  )
}

export function SchoolSettingsPage() {
  const [toggles, setToggles] = useState({
    smsAlerts: true,
    attendanceDigest: true,
    markNotifications: true,
    weeklySummary: false,
  })

  const options: { key: keyof typeof toggles; label: string; description: string }[] = [
    { key: 'smsAlerts', label: 'SMS Attendance Alerts', description: 'Notify guardians when a class register is finalised.' },
    { key: 'attendanceDigest', label: 'Daily Attendance Digest', description: 'Send an end-of-day summary to administrators.' },
    { key: 'markNotifications', label: 'New Mark Notifications', description: 'Push an alert when a teacher captures a new assessment result.' },
    { key: 'weeklySummary', label: 'Weekly Parent Summary', description: 'Share a weekly academic progress digest with parents.' },
  ]

  return (
    <AdminLayout>
      <div className="flex flex-col gap-6 sm:gap-8">
        <PageHeader
          eyebrow="Administration"
          title="School Settings"
          subtitle="School profile and communication preferences."
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="ub-card rounded-2xl p-6">
            <p className="ub-label-caps text-primary">Institution</p>
            <h3 className="mt-1 text-lg font-bold text-on-surface">School Information</h3>
            <div className="mt-5 flex flex-col gap-3">
              {[
                { icon: 'school', label: 'School Name', value: SCHOOL_NAME },
                { icon: 'route', label: 'Circuit', value: SCHOOL_CIRCUIT },
                { icon: 'badge', label: 'EMIS Number', value: '700231904' },
                { icon: 'calendar_month', label: 'Academic Term', value: 'Term 4 · 2026' },
                { icon: 'call', label: 'Office Telephone', value: '+27 11 555 0100' },
                { icon: 'mail', label: 'Admin Email', value: 'info@ubuntufy.co.za' },
                { icon: 'info', label: 'Platform Version', value: APP_VERSION },
              ].map((row) => (
                <div key={row.label} className="flex items-center gap-3 rounded-xl bg-surface-container-low p-3">
                  <span className="material-symbols-outlined text-[20px] text-primary">{row.icon}</span>
                  <div>
                    <p className="text-xs text-outline">{row.label}</p>
                    <p className="text-sm font-semibold text-on-surface">{row.value}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs text-outline">Institution details are read-only and maintained by the school district.</p>
          </section>

          <section className="ub-card rounded-2xl p-6">
            <p className="ub-label-caps text-primary">Preferences</p>
            <h3 className="mt-1 text-lg font-bold text-on-surface">Notification Display Toggles</h3>
            <p className="mt-1 text-sm text-on-surface-variant">Adjust how alerts are shown in this portal session.</p>
            <div className="mt-5 flex flex-col gap-3">
              {options.map((option) => (
                <div key={option.key} className="flex items-center justify-between gap-4 rounded-xl bg-surface-container-low p-4">
                  <div>
                    <p className="text-sm font-bold text-on-surface">{option.label}</p>
                    <p className="mt-0.5 text-xs text-on-surface-variant">{option.description}</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={toggles[option.key]}
                    aria-label={option.label}
                    onClick={() => setToggles((previous) => ({ ...previous, [option.key]: !previous[option.key] }))}
                    className={clsx(
                      'relative h-7 w-12 shrink-0 rounded-full transition-colors',
                      toggles[option.key] ? 'bg-secondary-container' : 'bg-surface-container-highest',
                    )}
                  >
                    <span className={clsx(
                      'absolute top-1 h-5 w-5 rounded-full bg-on-surface transition-all',
                      toggles[option.key] ? 'left-6' : 'left-1',
                    )} />
                  </button>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs text-outline">Display toggles are saved locally for this session only.</p>
          </section>
        </div>
      </div>
    </AdminLayout>
  )
}

export function AuditLogPage() {
  const [activity, setActivity] = useState<ActivityItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    void notificationApi.listActivity().then((items) => {
      if (!active) return
      setActivity(items)
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [])

  return (
    <AdminLayout>
      <div className="flex flex-col gap-6 sm:gap-8">
        <PageHeader
          eyebrow="Compliance"
          title="Audit Log"
          subtitle="A chronological record of staff, learner and communication events."
        />

        <section className="ub-card rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="ub-label-caps text-primary">System Activity</p>
              <h3 className="mt-1 text-lg font-bold text-on-surface">{activity.length} event{activity.length === 1 ? '' : 's'}</h3>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-container px-3 py-1.5 text-xs font-bold text-primary">
              <span className="material-symbols-outlined text-[16px]">verified</span>
              Read-only trail
            </span>
          </div>
          {loading ? (
            <Loader label="Loading audit trail…" />
          ) : activity.length === 0 ? (
            <div className="mt-4">
              <EmptyState icon="history" title="No activity recorded" description="Administrative events will appear here." />
            </div>
          ) : (
            <div className="mt-5 flex flex-col gap-3">
              {activity.map((item) => (
                <div key={item.id} className="flex items-start gap-4 rounded-xl border border-outline-variant bg-surface-container-low p-4">
                  <span className={clsx('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', TONE_STYLES[item.tone])}>
                    <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-on-surface">{item.title}</p>
                    <p className="text-sm text-on-surface-variant">{item.detail}</p>
                    <p className="mt-1 text-xs text-outline">{item.time} · {item.id}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AdminLayout>
  )
}

export function HelpSupportPage() {
  return (
    <AdminLayout>
      <div className="flex flex-col gap-6 sm:gap-8">
        <PageHeader
          eyebrow="Support"
          title="Help & Support"
          subtitle={`Guides and contact details for ${SCHOOL_NAME} administrators.`}
        />

        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {FAQS.map((faq) => (
            <article key={faq.question} className="ub-card rounded-2xl p-5">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <span className="material-symbols-outlined text-[22px]">{faq.icon}</span>
              </span>
              <h3 className="mt-4 text-base font-bold text-on-surface">{faq.question}</h3>
              <p className="mt-2 text-sm text-on-surface-variant">{faq.answer}</p>
            </article>
          ))}
        </section>

        <section className="ub-card rounded-2xl p-6">
          <p className="ub-label-caps text-primary">Contact Ubuntufy</p>
          <h3 className="mt-1 text-lg font-bold text-on-surface">Need More Help?</h3>
          <p className="mt-1 text-sm text-on-surface-variant">
            Our support team is available during school hours, Monday to Friday, 07:30 – 16:30.
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <a
              href="mailto:info@ubuntufy.co.za"
              className="ub-pill-gold inline-flex min-h-[48px] items-center gap-2 px-6 text-sm"
            >
              <span className="material-symbols-outlined text-[18px]">mail</span>
              info@ubuntufy.co.za
            </a>
            <a
              href="tel:+27115550100"
              className="ub-pill-outline inline-flex min-h-[48px] items-center gap-2 px-6 text-sm"
            >
              <span className="material-symbols-outlined text-[18px]">call</span>
              +27 11 555 0100
            </a>
          </div>
        </section>
      </div>
    </AdminLayout>
  )
}

export function AdminProfilePage() {
  const { user } = useAuth()

  return (
    <AdminLayout>
      <div className="flex flex-col gap-6 sm:gap-8">
        <PageHeader
          eyebrow="Account"
          title="Administrator Profile"
          subtitle="Your Ubuntufy administrator account details."
        />

        <section className="ub-card rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <span className="flex h-20 w-20 items-center justify-center rounded-2xl bg-secondary-container text-3xl font-black text-on-secondary">
              {initials(user?.name ?? 'Admin User')}
            </span>
            <div>
              <p className="ub-label-caps text-secondary">Administrator · {user?.id ?? 'ADM-001'}</p>
              <h2 className="mt-1 text-2xl font-bold text-on-surface">{user?.name ?? 'Administrator'}</h2>
              <p className="text-sm text-on-surface-variant">{user?.title ?? 'Super Administrator'} · {user?.school ?? SCHOOL_NAME}</p>
            </div>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-4 border-t border-outline-variant pt-6 sm:grid-cols-2">
            {[
              { icon: 'badge', label: 'Account ID', value: user?.id ?? 'ADM-001' },
              { icon: 'admin_panel_settings', label: 'Role', value: user?.role ? user.role.toUpperCase() : 'ADMIN' },
              { icon: 'call', label: 'Phone Number', value: user?.phone ?? '+27 11 555 0100' },
              { icon: 'mail', label: 'Email Address', value: user?.email ?? 'info@ubuntufy.co.za' },
              { icon: 'school', label: 'School', value: user?.school ?? SCHOOL_NAME },
              { icon: 'verified', label: 'Access Level', value: 'Full School Administration' },
            ].map((row) => (
              <div key={row.label} className="flex items-center gap-3 rounded-xl bg-surface-container-low p-4">
                <span className="material-symbols-outlined text-[20px] text-primary">{row.icon}</span>
                <div>
                  <p className="text-xs text-outline">{row.label}</p>
                  <p className="text-sm font-semibold text-on-surface">{row.value}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/admin/settings" className="ub-pill-blue inline-flex min-h-[44px] items-center gap-2 px-5 text-sm">
              <span className="material-symbols-outlined text-[18px]">settings</span>
              School Settings
            </Link>
            <Link to="/admin/help" className="ub-pill-outline inline-flex min-h-[44px] items-center gap-2 px-5 text-sm">
              <span className="material-symbols-outlined text-[18px]">help</span>
              Help & Support
            </Link>
          </div>
        </section>
      </div>
    </AdminLayout>
  )
}
