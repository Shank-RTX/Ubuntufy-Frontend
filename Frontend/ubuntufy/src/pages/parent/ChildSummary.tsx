import { Link } from 'react-router-dom'
import { clsx } from 'clsx'
import EmptyState from '../../components/common/EmptyState'
import Loader from '../../components/common/Loader'
import PageHeader from '../../components/common/PageHeader'
import { useAuth } from '../../hooks/useAuth'
import { useMarks } from '../../hooks/useMarks'
import { useNotes } from '../../hooks/useNotes'
import { useStudents } from '../../hooks/useStudents'
import ParentLayout from '../../layouts/ParentLayout'
import { SCHOOL_NAME, SCHOOL_CIRCUIT } from '../../utils/constants'
import { gradeLabel, initials } from '../../utils/formatDate'

function GradePill({ score }: { score: number }) {
  const tone = score >= 80
    ? 'bg-tertiary-fixed text-on-tertiary-fixed'
    : score >= 50
      ? 'bg-primary/20 text-primary'
      : 'bg-error-container text-error'
  return <span className={clsx('rounded-full px-3 py-1 text-xs font-bold', tone)}>{gradeLabel(score)}</span>
}

export default function ChildSummary() {
  const { user } = useAuth()
  const childId = user?.childIds?.[0] ?? 'STU-88291'
  const { students, loading: loadingStudents } = useStudents()
  const { marks, loading: loadingMarks } = useMarks()
  const { notes, loading: loadingNotes } = useNotes()

  const child = students.find((student) => student.id === childId) ?? students[0]
  const childMarks = marks.filter((mark) => mark.studentId === childId)
  const childNotes = notes.filter((note) => note.studentId === childId || note.className === child?.className)
  const averageMark = childMarks.length
    ? Math.round(childMarks.reduce((sum, mark) => sum + mark.score, 0) / childMarks.length)
    : child?.avgMark ?? 0

  return (
    <ParentLayout>
      <div className="flex flex-col gap-6 sm:gap-8">
        <PageHeader
          eyebrow="Read-only overview"
          title="Child Summary"
          subtitle="Your child's profile, attendance record, assessment results and teacher feedback for Term 4."
          action={
            <Link to="/parent" className="ub-pill-outline inline-flex min-h-[44px] items-center gap-2 px-5 text-sm">
              <span className="material-symbols-outlined text-[18px]">arrow_back</span>
              Back to Dashboard
            </Link>
          }
        />

        {loadingStudents && !child ? (
          <Loader label="Loading profile…" />
        ) : !child ? (
          <EmptyState icon="person_off" title="No learner linked" description="Contact the school office to link a learner to your account." />
        ) : (
          <>
            <section className="ub-card rounded-2xl p-6 sm:p-8">
              <div className="flex flex-col gap-6 md:flex-row md:items-center">
                <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-secondary-container text-4xl font-black text-on-secondary">
                  {initials(child.name)}
                </div>
                <div className="flex-1">
                  <p className="ub-label-caps text-secondary">Learner Profile · {child.id}</p>
                  <h2 className="mt-1 text-2xl font-bold text-on-surface">{child.name}</h2>
                  <p className="text-sm text-on-surface-variant">{child.grade} · {child.className} · {SCHOOL_NAME}</p>
                  <div className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-xl bg-surface-container-low p-3">
                      <p className="text-xs text-outline">Attendance Rate</p>
                      <p className="mt-1 text-lg font-black text-tertiary-fixed">{child.attendanceRate}%</p>
                    </div>
                    <div className="rounded-xl bg-surface-container-low p-3">
                      <p className="text-xs text-outline">Average Mark</p>
                      <p className="mt-1 text-lg font-black text-primary">{averageMark}%</p>
                    </div>
                    <div className="rounded-xl bg-surface-container-low p-3">
                      <p className="text-xs text-outline">Latest Mark</p>
                      <p className="mt-1 text-lg font-black text-secondary">{child.recentMark}%</p>
                    </div>
                    <div className="rounded-xl bg-surface-container-low p-3">
                      <p className="text-xs text-outline">Today's Status</p>
                      <p className="mt-1 text-lg font-black capitalize text-on-surface">{child.status}</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <section className="ub-card rounded-2xl p-6">
                <p className="ub-label-caps text-primary">Contact Information</p>
                <h3 className="mt-1 text-lg font-bold text-on-surface">Parent & Guardian Details</h3>
                <div className="mt-5 flex flex-col gap-4">
                  {[
                    { icon: 'person', label: 'Parent / Guardian', value: child.parentName },
                    { icon: 'call', label: 'Contact Number', value: child.phone },
                    { icon: 'mail', label: 'Email Address', value: child.email },
                    { icon: 'school', label: 'School', value: `${SCHOOL_NAME} · ${SCHOOL_CIRCUIT}` },
                    { icon: 'badge', label: 'Learner ID', value: child.id },
                    { icon: 'schedule', label: 'Last Active', value: child.lastActive },
                  ].map((row) => (
                    <div key={row.label} className="flex items-center gap-3 border-b border-outline-variant pb-3 last:border-0 last:pb-0">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                        <span className="material-symbols-outlined text-[20px]">{row.icon}</span>
                      </span>
                      <div>
                        <p className="text-xs text-outline">{row.label}</p>
                        <p className="text-sm font-semibold text-on-surface">{row.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="ub-card rounded-2xl p-6">
                <p className="ub-label-caps text-primary">Term 4</p>
                <h3 className="mt-1 text-lg font-bold text-on-surface">Attendance by Term</h3>
                <p className="mt-1 text-sm text-on-surface-variant">Overall attendance rate: {child.attendanceRate}%</p>
                <div className="mt-5 flex flex-col gap-4">
                  {(child.termAttendance ?? []).map((rate, index) => (
                    <div key={`term-${index + 1}`}>
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-semibold text-on-surface-variant">Term {index + 1}</span>
                        <span className="font-black text-tertiary-fixed">{rate}%</span>
                      </div>
                      <div className="mt-2 h-3 overflow-hidden rounded-full bg-surface-container">
                        <div className="h-full rounded-full bg-tertiary-fixed" style={{ width: `${Math.min(100, rate)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
                <p className="mt-6 rounded-xl bg-surface-container-low p-3 text-xs text-on-surface-variant">
                  Records are maintained by the school attendance register. Contact the class teacher to request corrections.
                </p>
              </section>
            </div>

            <section className="ub-card rounded-2xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="ub-label-caps text-primary">Term 4 Assessments</p>
                  <h3 className="mt-1 text-lg font-bold text-on-surface">All Marks</h3>
                </div>
                <Link to="/parent/marks" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
                  Detailed Marks <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </Link>
              </div>
              {loadingMarks ? (
                <Loader label="Loading marks…" />
              ) : childMarks.length === 0 ? (
                <div className="mt-4">
                  <EmptyState icon="star" title="No marks recorded" description="Teacher-assessed results will appear here." />
                </div>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[520px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-outline-variant text-xs uppercase tracking-wide text-outline">
                        <th className="pb-3 pr-4 font-bold">Subject</th>
                        <th className="pb-3 pr-4 font-bold">Assessment</th>
                        <th className="pb-3 pr-4 font-bold">Term</th>
                        <th className="pb-3 pr-4 font-bold">Date Shared</th>
                        <th className="pb-3 pr-4 font-bold">Score</th>
                        <th className="pb-3 font-bold">Grade</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {childMarks.map((mark) => (
                        <tr key={mark.id}>
                          <td className="py-3 pr-4 font-semibold text-on-surface">{mark.subject}</td>
                          <td className="py-3 pr-4 text-on-surface-variant">{mark.type}</td>
                          <td className="py-3 pr-4 text-on-surface-variant">{mark.term}</td>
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

            <section className="ub-card rounded-2xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="ub-label-caps text-primary">Teacher Feedback</p>
                  <h3 className="mt-1 text-lg font-bold text-on-surface">Notes About {child.name.split(' ')[0]}</h3>
                </div>
                <Link to="/parent/notes" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
                  All Notes <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </Link>
              </div>
              {loadingNotes ? (
                <Loader label="Loading notes…" />
              ) : childNotes.length === 0 ? (
                <div className="mt-4">
                  <EmptyState icon="note" title="No notes yet" description="Notes shared by teachers will appear here." />
                </div>
              ) : (
                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                  {childNotes.map((note) => (
                    <article key={note.id} className="rounded-xl border border-outline-variant bg-surface-container-low p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-full bg-primary/20 px-3 py-1 text-xs font-bold text-primary">{note.category}</span>
                        <span className="text-xs text-outline">{note.date}</span>
                      </div>
                      <h4 className="mt-2 font-bold text-on-surface">{note.title}</h4>
                      <p className="mt-1 text-sm text-on-surface-variant">{note.body}</p>
                      <p className="mt-3 text-xs text-outline">{note.author} · {note.className}</p>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </ParentLayout>
  )
}
