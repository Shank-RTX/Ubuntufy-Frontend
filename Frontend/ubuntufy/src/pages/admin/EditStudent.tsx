import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import Button from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import Input from '../../components/common/Input'
import Loader from '../../components/common/Loader'
import PageHeader from '../../components/common/PageHeader'
import { useStudents } from '../../hooks/useStudents'
import type { Student } from '../../types/student.types'
import AdminLayout from '../../layouts/AdminLayout'
import { toastMessages } from '../../utils/toastMessages'
import { initials } from '../../utils/formatDate'

interface FormState {
  name: string
  grade: string
  className: string
  parentName: string
  phone: string
  email: string
}

type FormErrors = Partial<Record<keyof FormState, string>>

const GRADES = ['Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12']

function validate(form: FormState): FormErrors {
  const errors: FormErrors = {}
  if (!form.name.trim()) errors.name = 'Learner full name is required.'
  if (!form.grade) errors.grade = 'Select a grade.'
  if (!form.className.trim()) errors.className = 'Class stream is required.'
  if (!form.parentName.trim()) errors.parentName = 'Parent or guardian name is required.'
  if (!form.phone.trim()) errors.phone = 'Contact number is required.'
  else if (!/^[+\d\s()-]{7,}$/.test(form.phone.trim())) errors.phone = 'Enter a valid phone number.'
  if (!form.email.trim()) errors.email = 'Email address is required.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = 'Enter a valid email address.'
  return errors
}

function EditStudentForm({
  student,
  onSave,
  saving,
}: {
  student: Student
  onSave: (id: string, form: FormState) => Promise<void>
  saving: boolean
}) {
  const [form, setForm] = useState<FormState>({
    name: student.name,
    grade: student.grade,
    className: student.className,
    parentName: student.parentName,
    phone: student.phone,
    email: student.email,
  })
  const [errors, setErrors] = useState<FormErrors>({})

  function update(field: keyof FormState, value: string) {
    setForm((previous) => ({ ...previous, [field]: value }))
    if (errors[field]) setErrors((previous) => ({ ...previous, [field]: undefined }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    await onSave(student.id, form)
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,0.9fr)]">
      <section className="ub-card p-6 sm:p-7">
        <div className="mb-6 flex items-start gap-4 border-b border-outline-variant pb-6">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-lg font-bold text-on-primary">
            {initials(form.name || student.name)}
          </span>
          <div>
            <p className="text-lg font-bold text-on-surface">{student.name}</p>
            <p className="mt-1 text-sm text-on-surface-variant">{student.id} · {student.className}</p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <Input label="Learner full name" value={form.name} onChange={(event) => update('name', event.target.value)} error={errors.name} placeholder="e.g. Thabo Mokoena" icon="person" required />
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-bold text-on-surface">Grade</span>
            <div className="flex min-h-[48px] items-center rounded-xl border border-outline-variant bg-surface-lowest px-3 focus-within:border-primary">
              <span className="material-symbols-outlined mr-2 text-[20px] text-primary">school</span>
              <select value={form.grade} onChange={(event) => update('grade', event.target.value)} className="w-full bg-transparent py-3 text-on-surface outline-none">
                {GRADES.map((grade) => <option key={grade} value={grade} className="bg-surface-dim">{grade}</option>)}
              </select>
            </div>
            {errors.grade && <span className="text-sm text-error">{errors.grade}</span>}
          </label>
          <Input label="Class / stream" value={form.className} onChange={(event) => update('className', event.target.value)} error={errors.className} placeholder="e.g. Grade 10A" icon="groups" required />
          <Input label="Parent / guardian name" value={form.parentName} onChange={(event) => update('parentName', event.target.value)} error={errors.parentName} placeholder="e.g. Mrs. Mokoena" icon="supervisor_account" required />
          <Input label="Contact number" value={form.phone} onChange={(event) => update('phone', event.target.value)} error={errors.phone} placeholder="+27 82 111 2233" icon="call" required />
          <Input label="Email address" type="email" value={form.email} onChange={(event) => update('email', event.target.value)} error={errors.email} placeholder="parent@example.com" icon="mail" required />
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-outline-variant pt-6">
          <Link to="/admin/students" className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-outline-variant px-5 text-sm font-bold text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface">Cancel</Link>
          <Button type="submit" icon="save" loading={saving}>Save changes</Button>
        </div>
      </section>

      <aside className="flex flex-col gap-4">
        <div className="ub-card p-5">
          <p className="ub-label-caps text-primary">Learner record</p>
          <div className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-4"><span className="text-on-surface-variant">Learner ID</span><span className="font-semibold text-on-surface">{student.id}</span></div>
            <div className="flex items-center justify-between gap-4"><span className="text-on-surface-variant">Status</span><span className="font-semibold text-tertiary-fixed capitalize">{student.status}</span></div>
            <div className="flex items-center justify-between gap-4"><span className="text-on-surface-variant">Attendance</span><span className="font-semibold text-on-surface">{student.attendanceRate}%</span></div>
            <div className="flex items-center justify-between gap-4"><span className="text-on-surface-variant">Average mark</span><span className="font-semibold text-on-surface">{student.avgMark}%</span></div>
          </div>
        </div>
        <div className="ub-card p-5">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-container text-secondary">
              <span className="material-symbols-outlined text-[20px]">info</span>
            </span>
            <div>
              <p className="font-bold text-on-surface">Editing notes</p>
              <p className="mt-1 text-sm leading-6 text-on-surface-variant">Changes update the local demo record used across the Admin, Teacher, and Parent portals. Attendance and marks stay unchanged.</p>
            </div>
          </div>
        </div>
      </aside>
    </form>
  )
}

export default function EditStudent() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { students, loading, updateStudent } = useStudents()
  const [saving, setSaving] = useState(false)

  const student = students.find((item) => item.id === id)

  async function handleSave(studentId: string, form: FormState) {
    setSaving(true)
    try {
      await updateStudent(studentId, {
        name: form.name.trim(),
        grade: form.grade,
        className: form.className.trim(),
        parentName: form.parentName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
      })
      toast.success(toastMessages.studentUpdated)
      navigate('/admin/students')
    } finally {
      setSaving(false)
    }
  }

  return (
    <AdminLayout>
      <div className="mx-auto max-w-5xl space-y-6">
        <Link to="/admin/students" className="inline-flex items-center gap-2 text-sm font-bold text-primary transition-colors hover:text-primary-fixed">
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          Back to Students
        </Link>

        <PageHeader eyebrow="Admin / Students" title={student ? `Edit ${student.name}` : 'Edit student'} subtitle="Update learner details and guardian contact information." />

        {loading ? (
          <Loader label="Loading student record..." />
        ) : !student ? (
          <EmptyState icon="person_off" title="Student not found" description="This learner record could not be found. It may have been removed." action={<Link to="/admin/students" className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-secondary-container px-5 text-sm font-bold text-on-secondary">Return to Students</Link>} />
        ) : (
          <EditStudentForm key={student.id} student={student} onSave={handleSave} saving={saving} />
        )}
      </div>
    </AdminLayout>
  )
}
