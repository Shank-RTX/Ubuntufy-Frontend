import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import EmptyState from '../../components/common/EmptyState'
import Loader from '../../components/common/Loader'
import PageHeader from '../../components/common/PageHeader'
import { useNotes } from '../../hooks/useNotes'
import TeacherLayout from '../../layouts/TeacherLayout'
import { NOTE_CATEGORIES } from '../../utils/constants'

function categoryTone(category: string): string {
  if (category === 'Homework' || category === 'Study Notes' || category === 'Resource') {
    return 'bg-primary/15 text-primary'
  }
  if (category === 'Achievement') return 'bg-tertiary-fixed/15 text-tertiary-fixed'
  if (category === 'Reminder') return 'bg-secondary-container/20 text-secondary'
  if (category === 'Behavioural' || category === 'Wellbeing') return 'bg-error/15 text-error'
  return 'bg-surface-container text-on-surface-variant'
}

export default function Notes() {
  const { notes, loading } = useNotes()
  const [category, setCategory] = useState('all')

  const filtered = useMemo(
    () => (category === 'all' ? notes : notes.filter((note) => note.category === category)),
    [notes, category],
  )

  return (
    <TeacherLayout>
      <div className="flex flex-col gap-6">
        <PageHeader
          eyebrow="Teacher Notes"
          title="Notes &amp; Updates"
          subtitle="Share homework, study notes, reminders and learner updates with parents."
          action={
            <Link
              to="/teacher/notes/new"
              className="ub-pill-gold inline-flex min-h-[48px] items-center gap-2 px-6 text-sm font-bold"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">edit_note</span>
              New Note
            </Link>
          }
        />

        <div className="ub-card flex flex-col gap-3 p-4 sm:flex-row sm:items-end sm:justify-between sm:p-5">
          <label className="flex w-full flex-col gap-1.5 sm:max-w-xs">
            <span className="text-sm font-bold text-on-surface">Category</span>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="ub-input"
            >
              <option value="all">All categories</option>
              {NOTE_CATEGORIES.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </label>
          <span className="rounded-full bg-surface-container px-4 py-2 text-xs font-bold text-primary">
            {filtered.length} of {notes.length} notes
          </span>
        </div>

        {loading ? (
          <Loader label="Loading notes…" />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon="note_stack"
            title="No notes yet"
            description="Create a note to share homework, reminders or updates with parents."
            action={
              <Link to="/teacher/notes/new" className="ub-pill-gold inline-flex min-h-[44px] items-center gap-2 px-5 text-sm font-bold">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">edit_note</span>
                New Note
              </Link>
            }
          />
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {filtered.map((note) => (
              <article key={note.id} className="ub-card flex flex-col gap-4 p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${categoryTone(note.category)}`}>
                      {note.category}
                    </span>
                    <span className="rounded-full bg-surface-container px-3 py-1 text-xs font-bold text-on-surface-variant">
                      {note.className}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-outline">{note.date}</span>
                </div>

                <div>
                  <h2 className="text-lg font-bold text-on-surface">{note.title}</h2>
                  <p className="mt-2 text-sm leading-6 text-on-surface-variant">{note.body}</p>
                </div>

                <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-outline-variant pt-4 text-xs text-on-surface-variant">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">person</span>
                    {note.author}
                  </span>
                  {note.studentName && (
                    <span className="inline-flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px] text-secondary" aria-hidden="true">school</span>
                      {note.studentName}
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </TeacherLayout>
  )
}
