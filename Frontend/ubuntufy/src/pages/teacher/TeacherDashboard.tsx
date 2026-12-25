import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { notificationApi } from '../../api/notificationApi'
import Loader from '../../components/common/Loader'
import PageHeader from '../../components/common/PageHeader'
import { useAttendance } from '../../hooks/useAttendance'
import { useMarks } from '../../hooks/useMarks'
import { useNotes } from '../../hooks/useNotes'
import { useStudents } from '../../hooks/useStudents'
import type { ActivityItem, Notification as AppNotification, SchoolClass } from '../../types/api.types'
import { gradeLabel, percent, todayLabel } from '../../utils/formatDate'
import TeacherLayout from '../../layouts/TeacherLayout'

const TONE_BG: Record<ActivityItem['tone'], string> = {
  blue: 'bg-primary/15 text-primary',
  gold: 'bg-secondary-container/20 text-secondary',
  green: 'bg-tertiary-fixed/15 text-tertiary-fixed',
  red: 'bg-error-container/40 text-error',
  purple: 'bg-purple-soft/15 text-purple-soft',
  teal: 'bg-teal-soft/15 text-teal-soft',
}

function gradeTone(score: number): string {
  if (score >= 80) return 'bg-tertiary-fixed text-on-tertiary-fixed'
  if (score >= 70) return 'bg-primary text-on-primary'
  if (score >= 50) return 'bg-teal-soft text-surface-lowest'
  return 'bg-error text-error-container'
}

function statusTone(status: SchoolClass['status']): string {
  if (status === 'Completed') return 'bg-tertiary-fixed text-on-tertiary-fixed'
  if (status === 'In Progress') return 'bg-primary text-on-primary'
  return 'bg-secondary-container text-on-secondary'
}

export default function TeacherDashboard() {
  const { students, loading: studentsLoading } = useStudents()
  const { marks, loading: marksLoading } = useMarks()
  const { notes, loading: notesLoading } = useNotes()
  const { registers, loading: attendanceLoading } = useAttendance()
  const [classes, setClasses] = useState<SchoolClass[]>([])
  const [activities, setActivities] = useState<ActivityItem[]>([])
  const [notifications, setNotifications] = useState<AppNotification[]>([])
  const [selectedClassId, setSelectedClassId] = useState('')

  useEffect(() => {
    void notificationApi.listClasses().then((list) => {
      setClasses(list)
      setSelectedClassId((current) => current || list[0]?.id || '')
    })
    void notificationApi.listActivity().then(setActivities)
    void notificationApi.listNotifications().then(setNotifications)
  }, [])

  if (studentsLoading || marksLoading || notesLoading || attendanceLoading) {
    return <TeacherLayout><Loader label="Loading your workspace…" /></TeacherLayout>
  }

  const registersDue = registers.filter((register) => !register.submitted).length
  const averageMark = marks.length
    ? Math.round(marks.reduce((sum, mark) => sum + mark.score, 0) / marks.length)
    : 0
  const firstRegister = registers[0]
  const entries = firstRegister?.entries ?? []
  const present = entries.filter((entry) => entry.status === 'present').length
  const late = entries.filter((entry) => entry.status === 'late').length
  const absent = entries.filter((entry) => entry.status === 'absent').length
  const marked = present + late + absent
  const presentRate = percent(present, entries.length)
  const selectedClass = classes.find((item) => item.id === selectedClassId) ?? classes[0]

  const stats = [
    {
      label: 'Total Students',
      value: String(students.length),
      icon: 'group',
      hint: 'Learners in my classes',
      tone: 'bg-primary/15 text-primary',
      to: '/teacher/students',
    },
    {
      label: 'My Classes',
      value: String(classes.length || registers.length),
      icon: 'school',
      hint: 'Assigned class streams',
      tone: 'bg-tertiary-fixed/15 text-tertiary-fixed',
      to: '/teacher/classes',
    },
    {
      label: 'Registers Due',
      value: String(registersDue),
      icon: 'clipboard_list',
      hint: registersDue ? 'Awaiting submission' : 'All submitted',
      tone: 'bg-secondary-container/20 text-secondary',
      to: '/teacher/attendance',
      highlight: true,
    },
    {
      label: 'Average Mark',
      value: `${averageMark}%`,
      icon: 'star',
      hint: `${marks.length} assessments captured`,
      tone: 'bg-purple-soft/15 text-purple-soft',
      to: '/teacher/marks',
    },
    {
      label: 'Unread Notifications',
      value: String(notifications.filter((item) => !item.read).length),
      icon: 'notifications',
      hint: 'Recent updates and replies',
      tone: 'bg-teal-soft/15 text-teal-soft',
      to: '/teacher/notifications',
    },
  ]

  const quickActions = [
    { label: 'Submit Class Attendance', icon: 'calendar_check', to: '/teacher/attendance', tone: 'text-secondary' },
    { label: 'Capture Learner Marks', icon: 'star', to: '/teacher/marks/new', tone: 'text-purple-soft' },
    { label: 'Post Class Notes', icon: 'note_add', to: '/teacher/notes/new', tone: 'text-teal-soft' },
    { label: 'View My Learners', icon: 'group', to: '/teacher/students', tone: 'text-primary' },
  ]

  return (
    <TeacherLayout>
      <div className="flex flex-col gap-6">
        <PageHeader
          eyebrow="Educator Workspace"
          title="Teacher Dashboard"
          subtitle={`Welcome back to your educator workspace. ${todayLabel()} · Term 4`}
          action={
            <Link
              to="/teacher/attendance"
              className="ub-pill-gold inline-flex min-h-[48px] items-center gap-2 px-6 text-sm font-bold"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">calendar_check</span>
              Take Attendance
            </Link>
          }
        />

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {stats.map((stat) => (
            <Link
              key={stat.label}
              to={stat.to}
              className={`ub-card flex flex-col justify-between gap-4 p-5 transition-colors hover:border-primary ${
                stat.highlight ? 'border-secondary-container/60 bg-surface-container/60' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.tone}`}>
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">{stat.icon}</span>
                </span>
                {stat.highlight && (
                  <span className="rounded-full bg-secondary-container px-2.5 py-1 text-[11px] font-bold text-on-secondary">
                    Action Needed
                  </span>
                )}
              </div>
              <div>
                <p className={`text-sm font-bold ${stat.highlight ? 'text-secondary' : 'text-on-surface-variant'}`}>
                  {stat.label}
                </p>
                <p className={`mt-1 text-3xl font-bold ${stat.highlight ? 'text-secondary' : 'text-on-surface'}`}>
                  {stat.value}
                </p>
                <p className="mt-1 text-xs text-outline">{stat.hint}</p>
              </div>
            </Link>
          ))}
        </section>

        <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="ub-card flex flex-col gap-5 p-5 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-bold text-on-surface">Class Snapshot</h2>
                <p className="text-sm text-on-surface-variant">Attendance and achievement by class</p>
              </div>
              <select
                aria-label="Select class snapshot"
                value={selectedClassId}
                onChange={(event) => setSelectedClassId(event.target.value)}
                className="ub-input min-h-[48px] text-sm sm:w-64"
              >
                {classes.length === 0 && <option value="">No classes</option>}
                {classes.map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </select>
            </div>
            {selectedClass ? (
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold text-primary">{selectedClass.name}</p>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusTone(selectedClass.status)}`}>
                    {selectedClass.status}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-xl bg-surface-lowest p-3">
                    <p className="text-xs text-outline">Learners</p>
                    <p className="mt-1 text-xl font-bold text-on-surface">{selectedClass.students}</p>
                  </div>
                  <div className="rounded-xl bg-surface-lowest p-3">
                    <p className="text-xs text-outline">Stream</p>
                    <p className="mt-1 text-xl font-bold text-on-surface">{selectedClass.stream}</p>
                  </div>
                  <div className="rounded-xl bg-surface-lowest p-3">
                    <p className="text-xs text-outline">Attendance</p>
                    <p className="mt-1 text-xl font-bold text-tertiary-fixed">{selectedClass.attendanceRate}%</p>
                  </div>
                  <div className="rounded-xl bg-surface-lowest p-3">
                    <p className="text-xs text-outline">Average Mark</p>
                    <p className="mt-1 text-xl font-bold text-primary">{selectedClass.averageMark}%</p>
                  </div>
                </div>
                <div className="flex flex-col gap-3">
                  <div>
                    <div className="mb-1 flex justify-between text-xs font-semibold text-on-surface-variant">
                      <span>Attendance rate</span>
                      <span>{selectedClass.attendanceRate}%</span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-surface-container">
                      <div className="h-full rounded-full bg-tertiary-fixed" style={{ width: `${selectedClass.attendanceRate}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between text-xs font-semibold text-on-surface-variant">
                      <span>Average achievement</span>
                      <span>{selectedClass.averageMark}%</span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-surface-container">
                      <div className="h-full rounded-full bg-secondary-container" style={{ width: `${selectedClass.averageMark}%` }} />
                    </div>
                  </div>
                </div>
                <p className="text-xs text-outline">{selectedClass.period} · {selectedClass.room}</p>
              </div>
            ) : (
              <p className="text-sm text-on-surface-variant">No class snapshot available yet.</p>
            )}
          </div>

          <div className="ub-card flex flex-col gap-5 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-on-surface">Attendance Today</h2>
                <p className="text-sm text-on-surface-variant">{firstRegister?.className ?? 'First register'}</p>
              </div>
              <span className="rounded-full bg-surface-container px-3 py-1 text-xs font-bold text-primary">
                {marked}/{entries.length} marked
              </span>
            </div>
            <div className="flex items-center gap-5">
              <div
                className="flex h-28 w-28 shrink-0 items-center justify-center rounded-full"
                style={{ background: `conic-gradient(#7ffc97 0 ${presentRate}%, #fea619 ${presentRate}% ${percent(present + late, entries.length)}%, #ffdad6 ${percent(present + late, entries.length)}% 100%)` }}
              >
                <div className="flex h-20 w-20 flex-col items-center justify-center rounded-full bg-surface-dim">
                  <span className="text-lg font-bold text-tertiary-fixed">{presentRate}%</span>
                  <span className="text-[10px] font-bold uppercase text-outline">Present</span>
                </div>
              </div>
              <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-3">
                <div className="rounded-xl bg-surface-lowest p-3">
                  <p className="text-2xl font-bold text-tertiary-fixed">{present}</p>
                  <p className="text-xs text-on-surface-variant">Present</p>
                </div>
                <div className="rounded-xl bg-surface-lowest p-3">
                  <p className="text-2xl font-bold text-secondary">{late}</p>
                  <p className="text-xs text-on-surface-variant">Late</p>
                </div>
                <div className="rounded-xl bg-surface-lowest p-3">
                  <p className="text-2xl font-bold text-error">{absent}</p>
                  <p className="text-xs text-on-surface-variant">Absent</p>
                </div>
              </div>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-surface-container">
              <div className="h-full rounded-full bg-primary" style={{ width: `${percent(marked, entries.length)}%` }} />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-outline">
              <span>Register status: {firstRegister?.submitted ? 'Submitted' : 'Draft open'}</span>
              <Link to="/teacher/attendance" className="font-bold text-primary hover:underline">Open Register →</Link>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="ub-card p-5 sm:p-6">
            <h2 className="text-lg font-bold text-on-surface">Recent Activity</h2>
            <p className="mb-4 text-sm text-on-surface-variant">Registers, marks and communications</p>
            <div className="flex flex-col gap-3">
              {activities.slice(0, 5).map((item) => (
                <div key={item.id} className="flex items-start gap-3 rounded-xl bg-surface-lowest p-3">
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${TONE_BG[item.tone]}`}>
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">{item.icon}</span>
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-on-surface">{item.title}</p>
                    <p className="text-xs text-on-surface-variant">{item.detail}</p>
                    <p className="mt-0.5 text-[11px] text-outline">{item.time}</p>
                  </div>
                </div>
              ))}
              {activities.length === 0 && <p className="text-sm text-on-surface-variant">No recent activity yet.</p>}
            </div>
          </div>

          <div className="ub-card p-5 sm:p-6">
            <h2 className="text-lg font-bold text-on-surface">Quick Actions</h2>
            <p className="mb-4 text-sm text-on-surface-variant">Jump straight into today’s tasks</p>
            <div className="flex flex-col gap-2.5">
              {quickActions.map((action) => (
                <Link
                  key={action.label}
                  to={action.to}
                  className="ub-pill-outline flex min-h-[48px] items-center justify-start gap-3 px-4 text-sm font-bold"
                >
                  <span className={`material-symbols-outlined text-[20px] ${action.tone}`} aria-hidden="true">
                    {action.icon}
                  </span>
                  {action.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="ub-card flex flex-col gap-5 p-5 sm:p-6">
            <div>
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-on-surface">Recent Marks</h2>
                <Link to="/teacher/marks" className="text-xs font-bold text-primary hover:underline">View all →</Link>
              </div>
              <div className="flex flex-col gap-2">
                {marks.slice(0, 3).map((mark) => (
                  <div key={mark.id} className="flex items-center justify-between gap-2 rounded-xl bg-surface-lowest px-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-on-surface">{mark.studentName}</p>
                      <p className="truncate text-xs text-outline">{mark.subject} · {mark.type}</p>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${gradeTone(mark.score)}`}>
                      {mark.score}% · {gradeLabel(mark.score)}
                    </span>
                  </div>
                ))}
                {marks.length === 0 && <p className="text-sm text-on-surface-variant">No marks captured yet.</p>}
              </div>
            </div>
            <div>
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-on-surface">Recent Notes</h2>
                <Link to="/teacher/notes" className="text-xs font-bold text-primary hover:underline">View all →</Link>
              </div>
              <div className="flex flex-col gap-2">
                {notes.slice(0, 2).map((note) => (
                  <div key={note.id} className="rounded-xl bg-surface-lowest px-3 py-2.5">
                    <p className="truncate text-sm font-bold text-on-surface">{note.title}</p>
                    <p className="mt-0.5 text-xs text-outline">{note.category} · {note.className} · {note.date}</p>
                  </div>
                ))}
                {notes.length === 0 && <p className="text-sm text-on-surface-variant">No notes shared yet.</p>}
              </div>
            </div>
          </div>
        </section>
      </div>
    </TeacherLayout>
  )
}
