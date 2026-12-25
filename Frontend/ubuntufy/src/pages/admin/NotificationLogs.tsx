import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { clsx } from 'clsx'
import toast from 'react-hot-toast'
import { notificationApi } from '../../api/notificationApi'
import Button from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import Loader from '../../components/common/Loader'
import PageHeader from '../../components/common/PageHeader'
import AdminLayout from '../../layouts/AdminLayout'
import type { Announcement, Notification, SmsLog } from '../../types/api.types'

type Tab = 'notifications' | 'sms' | 'announcements'

const TABS: { key: Tab; label: string; icon: string }[] = [
  { key: 'notifications', label: 'Notifications', icon: 'notifications' },
  { key: 'sms', label: 'SMS Logs', icon: 'sms' },
  { key: 'announcements', label: 'Announcements', icon: 'campaign' },
]

const NOTIFICATION_ICONS: Record<Notification['type'], string> = {
  attendance: 'calendar_check',
  marks: 'star',
  notes: 'note',
  announcement: 'campaign',
  system: 'info',
}

function Pill({ label, tone }: { label: string; tone: 'green' | 'gold' | 'blue' | 'red' }) {
  const styles = {
    green: 'bg-tertiary-fixed text-on-tertiary-fixed',
    gold: 'bg-secondary-container text-on-secondary',
    blue: 'bg-primary/20 text-primary',
    red: 'bg-error-container text-error',
  }
  return <span className={clsx('rounded-full px-3 py-1 text-xs font-bold', styles[tone])}>{label}</span>
}

function smsTone(status: SmsLog['status']): 'green' | 'gold' | 'red' {
  return status === 'Delivered' ? 'green' : status === 'Queued' ? 'gold' : 'red'
}

function announcementTone(status: Announcement['status']): 'green' | 'gold' | 'blue' {
  return status === 'Delivered' ? 'green' : status === 'Scheduled' ? 'gold' : 'blue'
}

export default function NotificationLogs() {
  const location = useLocation()
  const [tab, setTab] = useState<Tab>(location.pathname.includes('sms-logs') ? 'sms' : 'notifications')
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [smsLogs, setSmsLogs] = useState<SmsLog[]>([])
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [loading, setLoading] = useState(true)
  const [marking, setMarking] = useState(false)

  useEffect(() => {
    let active = true
    void Promise.all([
      notificationApi.listNotifications(),
      notificationApi.listSmsLogs(),
      notificationApi.listAnnouncements(),
    ]).then(([nextNotifications, nextSmsLogs, nextAnnouncements]) => {
      if (!active) return
      setNotifications(nextNotifications)
      setSmsLogs(nextSmsLogs)
      setAnnouncements(nextAnnouncements)
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [])

  const unread = notifications.filter((item) => !item.read).length

  async function markAllRead() {
    setMarking(true)
    setNotifications(await notificationApi.markAllRead())
    setMarking(false)
    toast.success('All notifications marked as read.')
  }

  return (
    <AdminLayout>
      <div className="flex flex-col gap-6 sm:gap-8">
        <PageHeader
          eyebrow="Communication Logs"
          title="Notifications & SMS Logs"
          subtitle="Track parent notifications, SMS delivery status and school announcements."
          action={
            tab === 'notifications' && unread > 0 ? (
              <Button icon="done_all" size="sm" loading={marking} onClick={() => void markAllRead()}>
                Mark all read
              </Button>
            ) : undefined
          }
        />

        <div className="flex flex-wrap gap-2">
          {TABS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={clsx(
                'inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-sm transition-colors',
                tab === item.key ? 'ub-pill-gold' : 'ub-pill-outline',
              )}
            >
              <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>

        {loading ? (
          <Loader label="Loading communication logs…" />
        ) : tab === 'notifications' ? (
          <section className="ub-card rounded-2xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="ub-label-caps text-primary">Notifications</p>
                <h3 className="mt-1 text-lg font-bold text-on-surface">{notifications.length} alerts · {unread} unread</h3>
              </div>
            </div>
            {notifications.length === 0 ? (
              <div className="mt-4">
                <EmptyState icon="notifications" title="No notifications" description="System-generated alerts will appear here." />
              </div>
            ) : (
              <div className="mt-5 flex flex-col gap-3">
                {notifications.map((item) => (
                  <article key={item.id} className="flex items-start gap-4 rounded-xl border border-outline-variant bg-surface-container-low p-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                      <span className="material-symbols-outlined text-[20px]">{NOTIFICATION_ICONS[item.type]}</span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-bold text-on-surface">{item.title}</p>
                        <Pill label={item.read ? 'Read' : 'Unread'} tone={item.read ? 'blue' : 'gold'} />
                      </div>
                      <p className="mt-1 text-sm text-on-surface-variant">{item.body}</p>
                      <p className="mt-2 text-xs text-outline">{item.date} · {item.type}</p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        ) : tab === 'sms' ? (
          <section className="ub-card rounded-2xl p-6">
            <p className="ub-label-caps text-primary">SMS Gateway</p>
            <h3 className="mt-1 text-lg font-bold text-on-surface">Message Delivery Log</h3>
            {smsLogs.length === 0 ? (
              <div className="mt-4">
                <EmptyState icon="sms" title="No SMS logs" description="Delivered SMS messages will be recorded here." />
              </div>
            ) : (
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-outline-variant text-xs uppercase tracking-wide text-outline">
                      <th className="pb-3 pr-4 font-bold">ID</th>
                      <th className="pb-3 pr-4 font-bold">Recipient</th>
                      <th className="pb-3 pr-4 font-bold">Learner</th>
                      <th className="pb-3 pr-4 font-bold">Message</th>
                      <th className="pb-3 pr-4 font-bold">Type</th>
                      <th className="pb-3 pr-4 font-bold">Sent</th>
                      <th className="pb-3 font-bold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {smsLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="py-3 pr-4 font-mono text-xs text-outline">{log.id}</td>
                        <td className="py-3 pr-4 text-on-surface">{log.recipient}</td>
                        <td className="py-3 pr-4 text-on-surface-variant">{log.studentName}</td>
                        <td className="max-w-xs py-3 pr-4 text-on-surface-variant">{log.message}</td>
                        <td className="py-3 pr-4 text-on-surface-variant">{log.type}</td>
                        <td className="py-3 pr-4 text-xs text-outline">{log.sentAt}</td>
                        <td className="py-3"><Pill label={log.status} tone={smsTone(log.status)} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ) : (
          <section className="ub-card rounded-2xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="ub-label-caps text-primary">Broadcasts</p>
                <h3 className="mt-1 text-lg font-bold text-on-surface">School Announcements</h3>
              </div>
            </div>
            {announcements.length === 0 ? (
              <div className="mt-4">
                <EmptyState icon="campaign" title="No announcements" description="Broadcasts sent to parents will appear here." />
              </div>
            ) : (
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-outline-variant text-xs uppercase tracking-wide text-outline">
                      <th className="pb-3 pr-4 font-bold">Subject</th>
                      <th className="pb-3 pr-4 font-bold">Audience</th>
                      <th className="pb-3 pr-4 font-bold">Recipients</th>
                      <th className="pb-3 pr-4 font-bold">Date</th>
                      <th className="pb-3 font-bold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {announcements.map((item) => (
                      <tr key={item.id}>
                        <td className="py-3 pr-4 font-semibold text-on-surface">{item.subject}</td>
                        <td className="py-3 pr-4 text-on-surface-variant">{item.audience}</td>
                        <td className="py-3 pr-4 text-on-surface-variant">{item.recipients}</td>
                        <td className="py-3 pr-4 text-xs text-outline">{item.date}</td>
                        <td className="py-3"><Pill label={item.status} tone={announcementTone(item.status)} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </div>
    </AdminLayout>
  )
}
