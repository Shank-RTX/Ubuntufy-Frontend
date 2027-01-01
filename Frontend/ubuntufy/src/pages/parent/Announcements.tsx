import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ParentLayout from '../../layouts/ParentLayout'
import type { ParentNoticeRecord } from './parentPortalData'
import { useParentPortal } from './parentPortalContext'

export default function Announcements() {
  const { notices, unreadNoticesCount, markNoticeRead, markAllRead, globalQuery } = useParentPortal()
  const [filter, setFilter] = useState<'all' | 'unread' | 'School' | 'Teacher'>('all')
  const [selected, setSelected] = useState<ParentNoticeRecord | null>(null)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  const q = globalQuery.toLowerCase().trim()
  const list = notices.filter((n) => {
    const matchFilter = filter === 'all' || (filter === 'unread' ? n.unread : n.category === filter)
    const matchQ = !q || `${n.title} ${n.body} ${n.category}`.toLowerCase().includes(q)
    return matchFilter && matchQ
  })

  function openNotice(n: ParentNoticeRecord) {
    setSelected(n)
    markNoticeRead(n.id)
  }

  return (
    <ParentLayout>
      <div className="page-header">
        <div>
          <div className="breadcrumb">
            <Link to="/parent">Dashboard</Link>
            <i className="ti ti-chevron-right" />
            <span>Announcements</span>
          </div>
          <div className="page-title">School Announcements</div>
          <div className="page-subtitle">Official notices from the school and your children&apos;s teachers.</div>
        </div>
        <button type="button" className="btn-outline" onClick={markAllRead}>
          <i className="ti ti-check" /> Mark All Read
        </button>
      </div>

      <div className="filter-pills">
        <button type="button" className={`pill${filter === 'all' ? ' active' : ''}`} onClick={() => setFilter('all')}>All Notices <span className="count">{notices.length}</span></button>
        <button type="button" className={`pill${filter === 'unread' ? ' active' : ''}`} onClick={() => setFilter('unread')}>Unread <span className="count">{unreadNoticesCount}</span></button>
        <button type="button" className={`pill${filter === 'School' ? ' active' : ''}`} onClick={() => setFilter('School')}>School</button>
        <button type="button" className={`pill${filter === 'Teacher' ? ' active' : ''}`} onClick={() => setFilter('Teacher')}>Teacher</button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {list.length === 0 ? (
          <div className="overview-card" style={{ textAlign: 'center', padding: 40, color: 'var(--faint)' }}>
            No notices match your filter.
          </div>
        ) : (
          list.map((n) => (
            <div key={n.id} className={`parent-notice${n.unread ? ' unread' : ''}`} onClick={() => openNotice(n)}>
              <div className="notice-icon"><i className={`ti ${n.category === 'Teacher' ? 'ti-message' : 'ti-speakerphone'}`} /></div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="activity-row">
                  <strong style={{ fontSize: 13.5, color: 'var(--text)' }}>{n.title}</strong>
                  <span className="activity-time">{n.date}</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--faint)', marginTop: 5 }}>
                  {n.category} · {n.unread ? 'Unread' : 'Read'}
                </div>
              </div>
              {n.unread && <span className="notice-badge">NEW</span>}
            </div>
          ))
        )}
      </div>

      <div className={`overlay${selected ? ' open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setSelected(null) }}>
        {selected && (
          <div className="sheet">
            <div className="sheet-hd">
              <span className="sheet-title">{selected.title}</span>
              <button type="button" className="sheet-close" onClick={() => setSelected(null)}><i className="ti ti-x" /></button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <span className="mini-badge">{selected.category}</span>
              <span style={{ fontSize: 11.5, color: 'var(--faint)' }}>{selected.date}</span>
            </div>
            <div style={{ fontSize: 13.5, lineHeight: 1.7, color: 'var(--muted)' }}>{selected.body}</div>
            <div className="sheet-actions">
              <button type="button" className="btn-navy" style={{ flex: 1 }} onClick={() => setSelected(null)}>
                <i className="ti ti-check" /> Got It
              </button>
            </div>
          </div>
        )}
      </div>
    </ParentLayout>
  )
}
