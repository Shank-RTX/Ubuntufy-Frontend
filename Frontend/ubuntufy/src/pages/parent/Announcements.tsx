import { useEffect, useState } from 'react'
import { clsx } from 'clsx'
import EmptyState from '../../components/common/EmptyState'
import Loader from '../../components/common/Loader'
import PageHeader from '../../components/common/PageHeader'
import { notificationApi } from '../../api/notificationApi'
import ParentLayout from '../../layouts/ParentLayout'
import type { Announcement } from '../../types/api.types'

function StatusPill({ status }: { status: Announcement['status'] }) {
  const tone = status === 'Delivered'
    ? 'bg-tertiary-fixed text-on-tertiary-fixed'
    : status === 'Scheduled'
      ? 'bg-secondary-container text-on-secondary'
      : 'bg-surface-container text-on-surface-variant'
  return <span className={clsx('rounded-full px-3 py-1 text-xs font-bold', tone)}>{status}</span>
}

export default function Announcements() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [loading, setLoading] = useState(true)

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

  return (
    <ParentLayout>
      <div className="flex flex-col gap-6 sm:gap-8">
        <PageHeader
          eyebrow="School notices"
          title="Announcements"
          subtitle="Official notices from the school and your children's teachers."
        />

        <section className="ub-card rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="ub-label-caps text-primary">All Notices</p>
              <h3 className="mt-1 text-lg font-bold text-on-surface">{announcements.length} announcement{announcements.length === 1 ? '' : 's'}</h3>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-container px-3 py-1.5 text-xs font-bold text-primary">
              <span className="material-symbols-outlined text-[16px]">campaign</span>
              Read-only
            </span>
          </div>

          {loading ? (
            <Loader label="Loading announcements…" />
          ) : announcements.length === 0 ? (
            <div className="mt-4">
              <EmptyState icon="campaign" title="No announcements" description="Official school notices will appear here." />
            </div>
          ) : (
            <div className="mt-5 flex flex-col gap-3">
              {announcements.map((item) => (
                <article key={item.id} className="rounded-xl border border-outline-variant bg-surface-container-low p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                        <span className="material-symbols-outlined text-[20px]">campaign</span>
                      </span>
                      <div>
                        <h4 className="text-base font-bold text-on-surface">{item.subject}</h4>
                        {item.body && <p className="mt-1 text-sm text-on-surface-variant">{item.body}</p>}
                      </div>
                    </div>
                    <StatusPill status={item.status} />
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-outline-variant pt-3 text-xs text-outline">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px]">groups</span>
                      {item.audience} · {item.recipients} recipients
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px]">calendar_today</span>
                      {item.date}
                    </span>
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
