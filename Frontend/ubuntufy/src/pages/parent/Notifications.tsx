import { useEffect, useState } from 'react'
import { clsx } from 'clsx'
import toast from 'react-hot-toast'
import { notificationApi } from '../../api/notificationApi'
import Button from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import Loader from '../../components/common/Loader'
import PageHeader from '../../components/common/PageHeader'
import ParentLayout from '../../layouts/ParentLayout'
import type { Notification } from '../../types/api.types'

const ICONS: Record<Notification['type'], string> = {
  attendance: 'calendar_check',
  marks: 'star',
  notes: 'note',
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

  async function markAllRead() {
    setMarking(true)
    const updated = await notificationApi.markAllRead()
    setNotifications(updated)
    setMarking(false)
    toast.success('All notifications marked as read.')
  }

  return (
    <ParentLayout>
      <div className="flex flex-col gap-6 sm:gap-8">
        <PageHeader
          eyebrow="Updates"
          title="Notifications"
          subtitle="Attendance alerts, new marks, teacher notes and school announcements."
          action={
            unread > 0 ? (
              <Button icon="done_all" size="sm" loading={marking} onClick={() => void markAllRead()}>
                Mark all read
              </Button>
            ) : undefined
          }
        />

        <section className="ub-card rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="ub-label-caps text-primary">Inbox</p>
              <h3 className="mt-1 text-lg font-bold text-on-surface">
                {unread > 0 ? `${unread} unread of ${notifications.length}` : `All ${notifications.length} caught up`}
              </h3>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-container px-3 py-1.5 text-xs font-bold text-primary">
              <span className="material-symbols-outlined text-[16px]">notifications</span>
              Term 4 · 2026
            </span>
          </div>

          {loading ? (
            <Loader label="Loading notifications…" />
          ) : notifications.length === 0 ? (
            <div className="mt-4">
              <EmptyState icon="notifications" title="No notifications yet" description="School updates will appear here as they are shared." />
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
                  <span className={clsx(
                    'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
                    item.read ? 'bg-surface-container text-primary' : 'bg-secondary-container text-on-secondary',
                  )}>
                    <span className="material-symbols-outlined text-[22px]">{ICONS[item.type]}</span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-bold text-on-surface">{item.title}</h4>
                      {!item.read && (
                        <span className="rounded-full bg-secondary-container/20 px-2 py-0.5 text-[11px] font-bold text-secondary">
                          New
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-on-surface-variant">{item.body}</p>
                    <p className="mt-2 text-xs text-outline">{item.date} · {item.type}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </ParentLayout>
  )
}
