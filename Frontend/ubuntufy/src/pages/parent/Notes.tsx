import { useState } from 'react'
import { clsx } from 'clsx'
import EmptyState from '../../components/common/EmptyState'
import Loader from '../../components/common/Loader'
import PageHeader from '../../components/common/PageHeader'
import { useAuth } from '../../hooks/useAuth'
import { useNotes } from '../../hooks/useNotes'
import { useStudents } from '../../hooks/useStudents'
import ParentLayout from '../../layouts/ParentLayout'

export default function Notes() {
  const { user } = useAuth()
  const childId = user?.childIds?.[0] ?? 'STU-88291'
  const { students } = useStudents()
  const { notes, loading } = useNotes()
  const [category, setCategory] = useState('All')

  const child = students.find((student) => student.id === childId) ?? students[0]
  const relevantNotes = notes.filter(
    (note) => note.studentId === childId || !note.studentId || note.className === child?.className,
  )
  const categories = ['All', ...Array.from(new Set(relevantNotes.map((note) => note.category)))]
  const visibleNotes = category === 'All'
    ? relevantNotes
    : relevantNotes.filter((note) => note.category === category)

  return (
    <ParentLayout>
      <div className="flex flex-col gap-6 sm:gap-8">
        <PageHeader
          eyebrow="Read-only updates"
          title="Teacher Notes"
          subtitle={child ? `Homework, study notes and teacher feedback for ${child.name} · ${child.className}.` : 'Shared teacher notes and class updates.'}
        />

        <section className="ub-card rounded-2xl p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="ub-label-caps text-primary">Shared by Teachers</p>
              <h3 className="mt-1 text-lg font-bold text-on-surface">Notes & Announcements</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  className={clsx('rounded-full px-4 py-2 text-xs font-bold transition-colors', category === item ? 'ub-pill-gold' : 'ub-pill-outline')}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <Loader label="Loading teacher notes…" />
          ) : visibleNotes.length === 0 ? (
            <div className="mt-4">
              <EmptyState icon="note" title="No teacher notes" description="Notes for your child's classes will appear here when teachers share them." />
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
              {visibleNotes.map((note) => (
                <article key={note.id} className="flex flex-col rounded-xl border border-outline-variant bg-surface-container-low p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-primary/20 px-3 py-1 text-xs font-bold text-primary">{note.category}</span>
                    <span className="text-xs text-outline">{note.date}</span>
                  </div>
                  <h4 className="mt-3 text-base font-bold text-on-surface">{note.title}</h4>
                  <p className="mt-2 flex-1 text-sm text-on-surface-variant">{note.body}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-outline-variant pt-3 text-xs text-outline">
                    <span className="material-symbols-outlined text-[16px]">person</span>
                    <span>{note.author}</span>
                    <span>·</span>
                    <span>{note.className}</span>
                    {note.studentId === childId && (
                      <span className="ml-auto rounded-full bg-secondary-container/20 px-2.5 py-0.5 font-bold text-secondary">
                        Personal note
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
          <p className="mt-5 text-xs text-outline">
            Notes are read-only. Please reply to your child's teacher directly regarding any questions.
          </p>
        </section>
      </div>
    </ParentLayout>
  )
}
