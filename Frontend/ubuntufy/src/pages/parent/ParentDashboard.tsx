import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { clsx } from 'clsx'
import { notificationApi } from '../../api/notificationApi'
import EmptyState from '../../components/common/EmptyState'
import Loader from '../../components/common/Loader'
import PageHeader from '../../components/common/PageHeader'
import { useAttendance } from '../../hooks/useAttendance'
import { useAuth } from '../../hooks/useAuth'
import { useMarks } from '../../hooks/useMarks'
import { useNotes } from '../../hooks/useNotes'
import { useStudents } from '../../hooks/useStudents'
import ParentLayout from '../../layouts/ParentLayout'
import type { Announcement, Notification } from '../../types/api.types'
import type { AttendanceStatus } from '../../types/attendance.types'
import { SCHOOL_NAME } from '../../utils/constants'
import { gradeLabel, initials } from '../../utils/formatDate'

const STATUS_STYLES: Record<AttendanceStatus, string> = {
  present: 'bg-tertiary-fixed text-on-tertiary-fixed',
  late: 'bg-secondary-container text-on-secondary',
  absent: 'bg-error-container text-error',
  unmarked: 'bg-surface-container text-on-surface-variant',
}

const NOTIFICATION_ICONS: Record<Notification['type'], string> = {
  attendance: 'calendar_check',
  marks: 'star',
  notes: 'note',
  announcement: 'campaign',
  system: 'info',
}

function StatusPill({ status }: { status: AttendanceStatus }) {
  return (
    <span className={clsx('rounded-full px-3 py-1 text-xs font-bold capitalize', STATUS_STYLES[status])}>
      {status}
    </span>
  )
}

function GradePill({ score }: { score: number }) {
  const tone = score >= 80
    ? 'bg-tertiary-fixed text-on-tertiary-fixed'
    : score >= 50
      ? 'bg-primary/20 text-primary'
      : 'bg-error-container text-error'
  return <span className={clsx('rounded-full px-3 py-1 text-xs font-bold', tone)}>{gradeLabel(score)}</span>
}

const QUICK_LINKS = [
  { to: '/parent/child', label: 'Child Summary', detail: 'Full profile & term record', icon: 'person' },
  { to: '/parent/marks', label: 'View Marks', detail: 'Assessment results', icon: 'star' },
  { to: '/parent/notes', label: 'Teacher Notes', detail: 'Homework & feedback', icon: 'note' },
  { to: '/parent/notifications', label: 'Notifications', detail: 'Latest school alerts', icon: 'notifications' },
]

export default function ParentDashboard() {
  const { user } = useAuth()
  const childId = user?.childIds?.[0] ?? 'STU-88291'
  const { students, loading: loadingStudents } = useStudents()
  const { registers } = useAttendance()
  const { marks, loading: loadingMarks } = useMarks()
  const { notes, loading: loadingNotes } = useNotes()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [announcements, setAnnouncements] = useState<Announcement[]>([])

  useEffect(() => {
    let active = true
    void Promise.all([
      notificationApi.listNotifications(),
      notificationApi.listAnnouncements(),
    ]).then(([nextNotifications, nextAnnouncements]) => {
      if (!active) return
      setNotifications(nextNotifications)
      setAnnouncements(nextAnnouncements)
    })
    return () => {
      active = false
    }
  }, [])

  const child = students.find((student) => student.id === childId) ?? students[0]
  const childMarks = marks.filter((mark) => mark.studentId === childId)
  const childNotes = notes.filter((note) => note.studentId === childId || note.className === child?.className)
  const registerEntry = registers
    .flatMap((register) => register.entries)
    .find((entry) => entry.studentId === childId && entry.status !== 'unmarked')
  const todayStatus: AttendanceStatus = child?.status ?? registerEntry?.status ?? 'present'
  const attendanceRate = child?.attendanceRate ?? 0
  const averageMark = childMarks.length
    ? Math.round(childMarks.reduce((sum, mark) => sum + mark.score, 0) / childMarks.length)
    : child?.avgMark ?? 0
  const latestMark = childMarks[0]?.score ?? child?.recentMark ?? 0
  const unreadCount = notifications.filter((item) => !item.read).length

  const stats = [
    { label: 'Attendance Rate', value: `${attendanceRate}%`, hint: 'Term 4 to date', icon: 'calendar_check', tone: 'text-tertiary-fixed bg-tertiary-fixed/15' },
    { label: 'Average Mark', value: `${averageMark}%`, hint: `${childMarks.length} assessments`, icon: 'trending_up', tone: 'text-primary bg-primary/15' },
    { label: 'Latest Mark', value: `${latestMark}%`, hint: childMarks[0]?.subject ?? 'No marks yet', icon: 'star', tone: 'text-secondary bg-secondary-container/15' },
    { label: 'Teacher Notes', value: String(childNotes.length), hint: 'Shared with parents', icon: 'note', tone: 'text-purple-soft bg-purple-soft/15' },
  ]

  return (
    <ParentLayout>
      <div className="flex flex-col gap-6 sm:gap-8">
        <PageHeader
          eyebrow="Term 4 · Parent Portal"
          title={`Sawubona, ${user?.name?.split(' ')[0] ?? 'Parent'}`}
          subtitle={child ? `Here is how ${child.name} is doing at ${SCHOOL_NAME} this term.` : `Your child's school progress at ${SCHOOL_NAME}.`}
        />

        {loadingStudents && !child ? (
          <Loader label="Loading your child's profile…" />
        ) : !child ? (
          <EmptyState icon="person_off" title="No learner linked" description="Contact the school office to link your child to this parent account." />
        ) : (
          <>
            <section className="ub-card relative overflow-hidden rounded-2xl p-6 sm:p-8">
              <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-primary/10 blur-2xl" />
              <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-secondary-container text-3xl font-black text-on-secondary">
                    {initials(child.name)}
                  </div>
                  <div>
                    <p className="ub-label-caps text-secondary">Student Profile · {child.id}</p>
                    <h2 className="mt-1 text-2xl font-bold text-on-surface">{child.name}</h2>
                    <p className="text-sm text-on-surface-variant">{child.grade} · {child.className} · {SCHOOL_NAME}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-primary">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[16px]">person</span>
                        Guardian: {child.parentName}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[16px]">call</span>
                        {child.phone}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[16px]">mail</span>
                        {child.email}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-start gap-3 md:items-end">
                  <div className="flex items-center gap-2 text-sm text-on-surface-variant">
                    <span>Today's attendance</span>
                    <StatusPill status={todayStatus} />
                  </div>
                  <Link
                    to="/parent/child"
                    className="ub-pill-outline inline-flex min-h-[42px] items-center gap-2 px-5 text-sm"
                  >
                    View Child Summary
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </Link>
                </div>
              </div>
            </section>

            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.label} className="ub-card flex items-start justify-between gap-4 p-5">
                  <div>
                    <p className="ub-label-caps text-outline">{stat.label}</p>
                    <p className="mt-2 text-3xl font-black text-on-surface">{stat.value}</p>
                    <p className="mt-1 text-xs text-on-surface-variant">{stat.hint}</p>
                  </div>
                  <span className={clsx('flex h-12 w-12 items-center justify-center rounded-2xl', stat.tone)}>
                    <span className="material-symbols-outlined text-[24px]">{stat.icon}</span>
                  </span>
                </div>
              ))}
            </section>

            <section className="ub-card rounded-2xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="ub-label-caps text-primary">Term 4 Progress</p>
                  <h3 className="mt-1 text-lg font-bold text-on-surface">Attendance Overview</h3>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-on-surface-variant">Today:</span>
                  <StatusPill status={todayStatus} />
                </div>
              </div>
              <div className="mt-5">
                <div className="flex items-end justify-between">
                  <span className="text-sm font-semibold text-on-surface-variant">Attendance rate</span>
                  <span className="text-2xl font-black text-tertiary-fixed">{attendanceRate}%</span>
                </div>
                <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-surface-container">
                  <div
                    className="h-full rounded-full bg-tertiary-fixed transition-all"
                    style={{ width: `${Math.min(100, Math.max(0, attendanceRate))}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-on-surface-variant">Above the 90% school attendance target</p>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-4 border-t border-outline-variant pt-5 sm:grid-cols-4">
                {(child.termAttendance ?? []).map((rate, index) => (
                  <div key={`term-${index + 1}`} className="rounded-xl bg-surface-container-low p-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-on-surface-variant">Term {index + 1}</span>
                      <span className="font-black text-primary">{rate}%</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-container">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, rate)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <section className="ub-card rounded-2xl p-6 lg:col-span-7">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="ub-label-caps text-primary">Academics</p>
                    <h3 className="mt-1 text-lg font-bold text-on-surface">Latest Marks</h3>
                  </div>
                  <Link to="/parent/marks" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
                    All Marks <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </Link>
                </div>
                {loadingMarks ? (
                  <Loader label="Loading marks…" />
                ) : childMarks.length === 0 ? (
                  <div className="mt-4">
                    <EmptyState icon="star" title="No marks yet" description="Assessment results shared by teachers will appear here." />
                  </div>
                ) : (
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full min-w-[480px] text-left text-sm">
                      <thead>
                        <tr className="border-b border-outline-variant text-xs uppercase tracking-wide text-outline">
                          <th className="pb-3 pr-4 font-bold">Subject</th>
                          <th className="pb-3 pr-4 font-bold">Assessment</th>
                          <th className="pb-3 pr-4 font-bold">Date</th>
                          <th className="pb-3 pr-4 font-bold">Result</th>
                          <th className="pb-3 font-bold">Grade</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant">
                        {childMarks.slice(0, 5).map((mark) => (
                          <tr key={mark.id} className="text-on-surface">
                            <td className="py-3 pr-4 font-semibold">{mark.subject}</td>
                            <td className="py-3 pr-4 text-on-surface-variant">{mark.type}</td>
                            <td className="py-3 pr-4 text-on-surface-variant">{mark.date}</td>
                            <td className="py-3 pr-4 font-black text-primary">{mark.score}%</td>
                            <td className="py-3"><GradePill score={mark.score} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              <section className="ub-card rounded-2xl p-6 lg:col-span-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="ub-label-caps text-primary">From Teachers</p>
                    <h3 className="mt-1 text-lg font-bold text-on-surface">Teacher Notes</h3>
                  </div>
                  <Link to="/parent/notes" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
                    All Notes <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </Link>
                </div>
                {loadingNotes ? (
                  <Loader label="Loading notes…" />
                ) : childNotes.length === 0 ? (
                  <div className="mt-4">
                    <EmptyState icon="note" title="No teacher notes" description="Homework, reminders and feedback will show up here." />
                  </div>
                ) : (
                  <div className="mt-4 flex flex-col gap-3">
                    {childNotes.slice(0, 4).map((note) => (
                      <article key={note.id} className="rounded-xl border border-outline-variant bg-surface-container-low p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="rounded-full bg-primary/20 px-3 py-1 text-xs font-bold text-primary">{note.category}</span>
                          <span className="text-xs text-outline">{note.date}</span>
                        </div>
                        <h4 className="mt-2 font-bold text-on-surface">{note.title}</h4>
                        <p className="mt-1 text-sm text-on-surface-variant">{note.body}</p>
                        <p className="mt-2 text-xs text-outline">{note.author} · {note.className}</p>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <section className="ub-card rounded-2xl p-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="ub-label-caps text-primary">Updates</p>
                    <h3 className="mt-1 text-lg font-bold text-on-surface">Recent Notifications</h3>
                  </div>
                  <Link to="/parent/notifications" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
                    View all <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </Link>
                </div>
                <div className="mt-4 flex flex-col gap-2">
                  {notifications.slice(0, 4).map((item) => (
                    <div key={item.id} className="flex items-start gap-3 rounded-xl bg-surface-container-low p-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                        <span className="material-symbols-outlined text-[18px]">{NOTIFICATION_ICONS[item.type]}</span>
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-sm font-bold text-on-surface">{item.title}</p>
                          {!item.read && <span className="h-2 w-2 shrink-0 rounded-full bg-secondary-container" />}
                        </div>
                        <p className="text-xs text-on-surface-variant">{item.body}</p>
                        <p className="mt-1 text-[11px] text-outline">{item.date}</p>
                      </div>
                    </div>
                  ))}
                  {notifications.length === 0 && (
                    <EmptyState icon="notifications" title="No notifications" description="School alerts will appear here." />
                  )}
                </div>
                {unreadCount > 0 && (
                  <p className="mt-3 text-xs font-semibold text-secondary">{unreadCount} unread notification{unreadCount === 1 ? '' : 's'}</p>
                )}
              </section>

              <section className="ub-card rounded-2xl p-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="ub-label-caps text-primary">School Notices</p>
                    <h3 className="mt-1 text-lg font-bold text-on-surface">Announcements</h3>
                  </div>
                  <Link to="/parent/announcements" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
                    View all <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </Link>
                </div>
                <div className="mt-4 flex flex-col gap-2">
                  {announcements.slice(0, 4).map((item) => (
                    <div key={item.id} className="rounded-xl bg-surface-container-low p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-bold text-on-surface">{item.subject}</p>
                        <span className="rounded-full bg-tertiary-fixed px-2.5 py-0.5 text-[11px] font-bold text-on-tertiary-fixed">
                          {item.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-on-surface-variant">{item.audience} · {item.date}</p>
                    </div>
                  ))}
                  {announcements.length === 0 && (
                    <EmptyState icon="campaign" title="No announcements" description="Official school notices will appear here." />
                  )}
                </div>
              </section>
            </div>

            <section>
              <p className="ub-label-caps text-outline">Quick Access</p>
              <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {QUICK_LINKS.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="ub-card group flex items-center gap-4 rounded-2xl p-4 transition-colors hover:border-primary"
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                      <span className="material-symbols-outlined text-[24px]">{link.icon}</span>
                    </span>
                    <div className="min-w-0">
                      <p className="font-bold text-on-surface">{link.label}</p>
                      <p className="text-xs text-on-surface-variant">{link.detail}</p>
                    </div>
                    <span className="material-symbols-outlined ml-auto text-[18px] text-outline transition-transform group-hover:translate-x-1 group-hover:text-primary">
                      arrow_forward
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </ParentLayout>
  )
}
