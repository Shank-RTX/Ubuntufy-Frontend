import { useState } from 'react'
import { clsx } from 'clsx'
import EmptyState from '../../components/common/EmptyState'
import Loader from '../../components/common/Loader'
import PageHeader from '../../components/common/PageHeader'
import { useAuth } from '../../hooks/useAuth'
import { useMarks } from '../../hooks/useMarks'
import { useStudents } from '../../hooks/useStudents'
import ParentLayout from '../../layouts/ParentLayout'
import { gradeLabel } from '../../utils/formatDate'

function GradePill({ score }: { score: number }) {
  const tone = score >= 80
    ? 'bg-tertiary-fixed text-on-tertiary-fixed'
    : score >= 50
      ? 'bg-primary/20 text-primary'
      : 'bg-error-container text-error'
  return <span className={clsx('rounded-full px-3 py-1 text-xs font-bold', tone)}>{gradeLabel(score)}</span>
}

export default function Marks() {
  const { user } = useAuth()
  const childId = user?.childIds?.[0] ?? 'STU-88291'
  const { students } = useStudents()
  const { marks, loading } = useMarks()
  const [subject, setSubject] = useState('All')

  const child = students.find((student) => student.id === childId) ?? students[0]
  const childMarks = marks.filter((mark) => mark.studentId === childId)
  const subjects = ['All', ...Array.from(new Set(childMarks.map((mark) => mark.subject)))]
  const visibleMarks = subject === 'All' ? childMarks : childMarks.filter((mark) => mark.subject === subject)
  const average = childMarks.length
    ? Math.round(childMarks.reduce((sum, mark) => sum + mark.score, 0) / childMarks.length)
    : 0
  const highest = childMarks.length ? Math.max(...childMarks.map((mark) => mark.score)) : 0
  const lowest = childMarks.length ? Math.min(...childMarks.map((mark) => mark.score)) : 0

  return (
    <ParentLayout>
      <div className="flex flex-col gap-6 sm:gap-8">
        <PageHeader
          eyebrow="Read-only results"
          title="Academic Marks"
          subtitle={child ? `Term 4 assessment results for ${child.name} · ${child.className}.` : 'Assessment results shared by teachers.'}
        />

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="ub-card p-5">
            <p className="ub-label-caps text-outline">Average Score</p>
            <p className="mt-2 text-3xl font-black text-primary">{average}%</p>
            <p className="mt-1 text-xs text-on-surface-variant">Across {childMarks.length} assessment{childMarks.length === 1 ? '' : 's'}</p>
          </div>
          <div className="ub-card p-5">
            <p className="ub-label-caps text-outline">Highest Score</p>
            <p className="mt-2 text-3xl font-black text-tertiary-fixed">{highest}%</p>
            <p className="mt-1 text-xs text-on-surface-variant">Top result this term</p>
          </div>
          <div className="ub-card p-5">
            <p className="ub-label-caps text-outline">Lowest Score</p>
            <p className="mt-2 text-3xl font-black text-secondary">{lowest}%</p>
            <p className="mt-1 text-xs text-on-surface-variant">Area to keep practising</p>
          </div>
        </section>

        <section className="ub-card rounded-2xl p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="ub-label-caps text-primary">Term 4</p>
              <h3 className="mt-1 text-lg font-bold text-on-surface">Assessment Record</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {subjects.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setSubject(item)}
                  className={clsx(
                    'rounded-full px-4 py-2 text-xs font-bold transition-colors',
                    subject === item
                      ? 'ub-pill-gold'
                      : 'ub-pill-outline',
                  )}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <Loader label="Loading marks…" />
          ) : visibleMarks.length === 0 ? (
            <div className="mt-4">
              <EmptyState icon="star" title="No marks found" description="Results captured by teachers will appear here as soon as they are shared." />
            </div>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[620px] text-left text-sm">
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
                  {visibleMarks.map((mark) => (
                    <tr key={mark.id}>
                      <td className="py-4 pr-4 font-semibold text-on-surface">{mark.subject}</td>
                      <td className="py-4 pr-4 text-on-surface-variant">{mark.type}</td>
                      <td className="py-4 pr-4 text-on-surface-variant">{mark.term}</td>
                      <td className="py-4 pr-4 text-on-surface-variant">{mark.date}</td>
                      <td className="py-4 pr-4 font-black text-primary">{mark.score}%</td>
                      <td className="py-4"><GradePill score={mark.score} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="mt-5 text-xs text-outline">
            Records are supplied by subject teachers. Please contact your child's teacher to request a review.
          </p>
        </section>
      </div>
    </ParentLayout>
  )
}
