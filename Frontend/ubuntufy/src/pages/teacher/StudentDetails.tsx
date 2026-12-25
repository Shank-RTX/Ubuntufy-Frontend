import { Link, useParams } from 'react-router-dom'
import EmptyState from '../../components/common/EmptyState'
import Loader from '../../components/common/Loader'
import PageHeader from '../../components/common/PageHeader'
import { useMarks } from '../../hooks/useMarks'
import { useNotes } from '../../hooks/useNotes'
import { useStudents } from '../../hooks/useStudents'
import { gradeLabel, initials } from '../../utils/formatDate'
import TeacherLayout from '../../layouts/TeacherLayout'

const TERM_LABELS = ['Term 1', 'Term 2', 'Term 3', 'Term 4']

function gradeTone(score: number): string {
  if (score >= 80) return 'bg-tertiary-fixed text-on-tertiary-fixed'
  if (score >= 70) return 'bg-primary text-on-primary'
  if (score >= 50) return 'bg-teal-soft text-surface-lowest'
  return 'bg-error text-error-container'
}

export default function StudentDetails() {
  const { id } = useParams<{ id: string }>()
  const { students, loading: studentsLoading } = useStudents()
  const { marks, loading: marksLoading } = useMarks()
  const { notes, loading: notesLoading } = useNotes()

  if (studentsLoading || marksLoading || notesLoading) {
    return <TeacherLayout><Loader label="Loading learner profile…" /></TeacherLayout>
  }

  const student = students.find((item) => item.id === id)

  if (!student) {
    return (
      <TeacherLayout>
        <div className="flex flex-col gap-6">
          <PageHeader title="Learner Not Found" eyebrow="Learner Profile" />
          <EmptyState
            icon="person_off"
            title="Learner not found"
            description="This learner may have been removed or the link is incorrect."
            action={
              <Link to="/teacher/students" className="ub-pill-gold inline-flex min-h-[48px] items-center px-6 text-sm font-bold">
                Back to Learners
              </Link>
            }
          />
        </div>
      </TeacherLayout>
    )
  }

  const studentMarks = marks.filter((mark) => mark.studentId === student.id)
  const studentNotes = notes.filter((note) => note.studentId === student.id)

  return (
    <TeacherLayout>
      <div className="flex flex-col gap-6">
        <PageHeader
          eyebrow="Learner Profile"
          title={student.name}
          subtitle={`${student.id} · ${student.grade} · ${student.className}`}
          action={
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to="/teacher/students"
                className="ub-pill-outline inline-flex min-h-[48px] items-center gap-2 px-5 text-sm font-bold"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span>
                Back to Learners
              </Link>
              <Link
                to={`/teacher/marks/new?studentId=${student.id}`}
                className="ub-pill-gold inline-flex min-h-[48px] items-center gap-2 px-5 text-sm font-bold"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">star</span>
                Record Mark
              </Link>
            </div>
          }
        />

        <section className="ub-card p-5 sm:p-6">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4">
              <span
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-xl font-bold text-on-surface"
                style={{ backgroundColor: student.colour }}
              >
                {initials(student.name)}
              </span>
              <div>
                <h2 className="text-xl font-bold text-on-surface">{student.name}</h2>
                <p className="text-sm text-on-surface-variant">{student.className} · Last active {student.lastActive}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <span className="rounded-full bg-primary/15 px-3 py-1 text-xs font-bold text-primary">{student.grade}</span>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${student.status === 'present' ? 'bg-tertiary-fixed text-on-tertiary-fixed' : student.status === 'late' ? 'bg-secondary-container text-on-secondary' : 'bg-error text-error-container'}`}>
                    {student.status} today
                  </span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-surface-lowest px-4 py-3">
                <p className="text-xs text-outline">Attendance Rate</p>
                <p className="mt-1 text-2xl font-bold text-tertiary-fixed">{student.attendanceRate}%</p>
              </div>
              <div className="rounded-xl bg-surface-lowest px-4 py-3">
                <p className="text-xs text-outline">Average Mark</p>
                <p className="mt-1 text-2xl font-bold text-primary">{student.avgMark}%</p>
              </div>
              <div className="rounded-xl bg-surface-lowest px-4 py-3">
                <p className="text-xs text-outline">Recent Mark</p>
                <p className="mt-1 text-2xl font-bold text-secondary">{student.recentMark}%</p>
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 border-t border-outline-variant pt-5 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-xl bg-surface-lowest p-3.5">
              <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">person</span>
              <div>
                <p className="text-xs text-outline">Parent / Guardian</p>
                <p className="text-sm font-bold text-on-surface">{student.parentName}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-surface-lowest p-3.5">
              <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">call</span>
              <div>
                <p className="text-xs text-outline">Mobile</p>
                <p className="text-sm font-bold text-on-surface">{student.phone}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-surface-lowest p-3.5">
              <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">mail</span>
              <div className="min-w-0">
                <p className="text-xs text-outline">Email</p>
                <p className="truncate text-sm font-bold text-on-surface">{student.email}</p>
              </div>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <section className="ub-card p-5 sm:p-6">
            <h2 className="text-lg font-bold text-on-surface">Term Attendance</h2>
            <p className="mb-5 text-sm text-on-surface-variant">Attendance rate across academic terms</p>
            <div className="flex flex-col gap-4">
              {student.termAttendance.map((value, index) => (
                <div key={TERM_LABELS[index] ?? `Term ${index + 1}`}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="font-bold text-on-surface">{TERM_LABELS[index] ?? `Term ${index + 1}`}</span>
                    <span className="font-bold text-primary">{value > 0 ? `${value}%` : 'In progress'}</span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-surface-container">
                    <div className="h-full rounded-full bg-tertiary-fixed" style={{ width: `${value}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="ub-card p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-on-surface">Notes &amp; Observations</h2>
                <p className="text-sm text-on-surface-variant">Targeted feedback shared with the guardian</p>
              </div>
              <Link
                to="/teacher/notes/new"
                className="ub-pill-outline inline-flex min-h-[40px] items-center gap-1 px-3 text-xs font-bold"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">note_add</span>
                New Note
              </Link>
            </div>
            {studentNotes.length === 0 ? (
              <EmptyState icon="note" title="No notes yet" description="Share an observation for this learner and their guardian." />
            ) : (
              <div className="flex flex-col gap-3">
                {studentNotes.map((note) => (
                  <div key={note.id} className="rounded-xl bg-surface-lowest p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-teal-soft/15 px-3 py-1 text-xs font-bold text-teal-soft">
                        {note.category}
                      </span>
                      <span className="text-xs text-outline">{note.date} · {note.author}</span>
                    </div>
                    <p className="mt-2 font-bold text-on-surface">{note.title}</p>
                    <p className="mt-1 text-sm text-on-surface-variant">{note.body}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <section className="ub-card overflow-hidden">
          <div className="flex items-center justify-between gap-2 px-5 py-4 sm:px-6">
            <div>
              <h2 className="text-lg font-bold text-on-surface">Assessment Marks</h2>
              <p className="text-sm text-on-surface-variant">{studentMarks.length} captured results for {student.name}</p>
            </div>
            <span className="rounded-full bg-surface-container px-3 py-1 text-xs font-bold text-primary">{student.avgMark}% average</span>
          </div>
          {studentMarks.length === 0 ? (
            <div className="px-5 pb-5 sm:px-6">
              <EmptyState icon="star" title="No marks captured" description="Record the learner’s first assessment mark." />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead>
                  <tr className="border-y border-outline-variant bg-surface-lowest text-xs font-bold uppercase tracking-wider text-outline">
                    <th className="px-5 py-3.5">Subject</th>
                    <th className="px-5 py-3.5">Assessment</th>
                    <th className="px-5 py-3.5">Term</th>
                    <th className="px-5 py-3.5">Date</th>
                    <th className="px-5 py-3.5 text-right">Score</th>
                  </tr>
                </thead>
                <tbody>
                  {studentMarks.map((mark) => (
                    <tr key={mark.id} className="border-b border-outline-variant/60 last:border-0">
                      <td className="px-5 py-3.5 font-bold text-on-surface">{mark.subject}</td>
                      <td className="px-5 py-3.5 text-on-surface-variant">{mark.type}</td>
                      <td className="px-5 py-3.5 text-on-surface-variant">{mark.term}</td>
                      <td className="px-5 py-3.5 text-on-surface-variant">{mark.date}</td>
                      <td className="px-5 py-3.5 text-right">
                        <span className={`rounded-full px-3 py-1 text-xs font-bold ${gradeTone(mark.score)}`}>
                          {mark.score}% · {gradeLabel(mark.score)}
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
    </TeacherLayout>
  )
}
