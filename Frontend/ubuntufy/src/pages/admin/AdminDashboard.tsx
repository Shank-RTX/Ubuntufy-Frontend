import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { clsx } from 'clsx'
import { notificationApi } from '../../api/notificationApi'
import EmptyState from '../../components/common/EmptyState'
import Loader from '../../components/common/Loader'
import PageHeader from '../../components/common/PageHeader'
import { useAuth } from '../../hooks/useAuth'
import { useStudents } from '../../hooks/useStudents'
import AdminLayout from '../../layouts/AdminLayout'
import type { ActivityItem, SchoolClass, SmsLog } from '../../types/api.types'
import { SCHOOL_NAME } from '../../utils/constants'
import { initials } from '../../utils/formatDate'

const TONE_STYLES: Record<ActivityItem['tone'], string> = {
  blue: 'bg-primary/15 text-primary',
  gold: 'bg-secondary-container/15 text-secondary',
  green: 'bg-tertiary-fixed/15 text-tertiary-fixed',
  red: 'bg-error-container/20 text-error',
  purple: 'bg-purple-soft/15 text-purple-soft',
  teal: 'bg-teal-soft/15 text-teal-soft',
}

const QUICK_ACTIONS = [
  { to: '/admin/students', label: 'Manage Students', detail: 'Learner records & admissions', icon: 'group' },
  { to: '/admin/announcements', label: 'Create Announcement', detail: 'Broadcast school notices', icon: 'campaign' },
  { to: '/admin/sms-logs', label: 'SMS Logs', detail: 'Delivery status & history', icon: 'sms' },
]

export default function AdminDashboard() {
  const { user } = useAuth()
  const { students, loading } = useStudents()
  const [classes, setClasses] = useState<SchoolClass[]>([])
  const [activity, setActivity] = useState<ActivityItem[]>([])
  const [smsLogs, setSmsLogs] = useState<SmsLog[]>([])

  useEffect(() => {
    let active = true
    void Promise.all([
      notificationApi.listClasses(),
      notificationApi.listActivity(),
      notificationApi.listSmsLogs(),
    ]).then(([nextClasses, nextActivity, nextSmsLogs]) => {
      if (!active) return
      setClasses(nextClasses)
      setActivity(nextActivity)
      setSmsLogs(nextSmsLogs)
    })
    return () => {
      active = false
    }
  }, [])

  const averageAttendance = students.length
    ? Math.round(students.reduce((sum, student) => sum + student.attendanceRate, 0) / students.length)
    : 0
  const deliveredSms = smsLogs.filter((log) => log.status === 'Delivered').length

  const stats = [
    { label: 'Total Students', value: String(students.length), hint: 'Enrolled across all grades', icon: 'school', tone: 'text-primary bg-primary/15' },
    { label: 'Classes', value: String(classes.length), hint: 'Active class streams in session', icon: 'meeting_room', tone: 'text-secondary bg-secondary-container/15' },
    { label: 'Average Attendance', value: `${averageAttendance}%`, hint: 'School-wide Term 4 rate', icon: 'calendar_check', tone: 'text-tertiary-fixed bg-tertiary-fixed/15' },
    { label: 'SMS Delivered', value: String(deliveredSms), hint: `${smsLogs.length} total messages sent`, icon: 'sms', tone: 'text-teal-soft bg-teal-soft/15' },
  ]

  return (
    <AdminLayout>
      <div className="flex flex-col gap-6 sm:gap-8">
        <PageHeader
          eyebrow="Term 4 · Administration"
          title="Admin Dashboard"
          subtitle={`Sawubona, ${user?.name ?? 'Principal'}. Here is ${SCHOOL_NAME}'s daily operational overview.`}
          action={
            <Link to="/admin/new-student" className="ub-pill-gold inline-flex min-h-[44px] items-center gap-2 px-5 text-sm">
              <span className="material-symbols-outlined text-[18px]">person_add</span>
              Admit Student
            </Link>
          }
        />

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="ub-card flex items-start justify-between gap-4 p-5">
              <div>
                <p className="ub-label-caps text-outline">{stat.label}</p>
                <p className="mt-2 text-3xl font-black text-on-surface">{stat.value}</p>
                <p className="mt-1 text-xs text-on-surface-variant">{stat.hint}</p>
              </div>
              <span className={clsx('flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl', stat.tone)}>
                <span className="material-symbols-outlined text-[24px]">{stat.icon}</span>
              </span>
            </div>
          ))}
        </section>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="ub-card rounded-2xl p-6 lg:col-span-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="ub-label-caps text-primary">Live Feed</p>
                <h3 className="mt-1 text-lg font-bold text-on-surface">Recent Activity</h3>
              </div>
              <Link to="/admin/audit" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
                Audit Log <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </Link>
            </div>
            <div className="mt-5 flex flex-col gap-3">
              {activity.slice(0, 6).map((item) => (
                <div key={item.id} className="flex items-start gap-3 rounded-xl bg-surface-container-low p-3">
                  <span className={clsx('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', TONE_STYLES[item.tone])}>
                    <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-on-surface">{item.title}</p>
                    <p className="text-xs text-on-surface-variant">{item.detail}</p>
                    <p className="mt-1 text-[11px] text-outline">{item.time}</p>
                  </div>
                </div>
              ))}
              {activity.length === 0 && (
                <EmptyState icon="history" title="No activity yet" description="School events will be logged here." />
              )}
            </div>
          </section>

          <section className="ub-card rounded-2xl p-6 lg:col-span-7">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="ub-label-caps text-primary">Student Register</p>
                <h3 className="mt-1 text-lg font-bold text-on-surface">Recent Students</h3>
              </div>
              <Link to="/admin/students" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
                Manage Students <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </Link>
            </div>
            {loading ? (
              <Loader label="Loading students…" />
            ) : students.length === 0 ? (
              <div className="mt-4">
                <EmptyState icon="group" title="No students registered" description="Admit your first learner to get started." />
              </div>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-outline-variant text-xs uppercase tracking-wide text-outline">
                      <th className="pb-3 pr-4 font-bold">Student</th>
                      <th className="pb-3 pr-4 font-bold">Grade</th>
                      <th className="pb-3 pr-4 font-bold">Attendance</th>
                      <th className="pb-3 pr-4 font-bold">Avg Mark</th>
                      <th className="pb-3 font-bold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {students.slice(0, 6).map((student) => (
                      <tr key={student.id}>
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-xs font-black text-primary">
                              {initials(student.name)}
                            </span>
                            <div>
                              <p className="font-semibold text-on-surface">{student.name}</p>
                              <p className="text-xs text-outline">{student.id}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 pr-4 text-on-surface-variant">{student.grade} · {student.className}</td>
                        <td className="py-3 pr-4 font-bold text-tertiary-fixed">{student.attendanceRate}%</td>
                        <td className="py-3 pr-4 font-bold text-primary">{student.avgMark}%</td>
                        <td className="py-3">
                          <span className={clsx(
                            'rounded-full px-3 py-1 text-xs font-bold capitalize',
                            student.status === 'present'
                              ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                              : student.status === 'late'
                                ? 'bg-secondary-container text-on-secondary'
                                : 'bg-error-container text-error',
                          )}>
                            {student.status}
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

        <section>
          <p className="ub-label-caps text-outline">Administrator Quick Actions</p>
          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {QUICK_ACTIONS.map((action) => (
              <Link
                key={action.to}
                to={action.to}
                className="ub-card group flex items-center gap-4 rounded-2xl p-5 transition-colors hover:border-primary"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-secondary-container/15 text-secondary">
                  <span className="material-symbols-outlined text-[24px]">{action.icon}</span>
                </span>
                <div className="min-w-0">
                  <p className="font-bold text-on-surface">{action.label}</p>
                  <p className="text-xs text-on-surface-variant">{action.detail}</p>
                </div>
                <span className="material-symbols-outlined ml-auto text-[18px] text-outline transition-transform group-hover:translate-x-1 group-hover:text-primary">
                  arrow_forward
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </AdminLayout>
  )
}
