import { Link } from 'react-router-dom'
import ParentLayout from '../../layouts/ParentLayout'
import { CHILDREN, parentInitials } from './parentPortalData'
import { useParentPortal } from './parentPortalContext'

export default function ChildSummary() {
  const { openChildDrawer, openExportModal } = useParentPortal()

  return (
    <ParentLayout>
      <div className="page-header">
        <div>
          <div className="breadcrumb">
            <Link to="/parent">Dashboard</Link>
            <i className="ti ti-chevron-right" />
            <span>My Children</span>
          </div>
          <div className="page-title">My Children</div>
          <div className="page-subtitle">Read-only overview of your children&apos;s academic records and school progress.</div>
        </div>
        <button type="button" className="btn-outline" onClick={openExportModal}>
          <i className="ti ti-download" /> Download Profiles
        </button>
      </div>

      <div className="readonly-note">
        <i className="ti ti-lock" /> Records are maintained by the school. Please contact your child&apos;s teacher to request corrections.
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {CHILDREN.map((c) => {
          const top = [...c.marks].sort((a, b) => b.score - a.score)[0]
          return (
            <div key={c.id} className="child-card" onClick={() => openChildDrawer(c.id)}>
              <div className="child-avatar">{parentInitials(c.name)}</div>
              <div style={{ flex: 1 }}>
                <div className="activity-row">
                  <strong style={{ fontSize: 18, color: 'var(--text)' }}>{c.name}</strong>
                  <span className="status-pill approved"><i className="ti ti-circle-check" /> Active</span>
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 4 }}>
                  Grade {c.stream} · {c.teacher} · Westridge High School
                </div>
                <div className="child-stats">
                  <div className="child-stat"><strong>{c.attendance}%</strong><span>Attendance</span></div>
                  <div className="child-stat"><strong>{c.average}%</strong><span>Term Average</span></div>
                  <div className="child-stat"><strong>{c.subjects}</strong><span>Subjects</span></div>
                  <div className="child-stat"><strong>{top.score}%</strong><span>Top Result · {top.subject}</span></div>
                </div>
              </div>
              <button
                type="button"
                className="btn-outline"
                style={{ alignSelf: 'center' }}
                onClick={(e) => { e.stopPropagation(); openChildDrawer(c.id) }}
              >
                <i className="ti ti-eye" /> View Profile
              </button>
            </div>
          )
        })}
      </div>
    </ParentLayout>
  )
}
