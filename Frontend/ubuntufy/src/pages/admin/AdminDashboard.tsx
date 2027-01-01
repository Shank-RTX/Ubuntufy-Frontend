import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import AdminLayout from '../../layouts/AdminLayout'
import { useStudents } from '../../hooks/useStudents'
import {
  ACTIVITY,
  CLASSES,
  GRADE_DATA,
  GRADE_OPTIONS,
  INITIAL_NOTICES,
  INITIAL_REGISTRATIONS,
  type AdmissionRecord,
  type AdmissionStatus,
} from './adminDashboardData'
import { useAdminShell } from './adminShellContext'
import './styles/dashboard.css'

const REG_PAGE_SIZE = 6

const ACTIVITY_TABLER: Record<string, string> = {
  person_add: 'ti-user-plus',
  badge: 'ti-user-check',
  school: 'ti-school',
  description: 'ti-notes',
  calendar_check: 'ti-calendar-check',
  campaign: 'ti-speakerphone',
}

const NOTICE_TABLER: Record<string, string> = {
  person_add: 'ti-user-plus',
  warning: 'ti-alert-triangle',
  fact_check: 'ti-clipboard-check',
  cloud_done: 'ti-database-export',
  event: 'ti-calendar-event',
}

function fmtDate(iso: string) {
  const d = new Date(`${iso}T00:00:00`)
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString('en-ZA', { day: '2-digit', month: 'short', year: 'numeric' })
}

function AdminDashboardInner({
  admitOpen,
  setAdmitOpen,
  classesOpen,
  setClassesOpen,
  registrations,
  setRegistrations,
}: {
  admitOpen: boolean
  setAdmitOpen: (v: boolean) => void
  classesOpen: boolean
  setClassesOpen: (v: boolean) => void
  registrations: AdmissionRecord[]
  setRegistrations: React.Dispatch<React.SetStateAction<AdmissionRecord[]>>
}) {
  const navigate = useNavigate()
  const { addStudent } = useStudents()
  const { globalQuery, showToast, openNotifDropdown, setPendingCount, unreadCount } = useAdminShell()

  const [regFilter, setRegFilter] = useState<'all' | AdmissionStatus>('all')
  const [regGrade, setRegGrade] = useState('all')
  const [regSearch, setRegSearch] = useState('')
  const [regPage, setRegPage] = useState(1)
  const [genderFilter, setGenderFilter] = useState<'all' | 'male' | 'female'>('all')
  const [exportOpen, setExportOpen] = useState(false)
  const [reportType, setReportType] = useState('Learner Demographics & Census Register')
  const [reportGrade, setReportGrade] = useState('all')
  const [admitName, setAdmitName] = useState('')
  const [admitGrade, setAdmitGrade] = useState('Grade 8')
  const [admitClass, setAdmitClass] = useState('8A')
  const [admitGuardian, setAdmitGuardian] = useState('')
  const [admitPhone, setAdmitPhone] = useState('')

  const currentDate = useMemo(
    () => new Date().toLocaleDateString('en-ZA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    [],
  )

  const counts = useMemo(() => ({
    all: registrations.length,
    'Pending Review': registrations.filter((r) => r.status === 'Pending Review').length,
    Approved: registrations.filter((r) => r.status === 'Approved').length,
    'Incomplete Docs': registrations.filter((r) => r.status === 'Incomplete Docs').length,
  }), [registrations])

  useEffect(() => {
    setPendingCount(counts['Pending Review'])
  }, [counts, setPendingCount])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setExportOpen(false)
        setAdmitOpen(false)
        setClassesOpen(false)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [setAdmitOpen, setClassesOpen])

  const filteredRegistrations = useMemo(() => {
    const q = regSearch.trim().toLowerCase()
    const gq = globalQuery.trim().toLowerCase()
    return registrations.filter((r) => {
      const hay = `${r.name} ${r.id} ${r.guardian} ${r.grade} ${r.className} ${r.status}`.toLowerCase()
      return (regFilter === 'all' || r.status === regFilter)
        && (regGrade === 'all' || r.grade === regGrade)
        && (!q || hay.includes(q))
        && (!gq || hay.includes(gq))
    })
  }, [registrations, regFilter, regGrade, regSearch, globalQuery])

  const totalPages = Math.max(1, Math.ceil(filteredRegistrations.length / REG_PAGE_SIZE))
  const safePage = Math.min(regPage, totalPages)
  const visibleRegistrations = filteredRegistrations.slice((safePage - 1) * REG_PAGE_SIZE, safePage * REG_PAGE_SIZE)

  const gq = globalQuery.trim().toLowerCase()
  const visibleClasses = CLASSES.filter((c) => !gq || `${c.name} ${c.grade} ${c.teacher}`.toLowerCase().includes(gq))
  const visibleActivity = ACTIVITY.filter((a) => !gq || `${a.title} ${a.desc} ${a.user}`.toLowerCase().includes(gq))

  function scrollToAdmissions() {
    document.getElementById('admissions-section')?.scrollIntoView({ behavior: 'smooth' })
  }

  function submitAdmitStudent(e: FormEvent) {
    e.preventDefault()
    const name = admitName.trim()
    if (!name) return
    const newId = `UB-2026-0${909 + registrations.length - INITIAL_REGISTRATIONS.length}`
    const today = new Date().toISOString().slice(0, 10)
    const rec: AdmissionRecord = {
      id: newId,
      name,
      grade: admitGrade,
      className: admitClass.trim() || '8A',
      guardian: admitGuardian.trim(),
      phone: admitPhone.trim(),
      date: today,
      status: 'Pending Review',
    }
    setRegistrations((prev) => [rec, ...prev])
    setRegPage(1)
    setAdmitOpen(false)
    setAdmitName('')
    setAdmitGuardian('')
    setAdmitPhone('')
    void addStudent({
      name,
      grade: rec.grade,
      className: rec.className,
      parentName: rec.guardian || 'Guardian',
      phone: rec.phone || '+27 00 000 0000',
      email: '',
    }).catch(() => undefined)
    showToast(`Admission submitted for ${name} (${newId}).`)
  }

  function generateReport() {
    setExportOpen(false)
    showToast(`${reportType} (${reportGrade === 'all' ? 'all grades' : `Grade ${reportGrade}`}) generated as a prototype report.`)
  }

  return (
    <div className="adm-dashboard" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header">
        <div>
          <div className="greet" id="greeting">Sawubona, Principal Khumalo</div>
          <div className="greet-sub">
            Welcome back to your administration dashboard. Here is your school&apos;s daily operational and academic overview.
          </div>
        </div>
        <div className="header-actions">
          <div className="date-chip">
            <i className="ti ti-calendar" aria-hidden="true" />
            <span>{currentDate}</span>
          </div>
          <button type="button" className="btn-outline" onClick={() => setExportOpen(true)}>
            <i className="ti ti-download" aria-hidden="true" /> Export Census
          </button>
          <button type="button" className="btn-navy" onClick={() => setAdmitOpen(true)}>
            <i className="ti ti-user-plus" aria-hidden="true" /> + Admit Student
          </button>
        </div>
      </div>

      <div className="pulse-bar">
        <div className="pulse-item">
          <div className="pulse-icon"><i className="ti ti-users-group" /></div>
          <div className="pulse-info">
            <span className="pulse-label">Today&apos;s Learner Attendance</span>
            <span className="pulse-val">95.2% <small>(1,188 / 1,248)</small></span>
          </div>
        </div>
        <div className="pulse-item">
          <div className="pulse-icon"><i className="ti ti-user-check" /></div>
          <div className="pulse-info">
            <span className="pulse-label">Educator Attendance</span>
            <span className="pulse-val">96.5% <small>(56 / 58 on duty)</small></span>
          </div>
        </div>
        <div className="pulse-item">
          <div className="pulse-icon"><i className="ti ti-device-mobile" /></div>
          <div className="pulse-info">
            <span className="pulse-label">SMS Gateway Health</span>
            <span className="pulse-val">Online <small>(4,820 credits)</small></span>
          </div>
        </div>
        <div className="pulse-item">
          <div className="pulse-icon"><i className="ti ti-cloud-check" /></div>
          <div className="pulse-info">
            <span className="pulse-label">SA-SAMS Sync Status</span>
            <span className="pulse-val">Synced <small>(Today, 08:30)</small></span>
          </div>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card" onClick={scrollToAdmissions}>
          <div>
            <div className="stat-card-top">
              <div className="stat-icon-wrap blue"><i className="ti ti-users" /></div>
              <span className="mini-badge">Active</span>
            </div>
            <div className="stat-lbl">Total Students</div>
            <div className="stat-value">1,248</div>
            <div className="stat-desc">Enrolled across Grades 8–12</div>
          </div>
          <div className="stat-sub green"><i className="ti ti-trending-up" /><span>+42 (+3.5%) vs last term</span></div>
        </div>

        <div className="stat-card" onClick={() => navigate('/admin/teachers')}>
          <div>
            <div className="stat-card-top">
              <div className="stat-icon-wrap green"><i className="ti ti-school" /></div>
              <span className="mini-badge">100% Staffed</span>
            </div>
            <div className="stat-lbl">Total Teachers</div>
            <div className="stat-value">58</div>
            <div className="stat-desc">52 Academic · 6 Administrative</div>
          </div>
          <div className="stat-sub green"><i className="ti ti-check" /><span>56 present on duty today</span></div>
        </div>

        <div className="stat-card" onClick={() => setClassesOpen(true)}>
          <div>
            <div className="stat-card-top">
              <div className="stat-icon-wrap purple"><i className="ti ti-chalkboard" /></div>
              <span className="mini-badge">5 Grades</span>
            </div>
            <div className="stat-lbl">Total Classes</div>
            <div className="stat-value">36</div>
            <div className="stat-desc">Active class streams in session</div>
          </div>
          <div className="stat-sub blue"><i className="ti ti-info-circle" /><span>Avg 34.6 learners / class</span></div>
        </div>

        <div className="stat-card" onClick={scrollToAdmissions}>
          <div>
            <div className="stat-card-top">
              <div className="stat-icon-wrap teal"><i className="ti ti-id-badge-2" /></div>
              <span className="mini-badge">97.4%</span>
            </div>
            <div className="stat-lbl">Active Enrollments</div>
            <div className="stat-value">1,215</div>
            <div className="stat-desc">Fully registered &amp; confirmed</div>
          </div>
          <div className="stat-sub amber"><i className="ti ti-clock" /><span>33 pending docs / biometric</span></div>
        </div>

        <div className="stat-card priority" onClick={scrollToAdmissions}>
          <div>
            <div className="stat-card-top">
              <div className="stat-icon-wrap amber"><i className="ti ti-user-plus" /></div>
              <span className="mini-badge amber">Action Needed</span>
            </div>
            <div className="stat-lbl amber">Pending Admissions</div>
            <div className="stat-value" style={{ color: 'var(--amber-soft)' }}>{counts['Pending Review']}</div>
            <div className="stat-desc">Applications awaiting sign-off</div>
          </div>
          <div className="stat-sub amber"><i className="ti ti-alert-triangle" /><span>Review in admissions table</span></div>
        </div>

        <div className="stat-card" onClick={openNotifDropdown}>
          <div>
            <div className="stat-card-top">
              <div className="stat-icon-wrap red"><i className="ti ti-bell-ringing" /></div>
              <span className="mini-badge red">{unreadCount}</span>
            </div>
            <div className="stat-lbl">Unread Notifications</div>
            <div className="stat-value" style={{ color: 'var(--red)' }}>{unreadCount}</div>
            <div className="stat-desc">8 SMS alerts · 6 parent queries</div>
          </div>
          <div className="stat-sub red"><i className="ti ti-clock" /><span>Latest received 4m ago</span></div>
        </div>
      </div>

      <div>
        <div className="section-head">
          <div>
            <div className="section-title">Student Overview &amp; Demographic Census</div>
            <div className="section-subtitle">Enrollment totals, gender distribution and grade capacity across the school</div>
          </div>
          <button
            type="button"
            className="btn-outline"
            style={{ padding: '7px 14px', fontSize: 12 }}
            onClick={() => showToast('Census breakdown refreshed.')}
          >
            <i className="ti ti-refresh" /> Refresh Data
          </button>
        </div>
        <div className="charts-grid">
          <div className="overview-card">
            <div className="card-head">
              <span className="card-head-title"><i className="ti ti-chart-pie" /> Gender Distribution</span>
              <span className="card-badge">Total: 1,248</span>
            </div>
            <div className="gender-wrap">
              <div className="donut">
                <div className="donut-inner">
                  <strong>1,248</strong>
                  <span>Learners</span>
                </div>
              </div>
              <div className="gender-stats">
                <div className="gender-box">
                  <div className="gender-icon female"><i className="ti ti-gender-female" /></div>
                  <div className="gender-data">
                    <span className="gender-num">636</span>
                    <span className="gender-lbl">Female Learners</span>
                    <span className="gender-pct">51.0% of student body</span>
                  </div>
                </div>
                <div className="gender-box">
                  <div className="gender-icon male"><i className="ti ti-gender-male" /></div>
                  <div className="gender-data">
                    <span className="gender-num">612</span>
                    <span className="gender-lbl">Male Learners</span>
                    <span className="gender-pct">49.0% of student body</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="overview-card">
            <div className="card-head">
              <span className="card-head-title"><i className="ti ti-chart-bar" /> Students by Grade</span>
              <div className="chart-filters">
                {(['all', 'male', 'female'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    className={`chart-filter${genderFilter === mode ? ' active' : ''}`}
                    onClick={() => setGenderFilter(mode)}
                  >
                    {mode === 'all' ? 'All' : mode === 'male' ? 'Boys' : 'Girls'}
                  </button>
                ))}
              </div>
            </div>
            <div className="grade-bars">
              {GRADE_DATA.map((g) => {
                const value = genderFilter === 'male' ? g.male : genderFilter === 'female' ? g.female : g.total
                const pct = Math.round((value / 278) * 100)
                return (
                  <div className="grade-row" key={g.grade}>
                    <span className="grade-row-label">{g.grade}</span>
                    <div className="grade-track">
                      <div className={`grade-fill${genderFilter === 'female' ? ' alt' : ''}`} style={{ width: `${pct}%` }} />
                    </div>
                    <span className="grade-value">{value.toLocaleString()}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="table-card" id="admissions-section">
        <div className="table-filter-bar">
          <div className="filter-pills">
            <button
              type="button"
              className={`pill${regFilter === 'all' ? ' active' : ''}`}
              onClick={() => { setRegFilter('all'); setRegPage(1) }}
            >
              All Admissions <span className="count">{counts.all}</span>
            </button>
            <button
              type="button"
              className={`pill${regFilter === 'Pending Review' ? ' active' : ''}`}
              onClick={() => { setRegFilter('Pending Review'); setRegPage(1) }}
            >
              <i className="ti ti-clock" style={{ color: regFilter === 'Pending Review' ? 'inherit' : 'var(--amber-soft)' }} /> Pending Review <span className="count">{counts['Pending Review']}</span>
            </button>
            <button
              type="button"
              className={`pill${regFilter === 'Approved' ? ' active' : ''}`}
              onClick={() => { setRegFilter('Approved'); setRegPage(1) }}
            >
              <i className="ti ti-check" style={{ color: regFilter === 'Approved' ? 'inherit' : 'var(--green)' }} /> Approved <span className="count">{counts.Approved}</span>
            </button>
            <button
              type="button"
              className={`pill${regFilter === 'Incomplete Docs' ? ' active' : ''}`}
              onClick={() => { setRegFilter('Incomplete Docs'); setRegPage(1) }}
            >
              <i className="ti ti-alert-circle" style={{ color: regFilter === 'Incomplete Docs' ? 'inherit' : 'var(--red)' }} /> Incomplete Docs <span className="count">{counts['Incomplete Docs']}</span>
            </button>
          </div>
          <div className="table-controls">
            <select
              className="select-sm"
              value={regGrade}
              onChange={(e) => { setRegGrade(e.target.value); setRegPage(1) }}
              aria-label="Filter registrations by grade"
            >
              <option value="all">All Grades</option>
              {GRADE_OPTIONS.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
            <div className="table-search">
              <i className="ti ti-search" aria-hidden="true" />
              <input
                type="text"
                value={regSearch}
                onChange={(e) => { setRegSearch(e.target.value); setRegPage(1) }}
                placeholder="Filter registrations..."
              />
            </div>
            <button
              type="button"
              className="btn-navy"
              style={{ padding: '7px 14px', fontSize: 12 }}
              onClick={() => setAdmitOpen(true)}
            >
              <i className="ti ti-plus" /> New Learner
            </button>
          </div>
        </div>
        <div className="responsive-table-wrap">
          <table>
            <thead>
              <tr>
                <th>Student Learner</th>
                <th>Admission ID</th>
                <th>Grade &amp; Class</th>
                <th>Guardian &amp; Contact</th>
                <th>Date Submitted</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleRegistrations.length === 0 ? (
                <tr><td colSpan={7}><div className="empty-line">No registrations match the current search or filters.</div></td></tr>
              ) : visibleRegistrations.map((r) => {
                const cls = r.status === 'Pending Review' ? 'pending' : r.status === 'Approved' ? 'approved' : 'incomplete'
                const icon = r.status === 'Pending Review' ? 'ti-clock' : r.status === 'Approved' ? 'ti-check' : 'ti-alert-circle'
                return (
                  <tr key={r.id}>
                    <td>
                      <div className="student-cell">
                        <div className="stu-avatar">{r.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</div>
                        <div>
                          <div className="stu-name">{r.name}</div>
                          <div className="stu-id">{r.grade} · {r.className}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className="id-chip">{r.id}</span></td>
                    <td>
                      <span className="grade-badge">{r.grade}</span>{' '}
                      <span className="id-chip">{r.className}</span>
                    </td>
                    <td>
                      <div className="stu-name" style={{ fontSize: 12.5 }}>{r.guardian}</div>
                      <div className="stu-id">{r.phone}</div>
                    </td>
                    <td>{fmtDate(r.date)}</td>
                    <td>
                      <span className={`status-pill ${cls}`}><i className={`ti ${icon}`} />{r.status}</span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="act-btn"
                        title="View admission"
                        onClick={() => showToast(`Opening admission record for ${r.name}...`)}
                      >
                        <i className="ti ti-eye" />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <div className="table-footer">
          <span className="page-info">
            {filteredRegistrations.length
              ? `Showing ${(safePage - 1) * REG_PAGE_SIZE + 1} to ${Math.min(safePage * REG_PAGE_SIZE, filteredRegistrations.length)} of ${filteredRegistrations.length} registrations`
              : 'No matching registrations'}
          </span>
          <div className="page-btns">
            <button type="button" className="page-btn" disabled={safePage === 1} onClick={() => setRegPage(safePage - 1)}>
              <i className="ti ti-chevron-left" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                className={`page-btn${p === safePage ? ' active' : ''}`}
                onClick={() => setRegPage(p)}
              >
                {p}
              </button>
            ))}
            <button type="button" className="page-btn" disabled={safePage === totalPages} onClick={() => setRegPage(safePage + 1)}>
              <i className="ti ti-chevron-right" />
            </button>
          </div>
        </div>
      </div>

      <div>
        <div className="section-head">
          <div>
            <div className="section-title">Class Overview</div>
            <div className="section-subtitle">Current class streams, assigned educators and enrolment capacity</div>
          </div>
          <button
            type="button"
            className="btn-outline"
            style={{ padding: '7px 14px', fontSize: 12 }}
            onClick={() => setClassesOpen(true)}
          >
            View All Classes <i className="ti ti-arrow-right" style={{ fontSize: 13 }} />
          </button>
        </div>
        <div className="table-card">
          <div className="responsive-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Class</th>
                  <th>Grade</th>
                  <th>Assigned Teacher</th>
                  <th>Enrolled Learners</th>
                  <th>Capacity</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleClasses.length === 0 ? (
                  <tr><td colSpan={7}><div className="empty-line">No classes match your search.</div></td></tr>
                ) : visibleClasses.map((c) => {
                  const pct = Math.round((c.enrolled / c.capacity) * 100)
                  return (
                    <tr key={c.name}>
                      <td><strong style={{ color: 'var(--primary-fixed)' }}>{c.name}</strong></td>
                      <td><span className="grade-badge">{c.grade}</span></td>
                      <td>{c.teacher}</td>
                      <td><strong>{c.enrolled}</strong> learners</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 130 }}>
                          <div className="grade-track" style={{ flex: 1 }}>
                            <div className="grade-fill" style={{ width: `${pct}%` }} />
                          </div>
                          <span style={{ fontSize: 11.5, color: 'var(--faint)' }}>{pct}%</span>
                        </div>
                      </td>
                      <td><span className="status-pill active"><i className="ti ti-check" /> {c.status}</span></td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="act-btn"
                          title="View class"
                          onClick={() => showToast(`Class ${c.name} details opened.`)}
                        >
                          <i className="ti ti-arrow-right" />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="bottom-grid">
        <div>
          <div className="section-head" style={{ marginBottom: 12 }}>
            <div>
              <div className="section-title">Recent Administrative Activity</div>
              <div className="section-subtitle">Real-time log of staff entries, marks and communication events</div>
            </div>
            <button
              type="button"
              className="btn-outline"
              style={{ padding: '6px 12px', fontSize: 11.5 }}
              onClick={() => navigate('/admin/audit')}
            >
              Full Audit Trail <i className="ti ti-arrow-right" />
            </button>
          </div>
          <div className="activity-list">
            {visibleActivity.length === 0 ? (
              <div className="empty-line">No activity matches your search.</div>
            ) : visibleActivity.map((a) => (
              <div
                key={a.title}
                className="activity-item"
                onClick={() => showToast(`${a.title} · ${a.user}`)}
              >
                <div className={`activity-icon ${a.colour}`}>
                  <i className={`ti ${ACTIVITY_TABLER[a.icon] ?? 'ti-activity'}`} />
                </div>
                <div className="activity-body">
                  <div className="activity-row">
                    <span className="activity-title">{a.title}</span>
                    <span className="activity-time">{a.time}</span>
                  </div>
                  <div className="activity-desc">{a.desc}</div>
                  <div className="activity-user">{a.user}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="quick-card">
            <div className="section-title" style={{ fontSize: 15.5 }}>Administrator Quick Actions</div>
            <div className="section-subtitle">Shortcuts to the most common school administration tasks</div>
            <div className="quick-grid">
              <button type="button" className="quick-btn" onClick={() => setAdmitOpen(true)}>
                <i className="ti ti-user-plus" /> Add Student
              </button>
              <button type="button" className="quick-btn" onClick={() => navigate('/admin/teachers')}>
                <i className="ti ti-user-check" /> Add Teacher
              </button>
              <button type="button" className="quick-btn" onClick={() => setClassesOpen(true)}>
                <i className="ti ti-chalkboard" /> Create Class
              </button>
              <button type="button" className="quick-btn" onClick={() => navigate('/admin/students')}>
                <i className="ti ti-file-import" /> Import Students (CSV)
              </button>
              <button type="button" className="quick-btn" onClick={() => setExportOpen(true)}>
                <i className="ti ti-file-analytics" /> Generate Report
              </button>
              <button type="button" className="quick-btn" onClick={() => navigate('/admin/announcements')}>
                <i className="ti ti-speakerphone" /> Create Announcement
              </button>
            </div>
          </div>

          <div className="notification-card">
            <div className="section-head" style={{ marginBottom: 8 }}>
              <div>
                <div className="section-title" style={{ fontSize: 15.5 }}>Notifications &amp; Pending Actions</div>
                <div className="section-subtitle">Latest alerts requiring administrator attention</div>
              </div>
              <button
                type="button"
                className="btn-outline"
                style={{ padding: '6px 12px', fontSize: 11.5 }}
                onClick={openNotifDropdown}
              >
                View All
              </button>
            </div>
            <div>
              {INITIAL_NOTICES.slice(0, 4).map((n) => (
                <div className="notif-row" key={n.title}>
                  <i className={`ti ${NOTICE_TABLER[n.icon] ?? 'ti-bell'}`} />
                  <div>
                    <strong>{n.title}</strong>
                    <span>{n.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* All Class Streams Modal */}
      <div
        className={`overlay${classesOpen ? ' open' : ''}`}
        onClick={(e) => { if (e.target === e.currentTarget) setClassesOpen(false) }}
      >
        <div className="sheet">
          <div className="sheet-hd">
            <span className="sheet-title">All Class Streams</span>
            <button type="button" className="sheet-close" aria-label="Close" onClick={() => setClassesOpen(false)}>
              <i className="ti ti-x" />
            </button>
          </div>
          <div className="class-list">
            {visibleClasses.map((c) => (
              <div key={c.name} className="class-list-item">
                <span><strong>{c.name}</strong> · {c.grade} · {c.teacher}</span>
                <span>{c.enrolled}/{c.capacity} learners</span>
              </div>
            ))}
          </div>
          <div className="sheet-actions">
            <button type="button" className="btn-navy" onClick={() => setClassesOpen(false)}>Close</button>
          </div>
        </div>
      </div>

      {/* Export Census Modal */}
      <div
        className={`overlay${exportOpen ? ' open' : ''}`}
        onClick={(e) => { if (e.target === e.currentTarget) setExportOpen(false) }}
      >
        <div className="sheet">
          <div className="sheet-hd">
            <span className="sheet-title">Generate Report</span>
            <button type="button" className="sheet-close" aria-label="Close" onClick={() => setExportOpen(false)}>
              <i className="ti ti-x" />
            </button>
          </div>
          <div className="field">
            <label>Report Type</label>
            <select value={reportType} onChange={(e) => setReportType(e.target.value)}>
              <option>Learner Demographics &amp; Census Register</option>
              <option>Monthly School Attendance Summary</option>
              <option>Term 4 Master Marksheet Overview</option>
              <option>SA-SAMS Compliance Census File</option>
            </select>
          </div>
          <div className="field">
            <label>Grade Stream</label>
            <select value={reportGrade} onChange={(e) => setReportGrade(e.target.value)}>
              <option value="all">Whole School (Grades 8–12)</option>
              <option value="8">Grade 8</option>
              <option value="9">Grade 9</option>
              <option value="10">Grade 10</option>
              <option value="11">Grade 11</option>
              <option value="12">Grade 12</option>
            </select>
          </div>
          <div className="sheet-actions">
            <button type="button" className="btn-outline" onClick={() => setExportOpen(false)}>Cancel</button>
            <button type="button" className="btn-navy" onClick={generateReport}>
              <i className="ti ti-download" /> Generate &amp; Download
            </button>
          </div>
        </div>
      </div>

      {/* Admit Student Modal */}
      <div
        className={`overlay${admitOpen ? ' open' : ''}`}
        onClick={(e) => { if (e.target === e.currentTarget) setAdmitOpen(false) }}
      >
        <div className="sheet">
          <div className="sheet-hd">
            <span className="sheet-title">Admit New Student</span>
            <button type="button" className="sheet-close" aria-label="Close" onClick={() => setAdmitOpen(false)}>
              <i className="ti ti-x" />
            </button>
          </div>
          <form onSubmit={submitAdmitStudent}>
            <div className="field">
              <label>Learner Full Name</label>
              <input value={admitName} onChange={(e) => setAdmitName(e.target.value)} required placeholder="e.g. Siphesihle Nkomo" />
            </div>
            <div className="field">
              <label>Grade</label>
              <select value={admitGrade} onChange={(e) => setAdmitGrade(e.target.value)}>
                {GRADE_OPTIONS.map((g) => <option key={g}>{g}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Class Stream</label>
              <input value={admitClass} onChange={(e) => setAdmitClass(e.target.value)} required placeholder="e.g. 8A" />
            </div>
            <div className="field">
              <label>Guardian Name</label>
              <input value={admitGuardian} onChange={(e) => setAdmitGuardian(e.target.value)} required placeholder="e.g. Mrs. Z. Nkomo" />
            </div>
            <div className="field">
              <label>Guardian Mobile</label>
              <input value={admitPhone} onChange={(e) => setAdmitPhone(e.target.value)} required placeholder="+27 82 000 0000" />
            </div>
            <div className="sheet-actions">
              <button type="button" className="btn-outline" onClick={() => setAdmitOpen(false)}>Cancel</button>
              <button type="submit" className="btn-navy"><i className="ti ti-user-plus" /> Submit Admission</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  const [admitOpen, setAdmitOpen] = useState(false)
  const [classesOpen, setClassesOpen] = useState(false)
  const [registrations, setRegistrations] = useState<AdmissionRecord[]>(INITIAL_REGISTRATIONS)
  const pendingBadge = registrations.filter((r) => r.status === 'Pending Review').length

  return (
    <AdminLayout
      topbarTitle="Dashboard"
      topbarSub="Administrative Overview"
      searchPlaceholder="Search registrations, classes or activity..."
      searchShortcut="/"
      onAdmitClick={() => setAdmitOpen(true)}
      onClassesClick={() => setClassesOpen(true)}
      pendingBadge={pendingBadge}
    >
      <AdminDashboardInner
        admitOpen={admitOpen}
        setAdmitOpen={setAdmitOpen}
        classesOpen={classesOpen}
        setClassesOpen={setClassesOpen}
        registrations={registrations}
        setRegistrations={setRegistrations}
      />
    </AdminLayout>
  )
}
