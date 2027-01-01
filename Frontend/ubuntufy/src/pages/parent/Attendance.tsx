import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ParentLayout from '../../layouts/ParentLayout'
import { ATT_LOG, CHILDREN } from './parentPortalData'
import { useParentPortal } from './parentPortalContext'

export default function Attendance() {
  const { currentChild, selectedChildId, selectChild, openExportModal, globalQuery } = useParentPortal()
  const [search, setSearch] = useState('')

  useEffect(() => {
    setSearch(globalQuery)
  }, [globalQuery])

  const totalDays = currentChild.present + currentChild.late + currentChild.absent
  const pEnd = Math.round((currentChild.present / totalDays) * 100)
  const lEnd = Math.round(((currentChild.present + currentChild.late) / totalDays) * 100)

  const q = search.toLowerCase().trim()
  const filteredLog = ATT_LOG.filter((a) => !q || a.date.toLowerCase().includes(q) || a.status.toLowerCase().includes(q) || a.note.toLowerCase().includes(q))

  return (
    <ParentLayout>
      <div className="page-header">
        <div>
          <div className="breadcrumb">
            <Link to="/parent">Dashboard</Link>
            <i className="ti ti-chevron-right" />
            <span>Attendance</span>
          </div>
          <div className="page-title">Attendance Record</div>
          <div className="page-subtitle">Term 4 attendance summary and daily register for your children.</div>
        </div>
        <div className="header-actions">
          <div className="child-switch">
            {CHILDREN.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`child-chip${selectedChildId === c.id ? ' active' : ''}`}
                onClick={() => selectChild(c.id)}
              >
                {c.name.split(' ')[0]} · {c.stream}
              </button>
            ))}
          </div>
          <button type="button" className="btn-outline" onClick={openExportModal}>
            <i className="ti ti-download" /> Download Record
          </button>
        </div>
      </div>

      <div className="stat-grid-5">
        <div className="stat-card">
          <div>
            <div className="stat-card-top"><div className="stat-icon-wrap blue"><i className="ti ti-calendar-check" /></div><span className="mini-badge">Term 4</span></div>
            <div className="stat-lbl">Attendance Rate</div>
            <div className="stat-value">{currentChild.attendance}%</div>
            <div className="stat-desc">Above 90% target</div>
          </div>
          <div className="stat-sub green"><i className="ti ti-circle-check" /><span>Good standing</span></div>
        </div>
        <div className="stat-card"><div><div className="stat-card-top"><div className="stat-icon-wrap green"><i className="ti ti-circle-check" /></div><span className="mini-badge">Present</span></div><div className="stat-lbl">Days Present</div><div className="stat-value">{currentChild.present}</div><div className="stat-desc">Of {totalDays} school days</div></div></div>
        <div className="stat-card"><div><div className="stat-card-top"><div className="stat-icon-wrap amber"><i className="ti ti-clock" /></div><span className="mini-badge">Late</span></div><div className="stat-lbl">Days Late</div><div className="stat-value">{currentChild.late}</div><div className="stat-desc">Mostly Mondays</div></div></div>
        <div className="stat-card"><div><div className="stat-card-top"><div className="stat-icon-wrap red"><i className="ti ti-x" /></div><span className="mini-badge">Absent</span></div><div className="stat-lbl">Days Absent</div><div className="stat-value">{currentChild.absent}</div><div className="stat-desc">All authorised</div></div></div>
        <div className="stat-card"><div><div className="stat-card-top"><div className="stat-icon-wrap purple"><i className="ti ti-calendar" /></div><span className="mini-badge">Remaining</span></div><div className="stat-lbl">School Days Left</div><div className="stat-value">12</div><div className="stat-desc">Until term ends</div></div></div>
      </div>

      <div className="charts-grid">
        <div className="overview-card">
          <div className="card-head">
            <span className="card-head-title"><i className="ti ti-chart-pie" /> Term Breakdown</span>
            <span className="card-badge">{currentChild.name.split(' ')[0]} · {currentChild.stream}</span>
          </div>
          <div className="gender-wrap">
            <div
              className="donut"
              style={{ background: `conic-gradient(var(--green-dim) 0 ${pEnd}%, var(--amber) ${pEnd}% ${lEnd}%, var(--red-bg) ${lEnd}% 100%)` }}
            >
              <div className="donut-inner"><strong>{Math.round(currentChild.attendance)}%</strong><span>Attendance</span></div>
            </div>
            <div className="gender-stats">
              <div className="gender-box">
                <div className="gender-icon" style={{ background: 'var(--green-bg)', color: 'var(--green)' }}><i className="ti ti-circle-check" /></div>
                <div className="gender-data"><span className="gender-num">{currentChild.present}</span><span className="gender-lbl">Present days</span></div>
              </div>
              <div className="gender-box">
                <div className="gender-icon" style={{ background: 'var(--amber-bg)', color: 'var(--amber-soft)' }}><i className="ti ti-clock" /></div>
                <div className="gender-data"><span className="gender-num">{currentChild.late}</span><span className="gender-lbl">Late days</span></div>
              </div>
              <div className="gender-box">
                <div className="gender-icon" style={{ background: 'var(--red-bg)', color: 'var(--red)' }}><i className="ti ti-x" /></div>
                <div className="gender-data"><span className="gender-num">{currentChild.absent}</span><span className="gender-lbl">Absent days</span></div>
              </div>
            </div>
          </div>
        </div>

        <div className="overview-card">
          <div className="card-head">
            <span className="card-head-title"><i className="ti ti-chart-bar" /> Attendance by Term</span>
            <span className="card-badge">2026</span>
          </div>
          <div className="grade-bars">
            {['Term 1', 'Term 2', 'Term 3', 'Term 4'].map((t, i) => (
              <div className="grade-row" key={t}>
                <span className="grade-row-label">{t}</span>
                <div className="grade-track"><div className={`grade-fill${i === 3 ? ' alt' : ''}`} style={{ width: `${currentChild.termAtt[i]}%` }} /></div>
                <span className="grade-value">{currentChild.termAtt[i]}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="table-card">
        <div className="table-filter-bar">
          <div className="filter-pills"><button type="button" className="pill active">Recent Register</button></div>
          <div className="table-controls">
            <div className="table-search">
              <i className="ti ti-search" />
              <input type="text" placeholder="Search date..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
          </div>
        </div>
        <div className="responsive-table-wrap">
          <table>
            <thead>
              <tr>
                <th>School Day</th>
                <th>Status</th>
                <th>Arrival</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {filteredLog.length === 0 ? (
                <tr><td colSpan={4} style={{ textAlign: 'center', padding: 24, color: 'var(--faint)' }}>No matching attendance entries.</td></tr>
              ) : (
                filteredLog.map((a) => {
                  const cls = a.status === 'Present' ? 'approved' : a.status === 'Late' ? 'pending' : 'incomplete'
                  return (
                    <tr key={a.date}>
                      <td><strong>{a.date}</strong></td>
                      <td><span className={`status-pill ${cls}`}>{a.status}</span></td>
                      <td>{a.arrival}</td>
                      <td>{a.note}</td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
        <div className="table-footer">
          <span className="page-info">Records are supplied by the school attendance register.</span>
        </div>
      </div>
    </ParentLayout>
  )
}
