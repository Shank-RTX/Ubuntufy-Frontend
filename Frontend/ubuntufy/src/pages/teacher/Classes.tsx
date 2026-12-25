import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { notificationApi } from '../../api/notificationApi'
import EmptyState from '../../components/common/EmptyState'
import Loader from '../../components/common/Loader'
import PageHeader from '../../components/common/PageHeader'
import TeacherLayout from '../../layouts/TeacherLayout'
import type { SchoolClass } from '../../types/api.types'

function statusTone(status: SchoolClass['status']): string {
  if (status === 'Completed') return 'bg-tertiary-fixed text-on-tertiary-fixed'
  if (status === 'In Progress') return 'bg-secondary-container text-on-secondary'
  return 'bg-primary/15 text-primary'
}

export default function Classes() {
  const [classes, setClasses] = useState<SchoolClass[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    void notificationApi.listClasses().then((items) => {
      if (!active) return
      setClasses(items)
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [])

  return (
    <TeacherLayout>
      <div className="flex flex-col gap-6">
        <PageHeader
          eyebrow="My Teaching"
          title="Classes"
          subtitle="See your assigned classes, key performance indicators and quick actions for attendance and marks."
        />

        {loading ? (
          <Loader label="Loading classes…" />
        ) : classes.length === 0 ? (
          <EmptyState
            icon="school"
            title="No classes assigned"
            description="Your classes will appear here once they are allocated."
          />
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {classes.map((schoolClass) => (
              <article key={schoolClass.id} className="ub-card flex flex-col gap-5 p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl font-bold text-on-surface">{schoolClass.name}</h2>
                      <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusTone(schoolClass.status)}`}>
                        {schoolClass.status}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-on-surface-variant">
                      {schoolClass.grade} · Stream {schoolClass.stream}
                    </p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 text-primary">
                    <span className="material-symbols-outlined text-[24px]" aria-hidden="true">groups</span>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-outline-variant bg-surface-container-low p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-outline">Period</p>
                    <p className="mt-1 font-semibold text-on-surface">{schoolClass.period}</p>
                  </div>
                  <div className="rounded-xl border border-outline-variant bg-surface-container-low p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-outline">Room</p>
                    <p className="mt-1 font-semibold text-on-surface">{schoolClass.room}</p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <p className="ub-label-caps text-outline">Learners</p>
                    <p className="mt-2 text-2xl font-bold text-on-surface">{schoolClass.students}</p>
                  </div>
                  <div>
                    <p className="ub-label-caps text-tertiary-fixed">Attendance</p>
                    <p className="mt-2 text-2xl font-bold text-tertiary-fixed">{schoolClass.attendanceRate}%</p>
                  </div>
                  <div>
                    <p className="ub-label-caps text-secondary">Avg Mark</p>
                    <p className="mt-2 text-2xl font-bold text-secondary">{schoolClass.averageMark}%</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 border-t border-outline-variant pt-4">
                  <Link
                    to="/teacher/attendance"
                    className="ub-pill-outline inline-flex min-h-[44px] items-center gap-2 px-4 text-sm font-bold"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">calendar_month</span>
                    Take Attendance
                  </Link>
                  <Link
                    to="/teacher/marks"
                    className="ub-pill-gold inline-flex min-h-[44px] items-center gap-2 px-4 text-sm font-bold"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">grade</span>
                    View Marks
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </TeacherLayout>
  )
}
