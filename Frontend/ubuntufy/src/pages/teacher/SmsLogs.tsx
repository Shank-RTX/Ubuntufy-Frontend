import { useEffect, useState } from 'react'
import { notificationApi } from '../../api/notificationApi'
import EmptyState from '../../components/common/EmptyState'
import Loader from '../../components/common/Loader'
import PageHeader from '../../components/common/PageHeader'
import TeacherLayout from '../../layouts/TeacherLayout'
import type { SmsLog } from '../../types/api.types'

function statusTone(status: SmsLog['status']): string {
  if (status === 'Delivered') return 'bg-tertiary-fixed text-on-tertiary-fixed'
  if (status === 'Queued') return 'bg-secondary-container text-on-secondary'
  return 'bg-error text-error-container'
}

function typeTone(type: SmsLog['type']): string {
  if (type === 'Attendance') return 'bg-primary/15 text-primary'
  if (type === 'Marks') return 'bg-secondary-container/20 text-secondary'
  if (type === 'Announcement') return 'bg-teal-soft/15 text-teal-soft'
  return 'bg-surface-container text-on-surface-variant'
}

export default function SmsLogs() {
  const [logs, setLogs] = useState<SmsLog[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    void notificationApi.listSmsLogs().then((items) => {
      if (!active) return
      setLogs(items)
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [])

  return (
    <TeacherLayout>
      <div className="flex flex-col gap-6">
        <PageHeader
          eyebrow="Communication"
          title="SMS Logs"
          subtitle="Track SMS messages sent to parents for attendance, marks, announcements and account access."
        />

        <div className="ub-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="ub-label-caps text-primary">Message history</p>
              <h2 className="mt-1 text-lg font-bold text-on-surface">Recent SMS activity</h2>
            </div>
            <span className="rounded-full bg-surface-container px-4 py-2 text-xs font-bold text-primary">
              {logs.length} messages
            </span>
          </div>

          {loading ? (
            <Loader label="Loading SMS logs…" />
          ) : logs.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                icon="sms"
                title="No SMS logs yet"
                description="Messages sent to parents will be listed here."
              />
            </div>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[980px] text-left text-sm">
                <thead>
                  <tr className="border-b border-outline-variant bg-surface-lowest text-xs font-bold uppercase tracking-wider text-outline">
                    <th className="px-5 py-4">Recipient</th>
                    <th className="px-5 py-4">Learner</th>
                    <th className="px-5 py-4">Message</th>
                    <th className="px-5 py-4">Type</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Sent</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log.id} className="border-b border-outline-variant/60 align-top last:border-0 hover:bg-surface-container/40">
                      <td className="px-5 py-4">
                        <p className="font-bold text-on-surface">{log.recipient}</p>
                      </td>
                      <td className="px-5 py-4 text-on-surface-variant">{log.studentName}</td>
                      <td className="px-5 py-4">
                        <p className="max-w-md text-on-surface-variant">{log.message}</p>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-bold ${typeTone(log.type)}`}>
                          {log.type}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusTone(log.status)}`}>
                          {log.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-on-surface-variant">{log.sentAt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </TeacherLayout>
  )
}
