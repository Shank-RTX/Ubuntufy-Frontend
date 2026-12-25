import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import toast from 'react-hot-toast'
import { notificationApi } from '../../api/notificationApi'
import Button from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import Input from '../../components/common/Input'
import Loader from '../../components/common/Loader'
import PageHeader from '../../components/common/PageHeader'
import TeacherLayout from '../../layouts/TeacherLayout'
import type { Announcement } from '../../types/api.types'
import { toastMessages } from '../../utils/toastMessages'

interface FormState {
  subject: string
  audience: string
  body: string
}

interface FormErrors {
  subject?: string
  audience?: string
  body?: string
}

function statusTone(status: Announcement['status']): string {
  if (status === 'Delivered') return 'bg-tertiary-fixed text-on-tertiary-fixed'
  if (status === 'Scheduled') return 'bg-secondary-container text-on-secondary'
  return 'bg-surface-container text-on-surface-variant'
}

export default function Announcements() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [errors, setErrors] = useState<FormErrors>({})
  const [form, setForm] = useState<FormState>({ subject: '', audience: 'All parents', body: '' })

  useEffect(() => {
    let active = true
    void notificationApi.listAnnouncements().then((items) => {
      if (!active) return
      setAnnouncements(items)
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [])

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
  }

  function validate(): FormErrors {
    const next: FormErrors = {}
    if (!form.subject.trim()) next.subject = 'Subject is required.'
    if (!form.audience.trim()) next.audience = 'Audience is required.'
    if (!form.body.trim()) next.body = 'Message is required.'
    return next
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate()
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }
    setSending(true)
    try {
      const created = await notificationApi.addAnnouncement({
        subject: form.subject.trim(),
        audience: form.audience.trim(),
        body: form.body.trim(),
        recipients: 0,
      })
      setAnnouncements((current) => [created, ...current])
      setForm({ subject: '', audience: 'All parents', body: '' })
      toast.success('Announcement sent.')
    } catch {
      toast.error(toastMessages.error)
    } finally {
      setSending(false)
    }
  }

  return (
    <TeacherLayout>
      <div className="flex flex-col gap-6">
        <PageHeader
          eyebrow="Communication"
          title="Announcements"
          subtitle="Send school or class announcements and review what has already been shared."
        />

        <div className="grid gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
          <section className="ub-card p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-secondary-container/20 text-secondary">
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">campaign</span>
              </div>
              <div>
                <p className="ub-label-caps text-secondary">Compose</p>
                <h2 className="text-lg font-bold text-on-surface">Send Announcement</h2>
              </div>
            </div>

            <form className="mt-5 flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
              <Input
                label="Subject"
                placeholder="e.g. Grade 10 parent meeting"
                value={form.subject}
                onChange={(event) => updateField('subject', event.target.value)}
                error={errors.subject}
              />
              <Input
                label="Audience"
                placeholder="e.g. Grade 10A parents"
                value={form.audience}
                onChange={(event) => updateField('audience', event.target.value)}
                error={errors.audience}
              />
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-bold text-on-surface">Message</span>
                <textarea
                  value={form.body}
                  onChange={(event) => updateField('body', event.target.value)}
                  rows={6}
                  className="ub-input min-h-[160px] resize-y py-3"
                  placeholder="Write the announcement message..."
                  aria-invalid={Boolean(errors.body)}
                />
                {errors.body && <p className="text-sm text-error" role="alert">{errors.body}</p>}
              </label>
              <Button type="submit" icon="send" loading={sending} fullWidth>
                Send Announcement
              </Button>
            </form>
          </section>

          <section className="ub-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="ub-label-caps text-primary">Sent &amp; scheduled</p>
                <h2 className="mt-1 text-lg font-bold text-on-surface">Recent announcements</h2>
              </div>
              <span className="rounded-full bg-surface-container px-4 py-2 text-xs font-bold text-primary">
                {announcements.length} total
              </span>
            </div>

            {loading ? (
              <Loader label="Loading announcements…" />
            ) : announcements.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  icon="campaign"
                  title="No announcements yet"
                  description="Send your first announcement to keep parents informed."
                />
              </div>
            ) : (
              <div className="mt-5 flex flex-col gap-3">
                {announcements.map((announcement) => (
                  <article key={announcement.id} className="rounded-xl border border-outline-variant bg-surface-container-low p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-base font-bold text-on-surface">{announcement.subject}</h3>
                        <p className="mt-1 text-sm text-on-surface-variant">
                          {announcement.audience} · {announcement.recipients} recipients
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusTone(announcement.status)}`}>
                          {announcement.status}
                        </span>
                        <span className="text-xs text-outline">{announcement.date}</span>
                      </div>
                    </div>
                    {announcement.body && (
                      <p className="mt-3 text-sm leading-6 text-on-surface-variant">{announcement.body}</p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </TeacherLayout>
  )
}
