import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { notificationApi } from '../../api/notificationApi'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import PageHeader from '../../components/common/PageHeader'
import { useNotes } from '../../hooks/useNotes'
import { useStudents } from '../../hooks/useStudents'
import TeacherLayout from '../../layouts/TeacherLayout'
import type { NoteCategory } from '../../types/notes.types'
import { NOTE_CATEGORIES } from '../../utils/constants'
import { toastMessages } from '../../utils/toastMessages'

interface FormState {
  title: string
  category: NoteCategory
  className: string
  studentId: string
  body: string
}

interface FormErrors {
  title?: string
  category?: string
  className?: string
  body?: string
}

export default function NewNote() {
  const navigate = useNavigate()
  const { addNote } = useNotes()
  const { students } = useStudents()
  const [classOptions, setClassOptions] = useState<string[]>([])
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<FormErrors>({})
  const [form, setForm] = useState<FormState>({
    title: '',
    category: 'Homework',
    className: '',
    studentId: '',
    body: '',
  })

  useEffect(() => {
    let active = true
    void notificationApi.listClasses().then((items) => {
      if (!active) return
      const names = items.map((item) => item.name)
      setClassOptions(names)
      setForm((current) => ({
        ...current,
        className: current.className || names[0] || '',
      }))
    })
    return () => {
      active = false
    }
  }, [])

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }))
    if (key === 'title' || key === 'category' || key === 'className' || key === 'body') {
      setErrors((current) => {
        const next = { ...current }
        const field = key as keyof FormErrors
        delete next[field]
        return next
      })
    }
  }

  function validate(): FormErrors {
    const next: FormErrors = {}
    if (!form.title.trim()) next.title = 'Title is required.'
    if (!form.category) next.category = 'Category is required.'
    if (!form.className.trim()) next.className = 'Class is required.'
    if (!form.body.trim()) next.body = 'Note body is required.'
    return next
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate()
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }
    setSaving(true)
    try {
      await addNote({
        title: form.title.trim(),
        category: form.category,
        className: form.className.trim(),
        body: form.body.trim(),
        studentId: form.studentId || undefined,
      })
      toast.success(toastMessages.noteAdded)
      navigate('/teacher/notes')
    } catch {
      toast.error(toastMessages.error)
    } finally {
      setSaving(false)
    }
  }

  return (
    <TeacherLayout>
      <div className="flex flex-col gap-6">
        <PageHeader
          eyebrow="Teacher Notes"
          title="New Note"
          subtitle="Write a note for a class or a specific learner. Parents will be able to read it in their portal."
          action={
            <Link
              to="/teacher/notes"
              className="ub-pill-outline inline-flex min-h-[48px] items-center gap-2 px-5 text-sm font-bold"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span>
              Back to Notes
            </Link>
          }
        />

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          <section className="ub-card p-6 sm:p-8">
            <form className="flex flex-col gap-5" onSubmit={handleSubmit} noValidate>
              <Input
                label="Title"
                placeholder="e.g. Algebra homework for Friday"
                value={form.title}
                onChange={(event) => updateField('title', event.target.value)}
                error={errors.title}
              />

              <div className="grid gap-5 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5">
                  <span className="text-sm font-bold text-on-surface">Category</span>
                  <select
                    value={form.category}
                    onChange={(event) => updateField('category', event.target.value as NoteCategory)}
                    className="ub-input"
                    aria-invalid={Boolean(errors.category)}
                  >
                    {NOTE_CATEGORIES.map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                  {errors.category && <p className="text-sm text-error" role="alert">{errors.category}</p>}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-sm font-bold text-on-surface">Class</span>
                  {classOptions.length > 0 ? (
                    <select
                      value={form.className}
                      onChange={(event) => updateField('className', event.target.value)}
                      className="ub-input"
                      aria-invalid={Boolean(errors.className)}
                    >
                      <option value="">Select a class</option>
                      {classOptions.map((name) => (
                        <option key={name} value={name}>{name}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      value={form.className}
                      onChange={(event) => updateField('className', event.target.value)}
                      className="ub-input"
                      placeholder="e.g. Grade 10A"
                      aria-invalid={Boolean(errors.className)}
                    />
                  )}
                  {errors.className && <p className="text-sm text-error" role="alert">{errors.className}</p>}
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-bold text-on-surface">Learner (optional)</span>
                <select
                  value={form.studentId}
                  onChange={(event) => updateField('studentId', event.target.value)}
                  className="ub-input"
                >
                  <option value="">Whole class / no specific learner</option>
                  {students.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.name} ({student.grade})
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-bold text-on-surface">Note</span>
                <textarea
                  value={form.body}
                  onChange={(event) => updateField('body', event.target.value)}
                  rows={7}
                  className="ub-input min-h-[180px] resize-y py-3"
                  placeholder="Write the message you want to share with parents..."
                  aria-invalid={Boolean(errors.body)}
                />
                {errors.body && <p className="text-sm text-error" role="alert">{errors.body}</p>}
              </label>

              <div className="flex flex-wrap items-center gap-3 border-t border-outline-variant pt-5">
                <Button type="submit" icon="send" loading={saving}>
                  Share Note
                </Button>
                <Link
                  to="/teacher/notes"
                  className="inline-flex min-h-[48px] items-center px-4 text-sm font-bold text-primary hover:underline"
                >
                  Cancel
                </Link>
              </div>
            </form>
          </section>

          <aside className="ub-card flex flex-col gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 text-primary">
              <span className="material-symbols-outlined text-[24px]" aria-hidden="true">edit_note</span>
            </div>
            <div>
              <p className="ub-label-caps text-primary">Writing tip</p>
              <h2 className="mt-2 text-xl font-bold text-on-surface">Keep it clear and helpful</h2>
              <p className="mt-2 text-sm leading-6 text-on-surface-variant">
                Use a specific title, include what parents should do next, and pick a learner only when the note is personal.
              </p>
            </div>
            <div className="rounded-xl border border-outline-variant bg-surface-container-low p-4 text-sm text-on-surface-variant">
              <p className="font-bold text-on-surface">Good note examples</p>
              <ul className="mt-2 flex list-disc flex-col gap-1 pl-5">
                <li>Homework due date and page numbers.</li>
                <li>A reminder about a test or meeting.</li>
                <li>A positive achievement to celebrate.</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </TeacherLayout>
  )
}
