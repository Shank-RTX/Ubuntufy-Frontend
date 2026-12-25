import { clsx } from 'clsx'
import EmptyState from '../../components/common/EmptyState'
import Loader from '../../components/common/Loader'
import PageHeader from '../../components/common/PageHeader'
import { useAttendance } from '../../hooks/useAttendance'
import { useAuth } from '../../hooks/useAuth'
import { useStudents } from '../../hooks/useStudents'
import ParentLayout from '../../layouts/ParentLayout'
import type { AttendanceStatus } from '../../types/attendance.types'

const STATUS_STYLES: Record<AttendanceStatus, string> = {
  present: 'bg-tertiary-fixed text-on-tertiary-fixed',
  late: 'bg-secondary-container text-on-secondary',
  absent: 'bg-error-container text-error',
  unmarked: 'bg-surface-container text-on-surface-variant',
}

const STATUS_ICONS: Record<AttendanceStatus, string> = {
  present: 'check_circle',
  late: 'schedule',
  absent: 'cancel',
  unmarked: 'help',
}

function StatusPill({ status }: { status: AttendanceStatus }) {
  return (
    <span className={clsx('inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold capitalize', STATUS_STYLES[status])}>
      <span className="material-symbols-outlined text-[16px]">{STATUS_ICONS[status]}</span>
      {status}
    </span>
  )
}

export default function Attendance() {
  const { user } = useAuth()
  const childId = user?.childIds?.[0] ?? 'STU-88291'
  const { students, loading: loadingStudents } = useStudents()
  const { registers, loading: loadingRegisters } = useAttendance()

  const child = students.find((student) => student.id === childId) ?? students[0]
  const entries = registers.flatMap((register) =>
    register.entries
      .filter((entry) => entry.studentId === childId)
      .map((entry) => ({ ...entry, className: register.className, date: register.date, submitted: register.submitted })),
  )
  const registerStatus = entries.find((entry) => entry.status !== 'unmarked')?.status
  const todayStatus: AttendanceStatus = child?.status ?? registerStatus ?? 'unmarked'
  const attendanceRate = child?.attendanceRate ?? 0

  return (
    <ParentLayout>
      <div className="flex flex-col gap-6 sm:gap-8">
        <PageHeader
          eyebrow="Read-only register"
          title="Attendance Record"
          subtitle={child ? `Term 4 attendance summary for ${child.name} · ${child.className}.` : 'Term 4 attendance summary.'}
        />

        {loadingStudents && !child ? (
          <Loader label="Loading attendance…" />
        ) : !child ? (
          <EmptyState icon="person_off" title="No learner linked" description="Contact the school office to link a learner to your account." />
        ) : (
          <>
            <section className="ub-card rounded-2xl p-6 sm:p-8">
              <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                <div className="flex items-center gap-5">
                  <span className={clsx('flex h-16 w-16 items-center justify-center rounded-2xl', STATUS_STYLES[todayStatus])}>
                    <span className="material-symbols-outlined text-[32px]">{STATUS_ICONS[todayStatus]}</span>
                  </span>
                  <div>
                    <p className="ub-label-caps text-primary">Today's Register</p>
                    <h2 className="mt-1 text-2xl font-bold text-on-surface capitalize">{todayStatus}</h2>
                    <p className="text-sm text-on-surface-variant">{child.name} · {child.className}</p>
                  </div>
                </div>
                <div className="flex flex-col gap-1 md:items-end">
                  <p className="ub-label-caps text-outline">Term Attendance Rate</p>
                  <p className="text-4xl font-black text-tertiary-fixed">{attendanceRate}%</p>
                  <p className="text-xs text-on-surface-variant">Above the 90% school target</p>
                </div>
              </div>
              <div className="mt-6 h-3 w-full overflow-hidden rounded-full bg-surface-container">
                <div
                  className="h-full rounded-full bg-tertiary-fixed transition-all"
                  style={{ width: `${Math.min(100, Math.max(0, attendanceRate))}%` }}
                />
              </div>
            </section>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <section className="ub-card rounded-2xl p-6">
                <p className="ub-label-caps text-primary">2026</p>
                <h3 className="mt-1 text-lg font-bold text-on-surface">Attendance by Term</h3>
                <div className="mt-5 flex flex-col gap-5">
                  {(child.termAttendance ?? []).map((rate, index) => (
                    <div key={`term-${index + 1}`}>
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-semibold text-on-surface-variant">Term {index + 1}</span>
                        <span className="font-black text-primary">{rate}%</span>
                      </div>
                      <div className="mt-2 h-3 overflow-hidden rounded-full bg-surface-container">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, rate)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="ub-card rounded-2xl p-6">
                <p className="ub-label-caps text-primary">Register Summary</p>
                <h3 className="mt-1 text-lg font-bold text-on-surface">Term 4 Standing</h3>
                <div className="mt-5 flex flex-col gap-3">
                  <div className="flex items-center justify-between rounded-xl bg-surface-container-low p-4">
                    <span className="flex items-center gap-2 text-sm font-semibold text-on-surface-variant">
                      <span className="material-symbols-outlined text-[20px] text-tertiary-fixed">check_circle</span>
                      Current status
                    </span>
                    <StatusPill status={todayStatus} />
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-surface-container-low p-4">
                    <span className="flex items-center gap-2 text-sm font-semibold text-on-surface-variant">
                      <span className="material-symbols-outlined text-[20px] text-primary">calendar_month</span>
                      Term
                    </span>
                    <span className="text-sm font-bold text-on-surface">Term 4 · 2026</span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-surface-container-low p-4">
                    <span className="flex items-center gap-2 text-sm font-semibold text-on-surface-variant">
                      <span className="material-symbols-outlined text-[20px] text-secondary">person</span>
                      Learner ID
                    </span>
                    <span className="text-sm font-bold text-on-surface">{child.id}</span>
                  </div>
                </div>
                <p className="mt-6 rounded-xl bg-surface-container-low p-3 text-xs text-on-surface-variant">
                  Attendance records are supplied by the school attendance register. Contact the class teacher for corrections.
                </p>
              </section>
            </div>

            <section className="ub-card rounded-2xl p-6">
              <p className="ub-label-caps text-primary">Class Registers</p>
              <h3 className="mt-1 text-lg font-bold text-on-surface">Recent Register Entries</h3>
              {loadingRegisters ? (
                <Loader label="Loading registers…" />
              ) : entries.length === 0 ? (
                <div className="mt-4">
                  <EmptyState icon="calendar_check" title="No register entries" description="Attendance entries for this learner will appear here." />
                </div>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[520px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-outline-variant text-xs uppercase tracking-wide text-outline">
                        <th className="pb-3 pr-4 font-bold">Date</th>
                        <th className="pb-3 pr-4 font-bold">Class Register</th>
                        <th className="pb-3 pr-4 font-bold">Status</th>
                        <th className="pb-3 font-bold">Register</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {entries.map((entry, index) => (
                        <tr key={`${entry.className}-${index}`}>
                          <td className="py-3 pr-4 text-on-surface-variant">{entry.date}</td>
                          <td className="py-3 pr-4 font-semibold text-on-surface">{entry.className}</td>
                          <td className="py-3 pr-4"><StatusPill status={entry.status} /></td>
                          <td className="py-3 text-xs text-outline">{entry.submitted ? 'Finalised' : 'Draft'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </ParentLayout>
  )
}
