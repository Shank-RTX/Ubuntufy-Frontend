import { useState } from 'react'
import { Link } from 'react-router-dom'
import { clsx } from 'clsx'
import EmptyState from '../../components/common/EmptyState'
import Input from '../../components/common/Input'
import Loader from '../../components/common/Loader'
import PageHeader from '../../components/common/PageHeader'
import { useStudents } from '../../hooks/useStudents'
import AdminLayout from '../../layouts/AdminLayout'
import { initials } from '../../utils/formatDate'

export default function ManageStudents() {
  const { students, loading } = useStudents()
  const [query, setQuery] = useState('')
  const [grade, setGrade] = useState('All')

  const grades = ['All', ...Array.from(new Set(students.map((student) => student.grade))).sort()]
  const filtered = students.filter((student) => {
    const matchesGrade = grade === 'All' || student.grade === grade
    const needle = query.trim().toLowerCase()
    const matchesQuery = !needle
      || student.name.toLowerCase().includes(needle)
      || student.id.toLowerCase().includes(needle)
      || student.parentName.toLowerCase().includes(needle)
      || student.className.toLowerCase().includes(needle)
    return matchesGrade && matchesQuery
  })

  return (
    <AdminLayout>
      <div className="flex flex-col gap-6 sm:gap-8">
        <PageHeader
          eyebrow="School Administration"
          title="Students"
          subtitle="Manage student records, guardian contacts and enrolments across grades."
          action={
            <Link to="/admin/new-student" className="ub-pill-gold inline-flex min-h-[44px] items-center gap-2 px-5 text-sm">
              <span className="material-symbols-outlined text-[18px]">person_add</span>
              Admit Student
            </Link>
          }
        />

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="ub-card p-5">
            <p className="ub-label-caps text-outline">Total Students</p>
            <p className="mt-2 text-3xl font-black text-on-surface">{students.length}</p>
            <p className="mt-1 text-xs text-on-surface-variant">Records in the school register</p>
          </div>
          <div className="ub-card p-5">
            <p className="ub-label-caps text-outline">Grade Streams</p>
            <p className="mt-2 text-3xl font-black text-primary">{grades.length - 1}</p>
            <p className="mt-1 text-xs text-on-surface-variant">Grades represented</p>
          </div>
          <div className="ub-card p-5">
            <p className="ub-label-caps text-outline">Matching Records</p>
            <p className="mt-2 text-3xl font-black text-tertiary-fixed">{filtered.length}</p>
            <p className="mt-1 text-xs text-on-surface-variant">Shown in the table below</p>
          </div>
        </section>

        <section className="ub-card rounded-2xl p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="ub-label-caps text-primary">Student Records</p>
              <h3 className="mt-1 text-lg font-bold text-on-surface">Search & Filter</h3>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="sm:w-72">
                <Input
                  label="Search"
                  icon="search"
                  placeholder="Name, ID, class or parent…"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1.5 sm:w-48">
                <label htmlFor="grade-filter" className="text-sm font-bold text-on-surface">Grade</label>
                <select
                  id="grade-filter"
                  value={grade}
                  onChange={(event) => setGrade(event.target.value)}
                  className="ub-input"
                >
                  {grades.map((item) => (
                    <option key={item} value={item} className="bg-surface-lowest">{item === 'All' ? 'All Grades' : item}</option>
                  ))}
                </select>
              </div>
              {(query || grade !== 'All') && (
                <button
                  type="button"
                  onClick={() => { setQuery(''); setGrade('All') }}
                  className="ub-pill-outline inline-flex min-h-[48px] items-center gap-2 px-5 text-sm"
                >
                  <span className="material-symbols-outlined text-[18px]">filter_alt_off</span>
                  Clear
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <Loader label="Loading student records…" />
          ) : filtered.length === 0 ? (
            <div className="mt-5">
              <EmptyState
                icon="group_off"
                title="No students found"
                description="Try a different search term or grade filter, or admit a new student."
                action={
                  <Link to="/admin/new-student" className="ub-pill-gold inline-flex min-h-[44px] items-center gap-2 px-5 text-sm">
                    Admit Student
                  </Link>
                }
              />
            </div>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[860px] text-left text-sm">
                <thead>
                  <tr className="border-b border-outline-variant text-xs uppercase tracking-wide text-outline">
                    <th className="pb-3 pr-4 font-bold">Student</th>
                    <th className="pb-3 pr-4 font-bold">Student ID</th>
                    <th className="pb-3 pr-4 font-bold">Grade / Class</th>
                    <th className="pb-3 pr-4 font-bold">Attendance</th>
                    <th className="pb-3 pr-4 font-bold">Avg Mark</th>
                    <th className="pb-3 pr-4 font-bold">Parent</th>
                    <th className="pb-3 pr-4 font-bold">Status</th>
                    <th className="pb-3 font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {filtered.map((student) => (
                    <tr key={student.id} className="hover:bg-surface-container-low/60">
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-sm font-black text-primary">
                            {initials(student.name)}
                          </span>
                          <span className="font-semibold text-on-surface">{student.name}</span>
                        </div>
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs text-on-surface-variant">{student.id}</td>
                      <td className="py-3 pr-4 text-on-surface-variant">{student.grade} · {student.className}</td>
                      <td className="py-3 pr-4 font-bold text-tertiary-fixed">{student.attendanceRate}%</td>
                      <td className="py-3 pr-4 font-bold text-primary">{student.avgMark}%</td>
                      <td className="py-3 pr-4">
                        <p className="text-on-surface">{student.parentName}</p>
                        <p className="text-xs text-outline">{student.phone}</p>
                      </td>
                      <td className="py-3 pr-4">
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
                      <td className="py-3">
                        <Link
                          to={`/admin/students/${student.id}/edit`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant px-3.5 py-1.5 text-xs font-bold text-primary hover:bg-surface-container"
                        >
                          <span className="material-symbols-outlined text-[16px]">edit</span>
                          Edit
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="mt-4 text-xs text-outline">Showing {filtered.length} of {students.length} students</p>
        </section>
      </div>
    </AdminLayout>
  )
}
