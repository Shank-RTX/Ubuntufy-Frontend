import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import PageHeader from '../../components/common/PageHeader'
import { useStudents } from '../../hooks/useStudents'
import AdminLayout from '../../layouts/AdminLayout'
import { toastMessages } from '../../utils/toastMessages'

interface FormState {
  name: string
  grade: string
  className: string
  parentName: string
  phone: string
  email: string
}

type FormErrors = Partial<Record<keyof FormState, string>>

const INITIAL_FORM: FormState = {
  name: '',
  grade: 'Grade 10',
  className: '',
  parentName: '',
  phone: '',
  email: '',
}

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

export default function NewStudent() {
  const navigate = useNavigate()
  const { addStudent } = useStudents()
  const [form, setForm] = useState<FormState>(INITIAL_FORM)
  const [errors, setErrors] = useState<FormErrors>({})
  const [saving, setSaving] = useState(false)

  function update(field: keyof FormState, value: string) {
    setForm((previous) => ({ ...previous, [field]: value }))
    if (errors[field]) setErrors((previous) => ({ ...previous, [field]: undefined }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSaving(true)
    try {
      await addStudent({
        name: form.name.trim(),
        grade: form.grade,
        className: form.className.trim(),
        parentName: form.parentName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
      })
      toast.success(toastMessages.studentAdded)
      navigate('/admin/students')
    } catch {
      toast.error(toastMessages.error)
    } finally {
      setSaving(false)
    }
  }

  return (
    <AdminLayout>
      <div className="flex flex-col gap-6 sm:gap-8">
        <PageHeader
          eyebrow="Admissions"
          title="Admit Student"
          subtitle="Capture learner and guardian details to add a student to the school register."
          action={
            <Link to="/admin/students" className="ub-pill-outline inline-flex min-h-[44px] items-center gap-2 px-5 text-sm">
              <span className="material-symbols-outlined text-[18px]">arrow_back</span>
              Back to Students
            </Link>
          }
        />

        <form onSubmit={(event) => void handleSubmit(event)} noValidate className="ub-card rounded-2xl p-6 sm:p-8">
          <p className="ub-label-caps text-primary">Personal Details</p>
          <h3 className="mt-1 text-lg font-bold text-on-surface">Learner Information</h3>
          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
            <Input
              label="Learner Full Name"
              icon="person"
              placeholder="e.g. Thabo Mokoena"
              value={form.name}
              error={errors.name}
              onChange={(event) => update('name', event.target.value)}
            />
            <div className="flex flex-col gap-1.5">
              <label htmlFor="new-grade" className="text-sm font-bold text-on-surface">Grade</label>
              <select
                id="new-grade"
                value={form.grade}
                onChange={(event) => update('grade', event.target.value)}
                className="ub-input"
              >
                {GRADES.map((item) => <option key={item} value={item} className="bg-surface-lowest">{item}</option>)}
              </select>
              {errors.grade && <p className="text-sm text-error" role="alert">{errors.grade}</p>}
            </div>
            <Input
              label="Class Stream"
              icon="meeting_room"
              placeholder="e.g. Grade 10A"
              value={form.className}
              error={errors.className}
              onChange={(event) => update('className', event.target.value)}
            />
            <Input
              label="Parent / Guardian Name"
              icon="family_restroom"
              placeholder="e.g. Mrs. Mokoena"
              value={form.parentName}
              error={errors.parentName}
              onChange={(event) => update('parentName', event.target.value)}
            />
          </div>

          <div className="mt-8 border-t border-outline-variant pt-6">
            <p className="ub-label-caps text-primary">Guardian Contact</p>
            <h3 className="mt-1 text-lg font-bold text-on-surface">Communication Details</h3>
            <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
              <Input
                label="Phone Number"
                icon="call"
                type="tel"
                placeholder="+27 82 111 2233"
                value={form.phone}
                error={errors.phone}
                onChange={(event) => update('phone', event.target.value)}
              />
              <Input
                label="Email Address"
                icon="mail"
                type="email"
                placeholder="parent@email.com"
                value={form.email}
                error={errors.email}
                onChange={(event) => update('email', event.target.value)}
              />
            </div>
          </div>

          <div className="mt-8 flex flex-wrap justify-end gap-3 border-t border-outline-variant pt-6">
            <Link to="/admin/students" className="ub-pill-outline inline-flex min-h-[48px] items-center px-6 text-sm">
              Cancel
            </Link>
            <Button type="submit" icon="person_add" loading={saving}>
              Admit Student
            </Button>
          </div>
        </form>
      </div>
    </AdminLayout>
  )
}
