import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ParentLayout from '../../layouts/ParentLayout'
import { CHILDREN, perfClass } from './parentPortalData'
import { useParentPortal } from './parentPortalContext'

export default function Marks() {
  const { currentChild, selectedChildId, selectChild, openExportModal, globalQuery } = useParentPortal()
  const [filter, setFilter] = useState<'all' | 'excellent' | 'good' | 'needs-work'>('all')
  const [search, setSearch] = useState('')
  const [term, setTerm] = useState('all')

  useEffect(() => {
    setSearch(globalQuery)
  }, [globalQuery])

  const term4 = currentChild.marks.filter((m) => m.term === 'Term 4')
  const top = [...term4].sort((a, b) => b.score - a.score)[0]
  const low = [...term4].sort((a, b) => a.score - b.score)[0]

  const excCount = currentChild.marks.filter((m) => perfClass(m.score) === 'excellent').length
  const goodCount = currentChild.marks.filter((m) => perfClass(m.score) === 'good').length
  const needCount = currentChild.marks.filter((m) => {
    const p = perfClass(m.score)
    return p === 'average' || p === 'risk'
  }).length

  const q = search.toLowerCase().trim()
  const filtered = currentChild.marks.filter((m) => {
    const matchTerm = term === 'all' || m.term === term
    const matchQ = !q || m.subject.toLowerCase().includes(q) || m.assessment.toLowerCase().includes(q) || m.teacher.toLowerCase().includes(q)
    const p = perfClass(m.score)
    const matchFilter = filter === 'all'
      || (filter === 'excellent' ? p === 'excellent' : filter === 'good' ? p === 'good' : (p === 'average' || p === 'risk'))
    return matchTerm && matchQ && matchFilter
  })

  return (
    <ParentLayout>
      <div className="page-header">
        <div>
          <div className="breadcrumb">
            <Link to="/parent">Dashboard</Link>
            <i className="ti ti-chevron-right" />
            <span>Marks</span>
          </div>
          <div className="page-title">Academic Results</div>
          <div className="page-subtitle">Term 4 assessment results shared by your children&apos;s teachers.</div>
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
            <i className="ti ti-download" /> Export Results
          </button>
        </div>
      </div>

      <div className="stat-grid-5">
        <div className="stat-card"><div><div className="stat-card-top"><div className="stat-icon-wrap blue"><i className="ti ti-star" /></div><span className="mini-badge">Term 4</span></div><div className="stat-lbl">Average</div><div className="stat-value">{currentChild.average}%</div><div className="stat-desc">Across all subjects</div></div></div>
        <div className="stat-card"><div><div className="stat-card-top"><div className="stat-icon-wrap green"><i className="ti ti-trophy" /></div><span className="mini-badge">Highest</span></div><div className="stat-lbl">Top Score</div><div className="stat-value">{top.score}%</div><div className="stat-desc">{top.subject}</div></div></div>
        <div className="stat-card"><div><div className="stat-card-top"><div className="stat-icon-wrap amber"><i className="ti ti-alert-triangle" /></div><span className="mini-badge">Lowest</span></div><div className="stat-lbl">Needs Support</div><div className="stat-value">{low.score}%</div><div className="stat-desc">{low.subject}</div></div></div>
        <div className="stat-card"><div><div className="stat-card-top"><div className="stat-icon-wrap purple"><i className="ti ti-list-check" /></div><span className="mini-badge">Captured</span></div><div className="stat-lbl">Assessments</div><div className="stat-value">{currentChild.marks.length}</div><div className="stat-desc">This term so far</div></div></div>
        <div className="stat-card"><div><div className="stat-card-top"><div className="stat-icon-wrap teal"><i className="ti ti-trending-up" /></div><span className="mini-badge">Progress</span></div><div className="stat-lbl">Vs Last Term</div><div className="stat-value">+2.1%</div><div className="stat-desc">Overall improvement</div></div></div>
      </div>

      <div className="table-card">
        <div className="table-filter-bar">
          <div className="filter-pills">
            <button type="button" className={`pill${filter === 'all' ? ' active' : ''}`} onClick={() => setFilter('all')}>All Subjects <span className="count">{currentChild.marks.length}</span></button>
            <button type="button" className={`pill${filter === 'excellent' ? ' active' : ''}`} onClick={() => setFilter('excellent')}>Excellent <span className="count">{excCount}</span></button>
            <button type="button" className={`pill${filter === 'good' ? ' active' : ''}`} onClick={() => setFilter('good')}>Good <span className="count">{goodCount}</span></button>
            <button type="button" className={`pill${filter === 'needs-work' ? ' active' : ''}`} onClick={() => setFilter('needs-work')}>Needs Work <span className="count">{needCount}</span></button>
          </div>
          <div className="table-controls">
            <div className="table-search">
              <i className="ti ti-search" />
              <input type="text" placeholder="Search subject..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <select className="select-sm" value={term} onChange={(e) => setTerm(e.target.value)}>
              <option value="all">All Terms</option>
              <option value="Term 4">Term 4</option>
              <option value="Term 3">Term 3</option>
            </select>
          </div>
        </div>
        <div className="responsive-table-wrap">
          <table>
            <thead>
              <tr>
                <th>Subject</th>
                <th>Assessment</th>
                <th>Term</th>
                <th>Date Shared</th>
                <th>Teacher</th>
                <th>Performance</th>
                <th style={{ textAlign: 'right' }}>Score</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 28, color: 'var(--faint)' }}>No results match your filters.</td></tr>
              ) : (
                filtered.map((m) => {
                  const p = perfClass(m.score)
                  return (
                    <tr key={`${m.subject}-${m.assessment}-${m.term}`}>
                      <td>
                        <div className="student-cell">
                          <div className="stu-avatar"><i className="ti ti-book" /></div>
                          <div>
                            <div className="stu-name">{m.subject}</div>
                            <div className="stu-id">{currentChild.name}</div>
                          </div>
                        </div>
                      </td>
                      <td>{m.assessment}</td>
                      <td><span className="grade-badge">{m.term}</span></td>
                      <td>{m.date}</td>
                      <td>{m.teacher}</td>
                      <td><span className={`mini-badge perf-${p}`}>{p.toUpperCase()}</span></td>
                      <td style={{ textAlign: 'right' }}><span className={`mini-badge perf-${p} mark-chip`}>{m.score}%</span></td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
        <div className="table-footer">
          <span className="page-info">Showing {filtered.length} of {currentChild.marks.length} results for {currentChild.name}</span>
          <div className="page-btns"><button type="button" className="page-btn active">1</button></div>
        </div>
      </div>
    </ParentLayout>
  )
}
