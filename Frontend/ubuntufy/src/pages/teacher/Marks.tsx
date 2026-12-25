import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import EmptyState from '../../components/common/EmptyState'
import Loader from '../../components/common/Loader'
import PageHeader from '../../components/common/PageHeader'
import { useMarks } from '../../hooks/useMarks'
import TeacherLayout from '../../layouts/TeacherLayout'
import { gradeLabel } from '../../utils/formatDate'

function scoreTone(score: number): string {
  if (score >= 80) return 'bg-tertiary-fixed text-on-tertiary-fixed'
  if (score >= 70) return 'bg-primary text-on-primary'
  if (score >= 50) return 'bg-teal-soft text-surface-lowest'
  return 'bg-error text-error-container'
}

export default function Marks() {
  const { marks, loading } = useMarks()
  const [studentFilter, setStudentFilter] = useState('all')
  const [subjectFilter, setSubjectFilter] = useState('all')

  const students = useMemo(
    () => Array.from(new Map(marks.map((mark) => [mark.studentId, mark.studentName])).entries()),
    [marks],
  )

  const subjects = useMemo(
    () => Array.from(new Set(marks.map((mark) => mark.subject))).sort(),
    [marks],
  )

  const filtered = useMemo(() => marks.filter((mark) => {
    const matchesStudent = studentFilter === 'all' || mark.studentId === studentFilter
    const matchesSubject = subjectFilter === 'all' || mark.subject === subjectFilter
    return matchesStudent && matchesSubject
  }), [marks, studentFilter, subjectFilter])

  return (
    <TeacherLayout>
      <div className="flex flex-col gap-6">
        <PageHeader
          eyebrow="Assessment Records"
          title="Marks"
          subtitle="Review captured marks, filter by learner or subject, and record new assessments."
          action={
            <Link
              to="/teacher/marks/new"
              className="ub-pill-gold inline-flex min-h-[48px] items-center gap-2 px-6 text-sm font-bold"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
              Capture Mark
            </Link>
          }
        />

        <div className="ub-card flex flex-col gap-3 p-4 sm:flex-row sm:items-end sm:justify-between sm:p-5">
          <div className="grid w-full gap-3 sm:max-w-2xl sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-bold text-on-surface">Learner</span>
              <select
                value={studentFilter}
                onChange={(event) => setStudentFilter(event.target.value)}
                className="ub-input"
              >
                <option value="all">All learners</option>
                {students.map(([id, name]) => (
                  <option key={id} value={id}>{name}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-bold text-on-surface">Subject</span>
              <select
                value={subjectFilter}
                onChange={(event) => setSubjectFilter(event.target.value)}
                className="ub-input"
              >
                <option value="all">All subjects</option>
                {subjects.map((subject) => (
                  <option key={subject} value={subject}>{subject}</option>
                ))}
              </select>
            </label>
          </div>
          <span className="rounded-full bg-surface-container px-4 py-2 text-xs font-bold text-primary">
            {filtered.length} of {marks.length} marks
          </span>
        </div>

        {loading ? (
          <Loader label="Loading marks…" />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon="assignment"
            title="No marks found"
            description="Try a different filter, or capture a new mark for a learner."
            action={
              <Link to="/teacher/marks/new" className="ub-pill-gold inline-flex min-h-[44px] items-center gap-2 px-5 text-sm font-bold">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
                Capture Mark
              </Link>
            }
          />
        ) : (
          <div className="ub-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px] text-left text-sm">
                <thead>
                  <tr className="border-b border-outline-variant bg-surface-lowest text-xs font-bold uppercase tracking-wider text-outline">
                    <th className="px-5 py-4">Learner</th>
                    <th className="px-5 py-4">Subject</th>
                    <th className="px-5 py-4">Assessment</th>
                    <th className="px-5 py-4">Score</th>
                    <th className="px-5 py-4">Term</th>
                    <th className="px-5 py-4">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((mark) => (
                    <tr key={mark.id} className="border-b border-outline-variant/60 last:border-0 hover:bg-surface-container/40">
                      <td className="px-5 py-4">
                        <p className="font-bold text-on-surface">{mark.studentName}</p>
                        <p className="text-xs text-outline">{mark.studentId}</p>
                      </td>
                      <td className="px-5 py-4 text-on-surface-variant">{mark.subject}</td>
                      <td className="px-5 py-4">
                        <span className="rounded-full bg-surface-container px-3 py-1 text-xs font-bold text-primary">
                          {mark.type}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-on-surface">{mark.score}%</span>
                          <span className={`rounded-full px-3 py-1 text-xs font-bold ${scoreTone(mark.score)}`}>
                            {gradeLabel(mark.score)}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-on-surface-variant">{mark.term}</td>
                      <td className="px-5 py-4 text-on-surface-variant">{mark.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </TeacherLayout>
  )
}
