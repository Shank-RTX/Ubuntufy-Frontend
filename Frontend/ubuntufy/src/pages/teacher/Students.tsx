import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import EmptyState from '../../components/common/EmptyState'
import Input from '../../components/common/Input'
import Loader from '../../components/common/Loader'
import PageHeader from '../../components/common/PageHeader'
import { useStudents } from '../../hooks/useStudents'
import { gradeLabel, initials } from '../../utils/formatDate'
import TeacherLayout from '../../layouts/TeacherLayout'

function gradeTone(score: number): string {
  if (score >= 80) return 'bg-tertiary-fixed text-on-tertiary-fixed'
  if (score >= 70) return 'bg-primary text-on-primary'
  if (score >= 50) return 'bg-teal-soft text-surface-lowest'
  return 'bg-error text-error-container'
}

function statusTone(status: string): string {
  if (status === 'present') return 'bg-tertiary-fixed text-on-tertiary-fixed'
  if (status === 'late') return 'bg-secondary-container text-on-secondary'
  return 'bg-error text-error-container'
}

export default function Students() {
  const { students, loading } = useStudents()
  const [search, setSearch] = useState('')
  const [grade, setGrade] = useState('all')

  const grades = useMemo(
    () => Array.from(new Set(students.map((student) => student.grade))).sort(),
    [students],
  )

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return students.filter((student) => {
      const matchesSearch = !term
        || student.name.toLowerCase().includes(term)
        || student.id.toLowerCase().includes(term)
        || student.className.toLowerCase().includes(term)
      const matchesGrade = grade === 'all' || student.grade === grade
      return matchesSearch && matchesGrade
    })
  }, [students, search, grade])

  return (
    <TeacherLayout>
      <div className="flex flex-col gap-6">
        <PageHeader
          eyebrow="Learner Directory"
          title="My Learners"
          subtitle="View learner profiles, academic progress and parent contact details for your classes."
          action={
            <Link
              to="/teacher/marks/new"
              className="ub-pill-gold inline-flex min-h-[48px] items-center gap-2 px-6 text-sm font-bold"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">star</span>
              Capture Mark
            </Link>
          }
        />

        <div className="ub-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="w-full sm:max-w-sm">
            <Input
              aria-label="Search learners"
              icon="search"
              placeholder="Name, student ID or class…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by grade"
              value={grade}
              onChange={(event) => setGrade(event.target.value)}
              className="ub-input sm:w-48"
            >
              <option value="all">All Grades</option>
              {grades.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
            <span className="rounded-full bg-surface-container px-4 py-2 text-xs font-bold text-primary">
              {filtered.length} of {students.length} learners
            </span>
          </div>
        </div>

        {loading ? (
          <Loader label="Loading learners…" />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon="person_search"
            title="No learners found"
            description="Try a different name, student ID or grade filter."
          />
        ) : (
          <div className="ub-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead>
                  <tr className="border-b border-outline-variant bg-surface-lowest text-xs font-bold uppercase tracking-wider text-outline">
                    <th className="px-5 py-4">Learner</th>
                    <th className="px-5 py-4">Student ID</th>
                    <th className="px-5 py-4">Grade</th>
                    <th className="px-5 py-4">Attendance</th>
                    <th className="px-5 py-4">Recent Mark</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((student) => (
                    <tr key={student.id} className="border-b border-outline-variant/60 last:border-0 hover:bg-surface-container/40">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-on-surface"
                            style={{ backgroundColor: student.colour }}
                          >
                            {initials(student.name)}
                          </span>
                          <div>
                            <p className="font-bold text-on-surface">{student.name}</p>
                            <p className="text-xs text-outline">{student.className} · {student.lastActive}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 font-mono text-xs text-on-surface-variant">{student.id}</td>
                      <td className="px-5 py-4">
                        <span className="rounded-full bg-primary/15 px-3 py-1 text-xs font-bold text-primary">
                          {student.grade}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-16 overflow-hidden rounded-full bg-surface-container">
                            <div className="h-full rounded-full bg-tertiary-fixed" style={{ width: `${student.attendanceRate}%` }} />
                          </div>
                          <span className="text-xs font-bold text-on-surface">{student.attendanceRate}%</span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-bold ${gradeTone(student.recentMark)}`}>
                          {student.recentMark}% · {gradeLabel(student.recentMark)}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${statusTone(student.status)}`}>
                          {student.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/teacher/students/${student.id}`}
                            className="ub-pill-outline inline-flex min-h-[40px] items-center gap-1 px-3 text-xs font-bold"
                          >
                            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">person</span>
                            Profile
                          </Link>
                          <Link
                            to={`/teacher/marks/new?studentId=${student.id}`}
                            className="ub-pill-gold inline-flex min-h-[40px] items-center gap-1 px-3 text-xs font-bold"
                          >
                            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">add</span>
                            Record Mark
                          </Link>
                        </div>
                      </td>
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
