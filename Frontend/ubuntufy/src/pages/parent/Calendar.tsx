import { Link } from 'react-router-dom'
import ParentLayout from '../../layouts/ParentLayout'
import { EVENTS, eventTypeClass } from './parentPortalData'
import { useParentPortal } from './parentPortalContext'

export default function Calendar() {
  const { showToast } = useParentPortal()

  return (
    <ParentLayout>
      <div className="page-header">
        <div>
          <div className="breadcrumb">
            <Link to="/parent">Dashboard</Link>
            <i className="ti ti-chevron-right" />
            <span>School Calendar</span>
          </div>
          <div className="page-title">Term 4 Calendar</div>
          <div className="page-subtitle">Key dates, assessments and school events for Westridge High School.</div>
        </div>
        <div className="count-chip">
          <i className="ti ti-calendar-event" />
          <strong>Term 4</strong> 2026
        </div>
      </div>

      <div className="events-grid">
        {EVENTS.map((e) => (
          <div key={`${e.day}-${e.month}-${e.title}`} className="overview-card event-card" style={{ padding: '14px 18px' }}>
            <div className="event-date">
              <strong>{e.day}</strong>
              <span>{e.month}</span>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="activity-row">
                <strong style={{ fontSize: 14, color: 'var(--text)' }}>{e.title}</strong>
                <span className={`event-type ${eventTypeClass(e.type)}`}>{e.type}</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>{e.detail}</div>
            </div>
            <button
              type="button"
              className="tpl-btn"
              onClick={() => showToast(`Reminder set for ${e.title}`, 'var(--surface-mid)')}
            >
              <i className="ti ti-bell-plus" /> Remind Me
            </button>
          </div>
        ))}
      </div>
    </ParentLayout>
  )
}
