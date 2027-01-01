import { useNavigate } from 'react-router-dom'
import ParentLayout from '../../layouts/ParentLayout'
import { CHILDREN } from './parentPortalData'
import { useParentPortal } from './parentPortalContext'

export default function ParentDashboard() {
  const navigate = useNavigate()
  const {
    currentChild,
    selectedChildId,
    selectChild,
    unreadNoticesCount,
    unreadMessagesCount,
    openMessageModal,
    openExportModal,
    showToast,
  } = useParentPortal()

  const term4Marks = currentChild.marks.filter((m) => m.term === 'Term 4')
  const top = [...currentChild.marks].sort((a, b) => b.score - a.score)[0]
  const low = [...term4Marks].sort((a, b) => a.score - b.score)[0]
  const belowTarget = term4Marks.filter((m) => m.score < 70).length

  const uniqueSubjects: Array<{ subject: string; score: number }> = []
  currentChild.marks.forEach((m) => {
    if (!uniqueSubjects.some((x) => x.subject === m.subject)) {
      uniqueSubjects.push({ subject: m.subject, score: m.score })
    }
  })

  const dateStr = new Date().toLocaleDateString('en-ZA', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  const feed = [
    { icon: 'ti-star', color: 'green', title: `${top.subject} · ${top.score}%`, desc: `${top.assessment} result shared by ${top.teacher}.`, time: top.date, to: '/parent/marks' },
    { icon: 'ti-speakerphone', color: 'amber', title: 'Term 4 exam timetable released', desc: 'Official examination schedule now available on the portal.', time: '25m ago', to: '/parent/announcements' },
    { icon: 'ti-message', color: 'blue', title: `Message from ${currentChild.teacher}`, desc: `Update on ${currentChild.name.split(' ')[0]}’s progress this term.`, time: 'Yesterday', to: '/parent/messages' },
  ]

  return (
    <ParentLayout showFullFooter>
      <div className="page-header">
        <div>
          <div className="page-title">Sawubona, Mr. Mthembu</div>
          <div className="page-subtitle">Here is how your children are doing at Westridge High School this term.</div>
        </div>
        <div className="header-actions">
          <div className="date-chip"><i className="ti ti-calendar" /><span>{dateStr}</span></div>
          <button type="button" className="btn-outline" onClick={openExportModal}><i className="ti ti-download" /> Download Report</button>
          <button type="button" className="btn-navy" onClick={() => openMessageModal()}><i className="ti ti-message" /> Message Teacher</button>
        </div>
      </div>

      <div className="child-switch">
        {CHILDREN.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`child-chip${selectedChildId === c.id ? ' active' : ''}`}
            onClick={() => selectChild(c.id)}
          >
            {c.name.split(' ')[0]} · Grade {c.stream}
          </button>
        ))}
      </div>

      <div className="pulse-bar">
        <div className="pulse-item">
          <div className="pulse-icon"><i className="ti ti-calendar-check" /></div>
          <div className="pulse-info"><span className="pulse-label">Attendance Rate</span><span className="pulse-val">{currentChild.attendance}%</span></div>
        </div>
        <div className="pulse-item">
          <div className="pulse-icon"><i className="ti ti-star" /></div>
          <div className="pulse-info"><span className="pulse-label">Term Average</span><span className="pulse-val">{currentChild.average}%</span></div>
        </div>
        <div className="pulse-item">
          <div className="pulse-icon"><i className="ti ti-books" /></div>
          <div className="pulse-info"><span className="pulse-label">Subjects</span><span className="pulse-val">{currentChild.subjects}</span></div>
        </div>
        <div className="pulse-item">
          <div className="pulse-icon"><i className="ti ti-speakerphone" /></div>
          <div className="pulse-info">
            <span className="pulse-label">Unread Notices</span>
            <span className="pulse-val">{unreadNoticesCount} <small>{unreadNoticesCount === 1 ? 'new notice' : 'new this week'}</small></span>
          </div>
        </div>
      </div>

      <div className="stat-grid-5">
        <div className="stat-card" onClick={() => navigate('/parent/attendance')}>
          <div>
            <div className="stat-card-top"><div className="stat-icon-wrap blue"><i className="ti ti-calendar-check" /></div><span className="mini-badge">Term 4</span></div>
            <div className="stat-lbl">Attendance</div>
            <div className="stat-value">{currentChild.attendance}%</div>
            <div className="stat-desc">Days attended this term</div>
          </div>
          <div className="stat-sub green"><i className="ti ti-trending-up" /><span>Above school target</span></div>
        </div>

        <div className="stat-card" onClick={() => navigate('/parent/marks')}>
          <div>
            <div className="stat-card-top"><div className="stat-icon-wrap green"><i className="ti ti-star" /></div><span className="mini-badge">Latest</span></div>
            <div className="stat-lbl">Term Average</div>
            <div className="stat-value">{currentChild.average}%</div>
            <div className="stat-desc">Across all subjects</div>
          </div>
          <div className="stat-sub green"><i className="ti ti-trending-up" /><span>+2.1% from last term</span></div>
        </div>

        <div className="stat-card" onClick={() => navigate('/parent/marks')}>
          <div>
            <div className="stat-card-top"><div className="stat-icon-wrap purple"><i className="ti ti-trophy" /></div><span className="mini-badge">Best</span></div>
            <div className="stat-lbl">Top Subject</div>
            <div className="stat-value" style={{ fontSize: 20 }}>{top.subject}</div>
            <div className="stat-desc">{top.score}% achieved</div>
          </div>
          <div className="stat-sub blue"><i className="ti ti-award" /><span>Consistent performance</span></div>
        </div>

        <div className="stat-card priority" onClick={() => navigate('/parent/marks')}>
          <div>
            <div className="stat-card-top">
              <div className="stat-icon-wrap amber"><i className="ti ti-alert-triangle" /></div>
              <span className="mini-badge amber">{belowTarget > 0 ? 'Support' : 'On Track'}</span>
            </div>
            <div className="stat-lbl amber">{belowTarget > 0 ? 'Needs Attention' : 'Lowest Term Mark'}</div>
            <div className="stat-value" style={{ color: 'var(--amber-soft)' }}>
              {belowTarget > 0 ? `${belowTarget} ${belowTarget === 1 ? 'subject' : 'subjects'}` : `${low.score}%`}
            </div>
            <div className="stat-desc">{belowTarget > 0 ? `${low.subject} · ${low.score}%` : low.subject}</div>
          </div>
          <div className="stat-sub amber"><i className="ti ti-info-circle" /><span>{belowTarget > 0 ? 'Teacher notified' : 'All subjects above 70%'}</span></div>
        </div>

        <div className="stat-card" onClick={() => navigate('/parent/messages')}>
          <div>
            <div className="stat-card-top">
              <div className="stat-icon-wrap teal"><i className="ti ti-message" /></div>
              <span className="mini-badge">{unreadMessagesCount ? `${unreadMessagesCount} New` : 'All Read'}</span>
            </div>
            <div className="stat-lbl">Messages</div>
            <div className="stat-value">{unreadMessagesCount}</div>
            <div className="stat-desc">From class teachers</div>
          </div>
          <div className="stat-sub blue"><i className="ti ti-clock" /><span>Latest yesterday</span></div>
        </div>
      </div>

      <div>
        <div className="section-head">
          <div>
            <div className="section-title">Subject Performance</div>
            <div className="section-subtitle">{currentChild.name} · Grade {currentChild.stream} · Term 4</div>
          </div>
          <button type="button" className="btn-outline" style={{ padding: '7px 14px', fontSize: 12 }} onClick={() => navigate('/parent/marks')}>View All Marks →</button>
        </div>
        <div className="overview-card">
          <div className="card-head">
            <span className="card-head-title"><i className="ti ti-chart-bar" /> Average by Subject</span>
            <span className="card-badge">{currentChild.subjects} subjects</span>
          </div>
          <div className="grade-bars">
            {uniqueSubjects.map((m) => (
              <div className="subject-bar" key={m.subject}>
                <span className="grade-row-label">{m.subject}</span>
                <div className="grade-track">
                  <div className={`grade-fill${m.score < 70 ? ' alt' : ''}`} style={{ width: `${Math.min(100, Math.round(m.score))}%` }} />
                </div>
                <span className="grade-value">{m.score}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bottom-grid">
        <div>
          <div className="section-head" style={{ marginBottom: 12 }}>
            <div>
              <span className="section-title">Recent Results &amp; Notices</span>
              <div className="section-subtitle">Latest academic and school updates</div>
            </div>
            <button type="button" className="btn-outline" style={{ padding: '6px 12px', fontSize: 11.5 }} onClick={() => navigate('/parent/announcements')}>All Notices →</button>
          </div>
          <div className="activity-list">
            {feed.map((f) => (
              <div className="activity-item" key={f.title} onClick={() => navigate(f.to)}>
                <div className={`activity-icon ${f.color}`}><i className={`ti ${f.icon}`} /></div>
                <div className="activity-body">
                  <div className="activity-row"><span className="activity-title">{f.title}</span><span className="activity-time">{f.time}</span></div>
                  <div className="activity-desc">{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="overview-card" style={{ padding: 18 }}>
            <div className="section-title" style={{ fontSize: 15, marginBottom: 12 }}>Quick Access</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button type="button" className="btn-outline" style={{ justifyContent: 'flex-start', padding: '11px 14px', borderRadius: 'var(--r-md)' }} onClick={() => navigate('/parent/marks')}><i className="ti ti-star" style={{ color: 'var(--primary)' }} /> View Term Marks</button>
              <button type="button" className="btn-outline" style={{ justifyContent: 'flex-start', padding: '11px 14px', borderRadius: 'var(--r-md)' }} onClick={() => navigate('/parent/attendance')}><i className="ti ti-calendar-check" style={{ color: 'var(--green)' }} /> Check Attendance</button>
              <button type="button" className="btn-outline" style={{ justifyContent: 'flex-start', padding: '11px 14px', borderRadius: 'var(--r-md)' }} onClick={() => navigate('/parent/calendar')}><i className="ti ti-calendar-event" style={{ color: 'var(--purple)' }} /> School Calendar</button>
              <button type="button" className="btn-outline" style={{ justifyContent: 'flex-start', padding: '11px 14px', borderRadius: 'var(--r-md)' }} onClick={() => openMessageModal()}><i className="ti ti-message" style={{ color: 'var(--amber)' }} /> Contact a Teacher</button>
            </div>
          </div>

          <div
            className="session-card"
            style={{
              background: 'linear-gradient(135deg,var(--surface-lowest) 0%,var(--surface-mid) 100%)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--r-lg)',
              padding: 20,
              color: 'var(--text)',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 6, color: 'var(--primary)' }}>
                <i className="ti ti-calendar-event" /> Upcoming Event
              </strong>
              <span style={{ fontSize: 10.5, fontWeight: 700, padding: '3px 9px', background: 'var(--amber)', color: 'var(--on-amber)', borderRadius: 'var(--r-full)' }}>21 Nov</span>
            </div>
            <div style={{ fontSize: 16, fontWeight: 700 }}>Parent–Teacher Conference</div>
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>Friday, 21 November · 14:00 – 17:00 · School Hall</div>
            <button
              type="button"
              style={{
                alignSelf: 'flex-start',
                marginTop: 4,
                padding: '9px 16px',
                border: 'none',
                borderRadius: 'var(--r-full)',
                background: 'var(--amber)',
                color: 'var(--on-amber)',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
              }}
              onClick={() => showToast('Conference slot request sent. We will confirm shortly.', 'var(--green-bg)')}
            >
              Book a Slot →
            </button>
          </div>
        </div>
      </div>
    </ParentLayout>
  )
}
