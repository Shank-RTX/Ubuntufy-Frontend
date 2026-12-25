import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import Loader from '../../components/common/Loader'
import PageHeader from '../../components/common/PageHeader'
import { useMarks } from '../../hooks/useMarks'
import { useStudents } from '../../hooks/useStudents'
import TeacherLayout from '../../layouts/TeacherLayout'
import { ASSESSMENT_TYPES, SUBJECTS } from '../../utils/constants'
import { toastMessages } from '../../utils/toastMessages'

interface FormState {
  studentId: string
  subject: string
  type: string
  score: string
  term: string
}

interface FormErrors {
  studentId?: string
  subject?: string
  type?: string
  score?: string
  term?: string
}

export default function NewMark() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { students, loading: studentsLoading } = useStudents()
  const { addMark } = useMarks()
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<FormErrors>({})
  const [form, setForm] = useState<FormState>({
    studentId: '',
    subject: SUBJECTS[0],
    type: ASSESSMENT_TYPES[0],
    score: '',
    term: 'Term 4',
  })

  const requestedStudentId = searchParams.get('studentId') ?? ''

  const defaultStudentId = useMemo(() => {
    if (requestedStudentId && students.some((student) => student.id === requestedStudentId)) {
      return requestedStudentId
    }
    return students[0]?.id ?? ''
  }, [requestedStudentId, students])
  const activeStudentId = form.studentId || defaultStudentId

  const selectedStudent = useMemo(
    () => students.find((student) => student.id === activeStudentId),
    [students, activeStudentId],
  )

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
  }

  function validate(): FormErrors {
    const next: FormErrors = {}
    if (!activeStudentId) next.studentId = 'Select a learner.'
    if (!form.subject) next.subject = 'Select a subject.'
    if (!form.type) next.type = 'Select an assessment type.'
    if (!form.term.trim()) next.term = 'Term is required.'
    if (form.score.trim() === '') {
      next.score = 'Score is required.'
    } else {
      const value = Number(form.score)
      if (!Number.isFinite(value) || value < 0 || value > 100) {
        next.score = 'Enter a score between 0 and 100.'
      }
    }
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
      await addMark({
        studentId: activeStudentId,
        subject: form.subject,
        type: form.type,
        score: Number(form.score),
        term: form.term.trim(),
      })
      toast.success(toastMessages.markAdded)
      navigate('/teacher/marks')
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
          eyebrow="Assessment Records"
          title="Capture Mark"
          subtitle="Record a new assessment mark for a learner. Parents will see the update in their portal."
          action={
            <Link
              to="/teacher/marks"
              className="ub-pill-outline inline-flex min-h-[48px] items-center gap-2 px-5 text-sm font-bold"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span>
              Back to Marks
            </Link>
          }
        />

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          <section className="ub-card p-6 sm:p-8">
            {studentsLoading ? (
              <Loader label="Loading learners…" />
            ) : (
              <form className="flex flex-col gap-5" onSubmit={handleSubmit} noValidate>
                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-sm font-bold text-on-surface">Learner</span>
                    <select
                      value={activeStudentId}
                      onChange={(event) => updateField('studentId', event.target.value)}
                      className="ub-input"
                      aria-invalid={Boolean(errors.studentId)}
                    >
                      <option value="">Select a learner</option>
                      {students.map((student) => (
                        <option key={student.id} value={student.id}>
                          {student.name} ({student.grade})
                        </option>
                      ))}
                    </select>
                    {errors.studentId && <p className="text-sm text-error" role="alert">{errors.studentId}</p>}
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="text-sm font-bold text-on-surface">Subject</span>
                    <select
                      value={form.subject}
                      onChange={(event) => updateField('subject', event.target.value)}
                      className="ub-input"
                      aria-invalid={Boolean(errors.subject)}
                    >
                      {SUBJECTS.map((subject) => (
                        <option key={subject} value={subject}>{subject}</option>
                      ))}
                    </select>
                    {errors.subject && <p className="text-sm text-error" role="alert">{errors.subject}</p>}
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="text-sm font-bold text-on-surface">Assessment type</span>
                    <select
                      value={form.type}
                      onChange={(event) => updateField('type', event.target.value)}
                      className="ub-input"
                      aria-invalid={Boolean(errors.type)}
                    >
                      {ASSESSMENT_TYPES.map((type) => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                    {errors.type && <p className="text-sm text-error" role="alert">{errors.type}</p>}
                  </label>

                  <Input
                    label="Score (%)"
                    type="number"
                    min={0}
                    max={100}
                    step={1}
                    placeholder="e.g. 78"
                    value={form.score}
                    onChange={(event) => updateField('score', event.target.value)}
                    error={errors.score}
                  />

                  <Input
                    label="Term"
                    placeholder="e.g. Term 4"
                    value={form.term}
                    onChange={(event) => updateField('term', event.target.value)}
                    error={errors.term}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3 border-t border-outline-variant pt-5">
                  <Button type="submit" icon="check" loading={saving}>
                    Save Mark
                  </Button>
                  <Link
                    to="/teacher/marks"
                    className="inline-flex min-h-[48px] items-center px-4 text-sm font-bold text-primary hover:underline"
                  >
                    Cancel
                  </Link>
                </div>
              </form>
            )}
          </section>

          <aside className="ub-card flex flex-col gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary-container/20 text-secondary">
              <span className="material-symbols-outlined text-[24px]" aria-hidden="true">star</span>
            </div>
            <div>
              <p className="ub-label-caps text-secondary">Recording for</p>
              <h2 className="mt-2 text-xl font-bold text-on-surface">
                {selectedStudent ? selectedStudent.name : 'Select a learner'}
              </h2>
              <p className="mt-1 text-sm text-on-surface-variant">
                {selectedStudent ? `${selectedStudent.grade} · ${selectedStudent.className}` : 'Choose a learner to see their class details.'}
              </p>
            </div>
            <div className="rounded-xl border border-outline-variant bg-surface-container-low p-4 text-sm text-on-surface-variant">
              <p className="font-bold text-on-surface">Before you save</p>
              <ul className="mt-2 flex list-disc flex-col gap-1 pl-5">
                <li>Use the final percentage for the assessment.</li>
                <li>Double-check the learner and subject.</li>
                <li>Saved marks are visible to linked parents.</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </TeacherLayout>
  )
}
