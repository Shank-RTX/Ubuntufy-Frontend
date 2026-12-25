import { useEffect, useState } from 'react'
import { clsx } from 'clsx'
import toast from 'react-hot-toast'
import { notificationApi } from '../../api/notificationApi'
import Button from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import Loader from '../../components/common/Loader'
import PageHeader from '../../components/common/PageHeader'
import TeacherLayout from '../../layouts/TeacherLayout'
import type { Notification } from '../../types/api.types'

const ICONS: Record<Notification['type'], string> = {
  attendance: 'calendar_month',
  marks: 'grade',
  notes: 'description',
  announcement: 'campaign',
  system: 'info',
}

export default function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [marking, setMarking] = useState(false)

  useEffect(() => {
    let active = true
    void notificationApi.listNotifications().then((items) => {
      if (!active) return
      setNotifications(items)
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [])

  const unread = notifications.filter((item) => !item.read).length

  async function handleMarkAllRead() {
    setMarking(true)
    try {
      const updated = await notificationApi.markAllRead()
      setNotifications(updated)
      toast.success('All notifications marked as read.')
    } catch {
      toast.error('Could not update notifications. Please try again.')
    } finally {
      setMarking(false)
    }
  }

  return (
    <TeacherLayout>
      <div className="flex flex-col gap-6">
        <PageHeader
          eyebrow="Updates"
          title="Notifications"
          subtitle="Stay on top of school updates, learner activity and messages that need your attention."
          action={
            unread > 0 ? (
              <Button icon="done_all" variant="outline" size="sm" loading={marking} onClick={() => void handleMarkAllRead()}>
                Mark all as read
              </Button>
            ) : undefined
          }
        />

        <section className="ub-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="ub-label-caps text-primary">Inbox</p>
              <h2 className="mt-1 text-lg font-bold text-on-surface">
                {unread > 0 ? `${unread} unread notification${unread === 1 ? '' : 's'}` : 'You are all caught up'}
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-container px-4 py-2 text-xs font-bold text-primary">
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">notifications</span>
              {notifications.length} total
            </span>
          </div>

          {loading ? (
            <Loader label="Loading notifications…" />
          ) : notifications.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                icon="notifications"
                title="No notifications yet"
                description="Updates about attendance, marks, notes and announcements will appear here."
              />
            </div>
          ) : (
            <div className="mt-5 flex flex-col gap-3">
              {notifications.map((item) => (
                <article
                  key={item.id}
                  className={clsx(
                    'flex items-start gap-4 rounded-xl border p-4 transition-colors',
                    item.read ? 'border-outline-variant bg-surface-container-low' : 'border-primary/40 bg-surface-container',
                  )}
                >
                  <span
                    className={clsx(
                      'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
                      item.read ? 'bg-surface-container text-primary' : 'bg-secondary-container text-on-secondary',
                    )}
                  >
                    <span className="material-symbols-outlined text-[22px]" aria-hidden="true">{ICONS[item.type]}</span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-on-surface">{item.title}</h3>
                      {!item.read && (
                        <span className="rounded-full bg-secondary-container/20 px-2 py-0.5 text-[11px] font-bold text-secondary">
                          New
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm leading-6 text-on-surface-variant">{item.body}</p>
                    <p className="mt-2 text-xs text-outline">{item.date} · {item.type}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </TeacherLayout>
  )
}
