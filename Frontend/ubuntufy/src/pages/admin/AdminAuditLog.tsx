import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import AdminLayout from '../../layouts/AdminLayout'
import { useAdminShell } from './adminShellContext'
import './styles/audit.css'

interface AuditRecord {
  id: string
  ts: string
  user: string
  role: string
  action: string
  actionType: string
  module: string
  record: string
  recordId: string
  status: 'Success' | 'Failed'
  description: string
  changes: Array<{ field: string; before: string; after: string }>
  details: Array<{ label: string; value: string }>
  source: 'Simulated historical record' | 'Local demonstration activity'
  ip: string
}

const DEMO_KEY = 'ubuntify_audit_demo_events_v1'
const PROTOTYPE_TODAY = '2026-11-18'
const PAGE_SIZE = 8
const MODULES = ['Students', 'Teachers & Users', 'Classes & Subjects', 'Enrollments', 'Communication', 'School Management', 'Authentication']
const DATE_OPTIONS: Array<[string, string]> = [['today', 'Today'], ['week', 'Last 7 days'], ['month', 'Last 30 days'], ['term', 'This term'], ['academic', 'Academic year'], ['all', 'All dates']]

const TEMPLATES = [
  { module: 'Students', action: 'Student created', actionType: 'Created', user: 'Registrar: L. Ngcobo', role: 'Registrar', record: 'Thandi Nkosi', recordId: 'STU-0001', description: 'New learner record created with admission details and grade placement.', changes: [{ field: 'Student status', before: '—', after: 'Active' }], details: [] },
  { module: 'Students', action: 'Student details updated', actionType: 'Updated', user: 'Registrar: L. Ngcobo', role: 'Registrar', record: 'Sipho Dube', recordId: 'STU-0014', description: 'Contact details and class placement were corrected after parent confirmation.', changes: [{ field: 'Class', before: '8A', after: '9A' }, { field: 'Guardian phone', before: '081 000 0014', after: '082 551 0147' }], details: [] },
  { module: 'Students', action: 'Student archived', actionType: 'Archived', user: 'A. Mokoena', role: 'School Administrator', record: 'Lily Adams', recordId: 'STU-0031', description: 'Learner record moved to archive after verifying transfer documentation.', changes: [{ field: 'Record state', before: 'Active', after: 'Archived' }], details: [] },
  { module: 'Teachers & Users', action: 'Teacher account created', actionType: 'Created', user: 'A. Mokoena', role: 'School Administrator', record: 'Mr. J. Pillay', recordId: 'TCH-0018', description: 'Teaching staff account provisioned with default school access role.', changes: [{ field: 'Account status', before: '—', after: 'Active' }, { field: 'Role', before: '—', after: 'Teacher' }], details: [] },
  { module: 'Teachers & Users', action: 'Teacher role changed', actionType: 'Role changed', user: 'A. Mokoena', role: 'School Administrator', record: 'Mr. S. Dlamini', recordId: 'TCH-0011', description: 'Staff role changed from Teacher to Head of Department.', changes: [{ field: 'Role', before: 'Teacher', after: 'Head of Department' }], details: [] },
  { module: 'Classes & Subjects', action: 'Class created', actionType: 'Created', user: 'Registrar: L. Ngcobo', role: 'Registrar', record: 'Grade 8B', recordId: 'CLS-0009', description: 'New class created for the current academic year with a homeroom teacher.', changes: [{ field: 'Class', before: '—', after: 'Grade 8B' }, { field: 'Capacity', before: '—', after: '30' }], details: [] },
  { module: 'Classes & Subjects', action: 'Subject assigned', actionType: 'Assigned', user: 'HOD: K. Zulu', role: 'Head of Department', record: 'Mathematics', recordId: 'SUB-0006', description: 'Subject assigned to Grade 10A for the current term.', changes: [{ field: 'Subject assignment', before: '—', after: 'Grade 10A' }], details: [] },
  { module: 'Enrollments', action: 'Enrollment approved', actionType: 'Approved', user: 'Registrar: L. Ngcobo', role: 'Registrar', record: 'Enrollment ENR-2041', recordId: 'ENR-2041', description: 'Application reviewed, documents verified and admission approved.', changes: [{ field: 'Enrollment status', before: 'Pending', after: 'Approved' }], details: [] },
  { module: 'Enrollments', action: 'Enrollment rejected', actionType: 'Rejected', user: 'Registrar: L. Ngcobo', role: 'Registrar', record: 'Enrollment ENR-2038', recordId: 'ENR-2038', description: 'Application rejected because required supporting documents were not supplied.', changes: [{ field: 'Enrollment status', before: 'Pending', after: 'Rejected' }], details: [] },
  { module: 'Communication', action: 'Announcement published', actionType: 'Published', user: 'A. Mokoena', role: 'School Administrator', record: 'Report Card Release', recordId: 'ANN-0011', description: 'Announcement published to the parent and learner audience.', changes: [{ field: 'Visibility', before: 'Scheduled', after: 'Published' }], details: [] },
  { module: 'Communication', action: 'SMS delivery failure recorded', actionType: 'Failure', user: 'System: SMS Gateway', role: 'System', record: 'SMS LOG-0087', recordId: 'SMS-0087', description: 'Gateway recorded an undelivered message for an invalid recipient number.', changes: [{ field: 'Delivery status', before: 'Queued', after: 'Failed' }], details: [{ label: 'Provider response', value: 'Invalid destination number' }, { label: 'Retry', value: 'Scheduled' }] },
  { module: 'School Management', action: 'School settings updated', actionType: 'Updated', user: 'A. Mokoena', role: 'School Administrator', record: 'School profile', recordId: 'SET-0001', description: 'School profile details and contact information were updated.', changes: [{ field: 'Contact number', before: '011 555 0100', after: '011 555 0142' }], details: [] },
  { module: 'School Management', action: 'Report generated', actionType: 'Generated', user: 'A. Mokoena', role: 'School Administrator', record: 'Student Register', recordId: 'RPT-0006', description: 'Report generated from local mock records and saved to export history.', changes: [], details: [{ label: 'Output', value: 'CSV' }, { label: 'Records', value: '486' }] },
  { module: 'Authentication', action: 'User login', actionType: 'Login', user: 'A. Mokoena', role: 'School Administrator', record: 'Session LOG-0211', recordId: 'AUTH-0211', description: 'Administrator signed in successfully.', changes: [], details: [{ label: 'Session type', value: 'Interactive' }, { label: 'Device label', value: 'Prototype desktop' }] },
  { module: 'Authentication', action: 'Failed login attempt', actionType: 'Failure', user: 'Unknown user', role: 'System', record: 'Sign-in attempt', recordId: 'AUTH-0207', description: 'Sign-in attempt failed because the supplied credentials did not match.', changes: [], details: [{ label: 'Reason', value: 'Invalid credentials' }, { label: 'Account lock', value: 'Not applied' }] },
]

function buildSeedRecords(): AuditRecord[] {
  const out: AuditRecord[] = []
  for (let i = 0; i < 72; i++) {
    const t = TEMPLATES[i % TEMPLATES.length]
    const d = new Date(Date.UTC(2026, 10, 18) - Math.floor(i / 3) * 86400000)
    d.setUTCHours(8 + (i % 10), (i * 11) % 60, 0, 0)
    const status: 'Success' | 'Failed' = t.actionType === 'Failure' || i % 19 === 7 ? 'Failed' : 'Success'
    out.push({
      id: `AUD-2026-${String(i + 1).padStart(4, '0')}`,
      ts: d.toISOString(), user: t.user, role: t.role, action: t.action, actionType: t.actionType,
      module: t.module, record: t.record, recordId: t.recordId, status,
      description: t.description + (status === 'Failed' && t.actionType !== 'Failure' ? ' The prototype recorded this attempt as unsuccessful.' : ''),
      changes: t.changes, details: t.details.length ? t.details : [{ label: 'Context', value: 'Recorded centrally by shared services in the eventual implementation.' }],
      source: 'Simulated historical record', ip: `192.0.2.${10 + (i % 200)}`,
    })
  }
  return out
}

const SEED_RECORDS = buildSeedRecords()

function loadDemoEvents(): AuditRecord[] {
  try {
    const v = JSON.parse(localStorage.getItem(DEMO_KEY) || '[]') as AuditRecord[]
    return Array.isArray(v) ? v : []
  } catch { return [] }
}
function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'UTC' })
}
function withinRange(iso: string, range: string) {
  if (!range || range === 'all') return true
  const d = new Date(iso)
  if (range === 'today') return iso.slice(0, 10) === PROTOTYPE_TODAY
  const end = new Date(`${PROTOTYPE_TODAY}T23:59:59Z`)
  const days = Math.floor((end.getTime() - d.getTime()) / 86400000)
  if (days < 0) return false
  if (range === 'week') return days < 7
  if (range === 'month') return days < 30
  if (range === 'term') return days < 90
  if (range === 'academic') return String(d.getUTCFullYear()) === '2026'
  return true
}

function AuditInner() {
  const { globalQuery, showToast } = useAdminShell()
  const [demoEvents, setDemoEvents] = useState<AuditRecord[]>(loadDemoEvents)
  const [dateRange, setDateRange] = useState('month')
  const [search, setSearch] = useState('')
  const [userFilter, setUserFilter] = useState('all')
  const [roleFilter, setRoleFilter] = useState('all')
  const [moduleFilter, setModuleFilter] = useState('all')
  const [actionFilter, setActionFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sourceFilter, setSourceFilter] = useState('all')
  const [sortKey, setSortKey] = useState<'date' | 'user' | 'action' | 'module'>('date')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [page, setPage] = useState(1)
  const [detail, setDetail] = useState<AuditRecord | null>(null)

  useEffect(() => { localStorage.setItem(DEMO_KEY, JSON.stringify(demoEvents)) }, [demoEvents])
  useEffect(() => { setSearch(globalQuery); setPage(1) }, [globalQuery])

  const allRecords = useMemo(() => [...SEED_RECORDS, ...demoEvents], [demoEvents])
  const uniqueUsers = useMemo(() => Array.from(new Set(allRecords.map((r) => r.user))).sort(), [allRecords])
  const uniqueRoles = useMemo(() => Array.from(new Set(allRecords.map((r) => r.role))).sort(), [allRecords])
  const uniqueActions = useMemo(() => Array.from(new Set(allRecords.map((r) => r.actionType))).sort(), [allRecords])

  const stats = useMemo(() => {
    const failed = allRecords.filter((r) => r.status === 'Failed').length
    const end = new Date(`${PROTOTYPE_TODAY}T23:59:59Z`).getTime()
    const admin = allRecords.filter((r) => r.module === 'School Management' && (end - new Date(r.ts).getTime()) / 86400000 < 7).length
    return { total: allRecords.length, success: allRecords.length - failed, failed, users: uniqueUsers.length, admin }
  }, [allRecords, uniqueUsers])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const rows = allRecords.filter((r) => {
      if (!withinRange(r.ts, dateRange)) return false
      if (userFilter !== 'all' && r.user !== userFilter) return false
      if (roleFilter !== 'all' && r.role !== roleFilter) return false
      if (moduleFilter !== 'all' && r.module !== moduleFilter) return false
      if (actionFilter !== 'all' && r.actionType !== actionFilter) return false
      if (statusFilter !== 'all' && r.status !== statusFilter) return false
      if (sourceFilter !== 'all' && r.source !== sourceFilter) return false
      if (q && !`${r.user} ${r.role} ${r.action} ${r.actionType} ${r.module} ${r.record} ${r.recordId} ${r.description}`.toLowerCase().includes(q)) return false
      return true
    })
    rows.sort((a, b) => {
      const av = sortKey === 'date' ? a.ts : a[sortKey]
      const bv = sortKey === 'date' ? b.ts : b[sortKey]
      const cmp = av.localeCompare(bv)
      return sortDir === 'asc' ? cmp : -cmp
    })
    return rows
  }, [allRecords, dateRange, search, userFilter, roleFilter, moduleFilter, actionFilter, statusFilter, sourceFilter, sortKey, sortDir])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  function addDemoEvent() {
    const n = demoEvents.length + 1
    const ev: AuditRecord = {
      id: `AUD-DEMO-${String(n).padStart(3, '0')}`, ts: new Date().toISOString(),
      user: 'A. Mokoena', role: 'School Administrator', action: 'Demo audit entry recorded', actionType: 'Demo',
      module: 'School Management', record: 'Prototype demonstration', recordId: `DEMO-${String(n).padStart(3, '0')}`,
      status: 'Success', description: 'Locally generated demonstration activity created in this browser.',
      changes: [{ field: 'Record source', before: '—', after: 'Local demonstration activity' }],
      details: [{ label: 'Storage', value: 'Browser localStorage only' }, { label: 'Trust level', value: 'Demonstration only' }],
      source: 'Local demonstration activity', ip: '192.0.2.203',
    }
    setDemoEvents((prev) => [ev, ...prev])
    setSourceFilter('all')
    setPage(1)
    showToast('Demo activity recorded locally')
  }

  function clearFilters() {
    setDateRange('month'); setSearch(''); setUserFilter('all'); setRoleFilter('all'); setModuleFilter('all')
    setActionFilter('all'); setStatusFilter('all'); setSourceFilter('all'); setSortKey('date'); setSortDir('desc'); setPage(1)
    showToast('Audit filters cleared')
  }

  function toggleSort(key: typeof sortKey) {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else { setSortKey(key); setSortDir(key === 'date' ? 'desc' : 'asc') }
  }

  return (
    <div className="adm-audit" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <section className="page-header">
        <div>
          <div className="breadcrumb"><Link to="/admin">Dashboard</Link><i className="ti ti-chevron-right" /><span>School Management</span><i className="ti ti-chevron-right" /><span>Audit Log</span></div>
          <h1 className="page-title">Audit Log</h1>
          <p className="page-subtitle">Read-only record of significant actions performed across Ubuntufy, with mock and locally generated demonstration activity clearly separated.</p>
        </div>
        <div className="header-actions">
          <select className="range-select" value={dateRange} onChange={(e) => { setDateRange(e.target.value); setPage(1) }}>{DATE_OPTIONS.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <button type="button" className="btn-outline" onClick={() => showToast('Audit log view refreshed from local prototype data')}><i className="ti ti-refresh" />Refresh</button>
          <button type="button" className="btn-navy" onClick={() => showToast(`Audit log export ready (${filtered.length} records) — prototype simulation`)}><i className="ti ti-download" />Export Log</button>
        </div>
      </section>

      <section className="stat-grid">
        <div className="stat-card"><div className="stat-card-top"><div className="stat-icon-wrap blue"><i className="ti ti-history" /></div><span className="mini-badge">All modules</span></div><div><div className="stat-lbl">Total Activities</div><div className="stat-value">{stats.total}</div><div className="stat-desc">Recorded prototype events</div></div><div className="stat-sub blue"><i className="ti ti-list-check" /><span>Across every module</span></div></div>
        <div className="stat-card"><div className="stat-card-top"><div className="stat-icon-wrap green"><i className="ti ti-circle-check" /></div><span className="mini-badge green">Success</span></div><div><div className="stat-lbl">Successful Actions</div><div className="stat-value">{stats.success}</div><div className="stat-desc">Completed as expected</div></div><div className="stat-sub green"><i className="ti ti-trending-up" /><span>Most recorded activity</span></div></div>
        <div className="stat-card"><div className="stat-card-top"><div className="stat-icon-wrap red"><i className="ti ti-alert-circle" /></div><span className="mini-badge">Attention</span></div><div><div className="stat-lbl">Failed Actions</div><div className="stat-value">{stats.failed}</div><div className="stat-desc">Unsuccessful attempts</div></div><div className="stat-sub red"><i className="ti ti-shield-alert" /><span>Review recommended</span></div></div>
        <div className="stat-card"><div className="stat-card-top"><div className="stat-icon-wrap purple"><i className="ti ti-users-group" /></div><span className="mini-badge">Users</span></div><div><div className="stat-lbl">Unique Users</div><div className="stat-value">{stats.users}</div><div className="stat-desc">Distinct actors in log</div></div><div className="stat-sub"><i className="ti ti-user-check" /><span>Includes system events</span></div></div>
        <div className="stat-card priority"><div className="stat-card-top"><div className="stat-icon-wrap amber"><i className="ti ti-settings-cog" /></div><span className="mini-badge amber">7 days</span></div><div><div className="stat-lbl amber">Administrative Changes</div><div className="stat-value">{stats.admin}</div><div className="stat-desc">School management activity</div></div><div className="stat-sub amber"><i className="ti ti-clock-hour-4" /><span>Recent admin actions</span></div></div>
      </section>

      <section>
        <div className="section-head">
          <div><h2 className="section-title">Activity Log</h2><p className="section-subtitle">Search, filter and inspect recorded activity. Audit records are read-only.</p></div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="mini-badge">{filtered.length} record{filtered.length === 1 ? '' : 's'}</span>
            <button type="button" className="btn-outline" onClick={addDemoEvent}><i className="ti ti-plus" />Record demo activity</button>
          </div>
        </div>
        <div className="table-card">
          <div className="filter-bar">
            <div className="filter-controls">
              <div className="table-input-search"><i className="ti ti-search" /><input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} placeholder="Search users, records, actions…" /></div>
              <select className="filter-select" value={dateRange} onChange={(e) => { setDateRange(e.target.value); setPage(1) }}>{DATE_OPTIONS.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
              <select className="filter-select" value={userFilter} onChange={(e) => { setUserFilter(e.target.value); setPage(1) }}><option value="all">All users</option>{uniqueUsers.map((u) => <option key={u}>{u}</option>)}</select>
              <select className="filter-select" value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(1) }}><option value="all">All roles</option>{uniqueRoles.map((r) => <option key={r}>{r}</option>)}</select>
              <select className="filter-select" value={moduleFilter} onChange={(e) => { setModuleFilter(e.target.value); setPage(1) }}><option value="all">All modules</option>{MODULES.map((m) => <option key={m}>{m}</option>)}</select>
              <select className="filter-select" value={actionFilter} onChange={(e) => { setActionFilter(e.target.value); setPage(1) }}><option value="all">All action types</option>{uniqueActions.map((a) => <option key={a}>{a}</option>)}</select>
              <select className="filter-select" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}><option value="all">All statuses</option><option>Success</option><option>Failed</option></select>
              <select className="filter-select" value={sourceFilter} onChange={(e) => { setSourceFilter(e.target.value); setPage(1) }}><option value="all">All sources</option><option>Simulated historical record</option><option>Local demonstration activity</option></select>
              <select className="filter-select" value={sortKey} onChange={(e) => { const k = e.target.value as typeof sortKey; setSortKey(k); setSortDir(k === 'date' ? 'desc' : 'asc') }}><option value="date">Sort: Date</option><option value="user">Sort: User</option><option value="action">Sort: Action</option><option value="module">Sort: Module</option></select>
              <button type="button" className="btn-clear" onClick={clearFilters}><i className="ti ti-filter-off" />Clear filters</button>
            </div>
          </div>
          <div className="responsive-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th><button type="button" className={`sort-btn${sortKey === 'date' ? ' active' : ''}`} onClick={() => toggleSort('date')}>Date &amp; Time <i className="ti ti-chevron-down" /></button></th>
                  <th><button type="button" className={`sort-btn${sortKey === 'user' ? ' active' : ''}`} onClick={() => toggleSort('user')}>User <i className="ti ti-chevron-down" /></button></th>
                  <th>Role</th>
                  <th><button type="button" className={`sort-btn${sortKey === 'action' ? ' active' : ''}`} onClick={() => toggleSort('action')}>Action <i className="ti ti-chevron-down" /></button></th>
                  <th><button type="button" className={`sort-btn${sortKey === 'module' ? ' active' : ''}`} onClick={() => toggleSort('module')}>Module <i className="ti ti-chevron-down" /></button></th>
                  <th>Affected Record</th>
                  <th>Status</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.length === 0 ? (
                  <tr><td colSpan={8}><div className="empty-state"><div className="empty-state-icon"><i className="ti ti-search-off" /></div><h3>No audit records match</h3><p>Adjust or clear the filters to see more recorded activity.</p></div></td></tr>
                ) : pageRows.map((r) => (
                  <tr key={r.id} onClick={() => setDetail(r)}>
                    <td>
                      <div className="id-cell">{r.id}</div>
                      <div className="muted-cell">{formatDateTime(r.ts)}</div>
                      <span className={`source-badge ${r.source === 'Local demonstration activity' ? 'demo' : 'simulated'}`}>{r.source === 'Local demonstration activity' ? 'Demo entry' : 'Simulated'}</span>
                    </td>
                    <td><div className="cell-strong">{r.user}</div><div className="cell-sub">{r.role}</div></td>
                    <td><span className="muted-cell">{r.role}</span></td>
                    <td><div className="cell-strong">{r.action}</div><div className="cell-sub">{r.actionType}</div></td>
                    <td><span className="muted-cell">{r.module}</span></td>
                    <td><div className="id-cell">{r.recordId}</div><div className="cell-sub">{r.record}</div></td>
                    <td><span className={`status-pill ${r.status === 'Success' ? 'ready' : 'failed'}`}><i className={`ti ${r.status === 'Success' ? 'ti-circle-check' : 'ti-circle-x'}`} />{r.status}</span></td>
                    <td><button type="button" className="mini-btn" onClick={(e) => { e.stopPropagation(); setDetail(r) }}><i className="ti ti-eye" />View details</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="table-footer">
            <div className="page-info">Showing {filtered.length ? (safePage - 1) * PAGE_SIZE + 1 : 0}–{Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length} records</div>
            <div className="page-btns">
              <button type="button" className="page-btn" disabled={safePage === 1} onClick={() => setPage(safePage - 1)}><i className="ti ti-chevron-left" /></button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => <button key={p} type="button" className={`page-btn${p === safePage ? ' active' : ''}`} onClick={() => setPage(p)}>{p}</button>)}
              <button type="button" className="page-btn" disabled={safePage === totalPages} onClick={() => setPage(safePage + 1)}><i className="ti ti-chevron-right" /></button>
            </div>
          </div>
        </div>
      </section>

      <section className="security-note">
        <i className="ti ti-shield-lock" />
        <div>
          <strong>Security and retention notice</strong>
          <ul>
            <li>Audit records are intended to be read-only; ordinary administrators should not be able to edit or delete entries.</li>
            <li>Access will eventually be controlled through role permissions in the real application.</li>
            <li>Retention policies will be managed by the backend, not by this standalone prototype.</li>
            <li>This page does not provide tamper-proof logging and localStorage is not a secure audit store.</li>
          </ul>
        </div>
      </section>

      {/* Audit Detail Modal */}
      <div className={`overlay${detail ? ' open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setDetail(null) }}>
        {detail && (
          <div className="sheet" role="dialog" aria-modal="true">
            <div className="sheet-hd">
              <div><div className="sheet-title">Audit record details</div><div className="sheet-subtitle">Read-only prototype record. No edit or delete action is available.</div></div>
              <button type="button" className="sheet-close" onClick={() => setDetail(null)}><i className="ti ti-x" /></button>
            </div>
            <div>
              <div className="preview-meta-grid">
                {[
                  ['Full timestamp', `${formatDateTime(detail.ts)} UTC`],
                  ['User', detail.user],
                  ['User role', detail.role],
                  ['Action performed', detail.action],
                  ['Module', detail.module],
                  ['Affected record', detail.record],
                  ['Record ID', detail.recordId],
                  ['Action status', detail.status],
                  ['Record source', detail.source],
                ].map(([l, v]) => (
                  <div className="preview-meta" key={l}><div className="preview-meta-label">{l}</div><div className="preview-meta-value">{v}</div></div>
                ))}
              </div>
              <div className="detail-block"><h4>Description</h4><p>{detail.description}</p></div>
              {detail.changes.length > 0 && (
                <div className="detail-block">
                  <h4>Before-and-after values</h4>
                  <table className="diff-table">
                    <thead><tr><th>Field</th><th>Previous value</th><th>New value</th></tr></thead>
                    <tbody>{detail.changes.map((c) => <tr key={c.field}><td className="cell-strong">{c.field}</td><td className="diff-old">{c.before}</td><td className="diff-new">{c.after}</td></tr>)}</tbody>
                  </table>
                </div>
              )}
              {detail.details.length > 0 && (
                <div className="detail-block">
                  <h4>Relevant activity details</h4>
                  <div className="detail-list">{detail.details.map((d) => <div className="detail-list-item" key={d.label}><span>{d.label}</span><strong>{d.value}</strong></div>)}</div>
                </div>
              )}
              <div className="detail-note"><i className="ti ti-shield-lock" /><span>Prototype metadata: IP address <strong>{detail.ip}</strong> is simulated. No edit or delete action is provided.</span></div>
            </div>
            <div className="sheet-actions"><button type="button" className="btn-outline" onClick={() => setDetail(null)}>Close</button></div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function AdminAuditLog() {
  return (
    <AdminLayout
      topbarTitle="School Management"
      topbarSub="Activity monitoring"
      searchPlaceholder="Search audit log…"
      searchShortcut="⌘ K"
    >
      <AuditInner />
    </AdminLayout>
  )
}
