import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import AdminLayout from '../../layouts/AdminLayout'
import { useAdminShell } from './adminShellContext'
import './styles/settings.css'

type SectionKey = 'general' | 'academic' | 'enrollment' | 'communication' | 'access' | 'appearance' | 'system'

interface TermItem { id: string; name: string; start: string; end: string }
interface YearItem { label: string; start: string; end: string }

interface SchoolSettings {
  general: { schoolName: string; logoDataUrl: string; registrationNumber: string; email: string; phone: string; address: string; province: string; district: string; schoolType: string; language: string }
  academic: { currentYear: string; termCount: number; startDate: string; endDate: string; gradeStructure: string; classNaming: string; years: YearItem[]; terms: TermItem[] }
  enrollment: { openDate: string; closeDate: string; defaultStatus: string; maxCapacity: number; requirements: string; requireApproval: boolean; transfersRequireApproval: boolean }
  communication: { mainContact: string; adminContact: string; language: string; channels: string[]; announcementPrefs: string[]; notificationPrefs: string[]; smsPrefs: string[] }
  access: { defaultRole: string; activationDefault: string; passwordGuidance: string; sessionTimeout: string }
  appearance: { displayName: string; dateFormat: string; timeFormat: string; dashboardPreference: string }
  system: { version: string; lastUpdated: string; lastSaved: string }
}

const STORAGE_KEY = 'ubuntify_school_settings_v1'
const DEFAULT_SETTINGS: SchoolSettings = {
  general: { schoolName: 'Ubuntufy High School', logoDataUrl: '', registrationNumber: 'SCH-2026-0148', email: 'office@ubuntifyhigh.edu.za', phone: '+27 11 555 0100', address: '14 Ubuntu Avenue, Sunnyside, Pretoria, 0002', province: 'Gauteng', district: 'Tshwane', schoolType: 'Public', language: 'English' },
  academic: {
    currentYear: '2026', termCount: 4, startDate: '2026-01-12', endDate: '2026-12-04', gradeStructure: 'Grade 8–12 (5 grades)', classNaming: '{Grade}{Section}',
    years: [{ label: '2026', start: '2026-01-12', end: '2026-12-04' }, { label: '2027', start: '2027-01-11', end: '2027-12-03' }],
    terms: [
      { id: 'T1', name: 'Term 1', start: '2026-01-12', end: '2026-03-27' },
      { id: 'T2', name: 'Term 2', start: '2026-04-13', end: '2026-06-19' },
      { id: 'T3', name: 'Term 3', start: '2026-07-20', end: '2026-09-25' },
      { id: 'T4', name: 'Term 4', start: '2026-10-12', end: '2026-12-04' },
    ],
  },
  enrollment: { openDate: '2026-10-01', closeDate: '2026-11-30', defaultStatus: 'Pending', maxCapacity: 40, requirements: 'Completed application form, certified copy of learner ID, recent Grade 7 report and proof of residence.', requireApproval: true, transfersRequireApproval: true },
  communication: { mainContact: 'Mrs. N. Khumalo', adminContact: 'A. Mokoena', language: 'English', channels: ['Email', 'In-app', 'Parent portal'], announcementPrefs: ['Email', 'In-app', 'Parent portal'], notificationPrefs: ['In-app', 'Email'], smsPrefs: ['Enrollment alerts', 'Emergency notices'] },
  access: { defaultRole: 'Teacher', activationDefault: 'Require administrator activation', passwordGuidance: 'Use at least 12 characters with a mix of letters, numbers and symbols. Do not share account credentials.', sessionTimeout: '30' },
  appearance: { displayName: 'Ubuntufy High School', dateFormat: 'DD MMM YYYY', timeFormat: '24-hour', dashboardPreference: 'Overview first' },
  system: { version: 'Prototype v1.0', lastUpdated: '2026-11-18T08:30', lastSaved: '2026-11-18T08:30' },
}

const NAV_ITEMS: Array<{ key: SectionKey; label: string; icon: string }> = [
  { key: 'general', label: 'General Information', icon: 'ti-building' },
  { key: 'academic', label: 'Academic Settings', icon: 'ti-calendar-event' },
  { key: 'enrollment', label: 'Enrollment Settings', icon: 'ti-file-check' },
  { key: 'communication', label: 'Communication Settings', icon: 'ti-messages' },
  { key: 'access', label: 'User & Access Defaults', icon: 'ti-users' },
  { key: 'appearance', label: 'Appearance & Preferences', icon: 'ti-palette' },
  { key: 'system', label: 'System Information', icon: 'ti-info-circle' },
]

function loadSettings(): SchoolSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const p = JSON.parse(raw) as Partial<SchoolSettings>
      return {
        general: { ...DEFAULT_SETTINGS.general, ...(p.general || {}) },
        academic: { ...DEFAULT_SETTINGS.academic, ...(p.academic || {}) },
        enrollment: { ...DEFAULT_SETTINGS.enrollment, ...(p.enrollment || {}) },
        communication: { ...DEFAULT_SETTINGS.communication, ...(p.communication || {}) },
        access: { ...DEFAULT_SETTINGS.access, ...(p.access || {}) },
        appearance: { ...DEFAULT_SETTINGS.appearance, ...(p.appearance || {}) },
        system: { ...DEFAULT_SETTINGS.system, ...(p.system || {}) },
      }
    }
  } catch { /* ignore */ }
  return JSON.parse(JSON.stringify(DEFAULT_SETTINGS)) as SchoolSettings
}

function initials(name: string) { return (name || 'UF').trim().split(/\s+/).slice(0, 2).map((x) => x[0].toUpperCase()).join('') || 'UF' }
function formatDateTime(v: string) {
  if (!v) return '—'
  const d = new Date(v.length === 10 ? `${v}T00:00:00` : v)
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', '')
}

function SettingsInner() {
  const { globalQuery, showToast } = useAdminShell()
  const [saved, setSaved] = useState<SchoolSettings>(loadSettings)
  const [draft, setDraft] = useState<SchoolSettings>(saved)
  const [section, setSection] = useState<SectionKey>('general')
  const [termModal, setTermModal] = useState<{ index: number | null; item: TermItem } | null>(null)
  const [yearModal, setYearModal] = useState<{ index: number | null; item: YearItem } | null>(null)
  const [confirmState, setConfirmState] = useState<{ title: string; message: string; action: () => void } | null>(null)
  const [sectionErrors, setSectionErrors] = useState<Partial<Record<SectionKey, string[]>>>({})

  const dirtyKeys = (['general', 'academic', 'enrollment', 'communication', 'access', 'appearance'] as SectionKey[]).filter(
    (k) => JSON.stringify(draft[k]) !== JSON.stringify(saved[k]),
  )
  const anyDirty = dirtyKeys.length > 0

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved))
  }, [saved])

  function dateRangeValid(start: string, end: string) {
    return Boolean(start && end && end >= start)
  }

  function rangesOverlap(aStart: string, aEnd: string, bStart: string, bEnd: string) {
    return aStart <= bEnd && bStart <= aEnd
  }

  function validateSection(key: SectionKey): string[] {
    const errors: string[] = []
    if (key === 'general') {
      if (!draft.general.schoolName.trim()) errors.push('School name is required.')
      if (!draft.general.registrationNumber.trim()) errors.push('Registration number is required.')
      if (!draft.general.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.general.email.trim())) errors.push('Enter a valid school email address.')
      const digits = draft.general.phone.replace(/\D/g, '')
      if (digits.length < 9 || digits.length > 15) errors.push('Enter a valid telephone number.')
      if (!draft.general.address.trim()) errors.push('Physical address is required.')
      if (!draft.general.district.trim()) errors.push('District is required.')
    }
    if (key === 'academic') {
      if (!dateRangeValid(draft.academic.startDate, draft.academic.endDate)) errors.push('Academic year end date must be on or after the start date.')
      const count = Number(draft.academic.termCount)
      if (!Number.isInteger(count) || count < 1 || count > 6) errors.push('Number of terms must be between 1 and 6.')
      if (draft.academic.terms.length !== count) errors.push('Term rows must match the configured number of terms.')
      draft.academic.terms.forEach((t, i) => {
        if (!t.name.trim()) errors.push(`Term ${i + 1} needs a name.`)
        if (!dateRangeValid(t.start, t.end)) errors.push(`Term ${i + 1} has an invalid date range.`)
      })
      for (let i = 0; i < draft.academic.terms.length; i += 1) {
        for (let j = i + 1; j < draft.academic.terms.length; j += 1) {
          const a = draft.academic.terms[i]
          const b = draft.academic.terms[j]
          if (dateRangeValid(a.start, a.end) && dateRangeValid(b.start, b.end) && rangesOverlap(a.start, a.end, b.start, b.end)) {
            errors.push(`${a.name} and ${b.name} overlap.`)
          }
        }
      }
      if (!draft.academic.years.some((y) => y.label === draft.academic.currentYear)) errors.push('Current academic year must be one of the configured years.')
    }
    if (key === 'enrollment') {
      if (!dateRangeValid(draft.enrollment.openDate, draft.enrollment.closeDate)) errors.push('Enrollment closing date must be on or after the opening date.')
      const cap = Number(draft.enrollment.maxCapacity)
      if (!Number.isInteger(cap) || cap < 1 || cap > 200) errors.push('Maximum class capacity must be between 1 and 200.')
      if (!draft.enrollment.requirements.trim()) errors.push('Admission requirements description is required.')
    }
    if (key === 'communication') {
      if (!draft.communication.mainContact.trim()) errors.push('Main school contact is required.')
      if (!draft.communication.adminContact.trim()) errors.push('Administrative contact is required.')
    }
    if (key === 'access') {
      if (!draft.access.passwordGuidance.trim()) errors.push('Password policy guidance is required.')
    }
    if (key === 'appearance') {
      if (!draft.appearance.displayName.trim()) errors.push('School display name is required.')
    }
    return errors
  }

  function renderErrorBox(key: SectionKey) {
    const errs = sectionErrors[key]
    if (!errs || errs.length === 0) return null
    return (
      <div className="error-box show">
        <strong>Please correct the following:</strong>
        <ul style={{ margin: '6px 0 0 16px' }}>
          {errs.map((err) => <li key={err}>{err}</li>)}
        </ul>
      </div>
    )
  }

  function saveSection(key: SectionKey, label: string) {
    const errs = validateSection(key)
    setSectionErrors((prev) => ({ ...prev, [key]: errs }))
    if (errs.length > 0) {
      showToast(`Fix the errors in ${label} before saving.`, true)
      return
    }
    const now = new Date().toISOString()
    setSaved((prev) => ({ ...prev, [key]: JSON.parse(JSON.stringify(draft[key])), system: { ...prev.system, lastUpdated: now, lastSaved: now } }))
    showToast(`${label} saved`)
  }

  function cancelSection(key: SectionKey, label: string) {
    setDraft((prev) => ({ ...prev, [key]: JSON.parse(JSON.stringify(saved[key])) }))
    setSectionErrors((prev) => ({ ...prev, [key]: [] }))
    showToast(`${label} changes discarded`)
  }

  function saveAll() {
    const keys: SectionKey[] = ['general', 'academic', 'enrollment', 'communication', 'access', 'appearance']
    const nextErrs: Partial<Record<SectionKey, string[]>> = {}
    let firstInvalid: SectionKey | null = null
    for (const k of keys) {
      const errs = validateSection(k)
      nextErrs[k] = errs
      if (errs.length > 0 && !firstInvalid) firstInvalid = k
    }
    setSectionErrors(nextErrs)
    if (firstInvalid) {
      setSection(firstInvalid)
      const label = NAV_ITEMS.find((n) => n.key === firstInvalid)?.label ?? firstInvalid
      showToast(`Fix the errors in ${label} before saving.`, true)
      return
    }
    const now = new Date().toISOString()
    setSaved({ ...JSON.parse(JSON.stringify(draft)), system: { ...draft.system, lastUpdated: now, lastSaved: now } })
    showToast('All settings saved')
  }

  function toggleArrayItem(arr: string[], val: string) {
    return arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val]
  }

  function handleLogo(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    if (f.size > 1024 * 1024) { showToast('Logo must be 1 MB or smaller', true); return }
    const reader = new FileReader()
    reader.onload = () => {
      setDraft((prev) => ({ ...prev, general: { ...prev.general, logoDataUrl: String(reader.result) } }))
      showToast('Logo preview updated')
    }
    reader.readAsDataURL(f)
  }

  function saveTerm(e: FormEvent) {
    e.preventDefault()
    if (!termModal) return
    if (!termModal.item.name.trim() || !termModal.item.start || !termModal.item.end) {
      showToast('Complete all term fields', true); return
    }
    if (!dateRangeValid(termModal.item.start, termModal.item.end)) {
      showToast('Term end date must be on or after the start date.', true); return
    }
    const overlapsExisting = draft.academic.terms.some((t, idx) =>
      idx !== termModal.index && dateRangeValid(t.start, t.end) && rangesOverlap(t.start, t.end, termModal.item.start, termModal.item.end),
    )
    if (overlapsExisting) {
      showToast('Term dates must not overlap another term.', true); return
    }
    setDraft((prev) => {
      const terms = [...prev.academic.terms]
      if (termModal.index == null) terms.push({ ...termModal.item, id: `T${terms.length + 1}` })
      else terms[termModal.index] = termModal.item
      return { ...prev, academic: { ...prev.academic, terms, termCount: terms.length } }
    })
    setTermModal(null)
    showToast('Term saved')
  }

  function saveYear(e: FormEvent) {
    e.preventDefault()
    if (!yearModal) return
    if (!yearModal.item.label.trim() || !yearModal.item.start || !yearModal.item.end) {
      showToast('Complete all academic year fields', true); return
    }
    if (!dateRangeValid(yearModal.item.start, yearModal.item.end)) {
      showToast('Academic year end date must be on or after the start date.', true); return
    }
    const overlapsExisting = draft.academic.years.some((y, idx) =>
      idx !== yearModal.index && dateRangeValid(y.start, y.end) && rangesOverlap(y.start, y.end, yearModal.item.start, yearModal.item.end),
    )
    if (overlapsExisting) {
      showToast('Academic years must not overlap.', true); return
    }
    setDraft((prev) => {
      const years = [...prev.academic.years]
      if (yearModal.index == null) years.push(yearModal.item)
      else years[yearModal.index] = yearModal.item
      years.sort((a, b) => a.label.localeCompare(b.label))
      return { ...prev, academic: { ...prev.academic, years, currentYear: yearModal.index == null ? yearModal.item.label : prev.academic.currentYear } }
    })
    setYearModal(null)
    showToast('Academic year saved')
  }

  const visibleNav = NAV_ITEMS.filter((item) => !globalQuery.trim() || item.label.toLowerCase().includes(globalQuery.trim().toLowerCase()))

  const logoPreview = draft.general.logoDataUrl
    ? <img src={draft.general.logoDataUrl} alt="School logo" />
    : <span className="logo-fallback">{initials(draft.general.schoolName || draft.appearance.displayName)}</span>

  return (
    <div className="adm-settings" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <section className="page-header">
        <div>
          <div className="breadcrumb"><Link to="/admin">Dashboard</Link><i className="ti ti-chevron-right" /><span>School Management</span><i className="ti ti-chevron-right" /><span>School Settings</span></div>
          <h1 className="page-title">School Settings</h1>
          <p className="page-subtitle">Configure school identity, academic structure, enrollment defaults and operational preferences.</p>
        </div>
        <div className="header-actions">
          <span className={`dirty-badge${anyDirty ? ' show' : ''}`}><i className="ti ti-point-filled" />Unsaved changes</span>
          <button type="button" className="btn-outline" onClick={() => setConfirmState({ title: 'Discard unsaved changes', message: 'This restores every section to the last saved values.', action: () => { setDraft(JSON.parse(JSON.stringify(saved))); showToast('All unsaved changes discarded') } })}><i className="ti ti-rotate" />Discard Changes</button>
          <button type="button" className="btn-navy" onClick={saveAll}><i className="ti ti-device-floppy" />Save All Changes</button>
        </div>
      </section>

      <div className="settings-layout">
        <nav className="settings-nav">
          <div className="settings-nav-title">Settings sections</div>
          {visibleNav.map((item) => (
            <button key={item.key} type="button" className={`settings-nav-btn${section === item.key ? ' active' : ''}${dirtyKeys.includes(item.key) ? ' dirty' : ''}`} onClick={() => setSection(item.key)}>
              <i className={`ti ${item.icon}`} />{item.label}<span className="dirty-dot" />
            </button>
          ))}
        </nav>

        <div className="settings-content">
          {section === 'general' && (
            <form className="settings-card" onSubmit={(e) => { e.preventDefault(); saveSection('general', 'General Information') }}>
              <div className="settings-card-hd"><div><h2>General Information</h2><p>Core school identity and official contact details.</p></div><span className="mini-badge blue">Required</span></div>
              <div className="settings-card-bd">
                {renderErrorBox('general')}
                <div className="form-grid">
                  <div className="field"><label>School name<span className="req">*</span></label><input value={draft.general.schoolName} onChange={(e) => setDraft({ ...draft, general: { ...draft.general, schoolName: e.target.value } })} /></div>
                  <div className="field"><label>Registration number<span className="req">*</span></label><input value={draft.general.registrationNumber} onChange={(e) => setDraft({ ...draft, general: { ...draft.general, registrationNumber: e.target.value } })} /></div>
                  <div className="field span-2">
                    <label>School logo</label>
                    <div className="logo-row">
                      <div className="logo-preview">{logoPreview}</div>
                      <div className="logo-actions">
                        <input type="file" accept="image/*" onChange={handleLogo} />
                        <span className="hint">Local image preview only. PNG, JPG or SVG up to 1 MB. Saved in this browser.</span>
                        <button type="button" className="mini-btn danger" onClick={() => setDraft({ ...draft, general: { ...draft.general, logoDataUrl: '' } })}><i className="ti ti-trash" />Remove logo</button>
                      </div>
                    </div>
                  </div>
                  <div className="field"><label>School email<span className="req">*</span></label><input type="email" value={draft.general.email} onChange={(e) => setDraft({ ...draft, general: { ...draft.general, email: e.target.value } })} /><span className="hint">Used for official school correspondence.</span></div>
                  <div className="field"><label>Telephone number<span className="req">*</span></label><input value={draft.general.phone} onChange={(e) => setDraft({ ...draft, general: { ...draft.general, phone: e.target.value } })} /><span className="hint">Include country code, for example +27 11 555 0100.</span></div>
                  <div className="field span-2"><label>Physical address<span className="req">*</span></label><textarea value={draft.general.address} onChange={(e) => setDraft({ ...draft, general: { ...draft.general, address: e.target.value } })} /></div>
                  <div className="field"><label>Province<span className="req">*</span></label><select value={draft.general.province} onChange={(e) => setDraft({ ...draft, general: { ...draft.general, province: e.target.value } })}>{['Eastern Cape', 'Free State', 'Gauteng', 'KwaZulu-Natal', 'Limpopo', 'Mpumalanga', 'North West', 'Northern Cape', 'Western Cape'].map((p) => <option key={p}>{p}</option>)}</select></div>
                  <div className="field"><label>District<span className="req">*</span></label><input value={draft.general.district} onChange={(e) => setDraft({ ...draft, general: { ...draft.general, district: e.target.value } })} /></div>
                  <div className="field"><label>School type<span className="req">*</span></label><select value={draft.general.schoolType} onChange={(e) => setDraft({ ...draft, general: { ...draft.general, schoolType: e.target.value } })}>{['Public', 'Private', 'Independent', 'Special school'].map((t) => <option key={t}>{t}</option>)}</select></div>
                  <div className="field"><label>Primary school language<span className="req">*</span></label><select value={draft.general.language} onChange={(e) => setDraft({ ...draft, general: { ...draft.general, language: e.target.value } })}>{['English', 'Afrikaans', 'isiZulu', 'isiXhosa', 'Sesotho', 'Setswana', 'Other'].map((l) => <option key={l}>{l}</option>)}</select></div>
                </div>
              </div>
              <div className="settings-card-ft"><span className="ft-note">Changes are saved only when you select Save Changes.</span><div className="ft-actions"><button type="button" className="btn-outline" onClick={() => cancelSection('general', 'General Information')}><i className="ti ti-rotate" />Cancel</button><button type="submit" className="btn-navy"><i className="ti ti-device-floppy" />Save Changes</button></div></div>
            </form>
          )}

          {section === 'academic' && (
            <form className="settings-card" onSubmit={(e) => { e.preventDefault(); saveSection('academic', 'Academic Settings') }}>
              <div className="settings-card-hd"><div><h2>Academic Settings</h2><p>Academic years, terms, grade structure and class naming rules.</p></div><span className="mini-badge blue">Current year {draft.academic.currentYear}</span></div>
              <div className="settings-card-bd">
                {renderErrorBox('academic')}
                <div className="form-grid">
                  <div className="field"><label>Current academic year<span className="req">*</span></label><select value={draft.academic.currentYear} onChange={(e) => setDraft({ ...draft, academic: { ...draft.academic, currentYear: e.target.value } })}>{draft.academic.years.map((y) => <option key={y.label}>{y.label}</option>)}</select></div>
                  <div className="field"><label>Number of academic terms<span className="req">*</span></label><input type="number" min={1} max={6} value={draft.academic.termCount} onChange={(e) => setDraft({ ...draft, academic: { ...draft.academic, termCount: Number(e.target.value) } })} /></div>
                  <div className="field"><label>Academic year start date<span className="req">*</span></label><input type="date" value={draft.academic.startDate} onChange={(e) => setDraft({ ...draft, academic: { ...draft.academic, startDate: e.target.value } })} /></div>
                  <div className="field"><label>Academic year end date<span className="req">*</span></label><input type="date" value={draft.academic.endDate} onChange={(e) => setDraft({ ...draft, academic: { ...draft.academic, endDate: e.target.value } })} /></div>
                  <div className="field"><label>Grade structure<span className="req">*</span></label><select value={draft.academic.gradeStructure} onChange={(e) => setDraft({ ...draft, academic: { ...draft.academic, gradeStructure: e.target.value } })}><option>Grade 8–12 (5 grades)</option><option>Grade 7–12 (6 grades)</option><option>Grade R–12 (13 grades)</option><option>Custom structure</option></select></div>
                  <div className="field"><label>Class naming convention<span className="req">*</span></label><input value={draft.academic.classNaming} onChange={(e) => setDraft({ ...draft, academic: { ...draft.academic, classNaming: e.target.value } })} /><span className="hint">Example: {'{Grade}{Section}'} produces 8A, 8B.</span></div>
                </div>
                <div className="section-divider" />
                <div className="section-subhead"><i className="ti ti-calendar" />Academic years</div>
                <div className="inline-table-wrap">
                  <table className="inline-table">
                    <thead><tr><th>Year</th><th>Start</th><th>End</th><th>Status</th><th style={{ textAlign: 'right' }}>Actions</th></tr></thead>
                    <tbody>
                      {draft.academic.years.map((y, i) => (
                        <tr key={y.label}>
                          <td><span className="id-cell">{y.label}</span></td><td>{y.start}</td><td>{y.end}</td>
                          <td><span className={`status-pill${y.label === draft.academic.currentYear ? ' current' : ''}`}>{y.label === draft.academic.currentYear ? 'Current' : 'Configured'}</span></td>
                          <td><div className="inline-actions"><button type="button" className="mini-btn" onClick={() => setYearModal({ index: i, item: { ...y } })}><i className="ti ti-pencil" /></button><button type="button" className="mini-btn" onClick={() => { setDraft({ ...draft, academic: { ...draft.academic, currentYear: y.label } }); showToast(`${y.label} set as current year`) }}>Set current</button><button type="button" className="mini-btn danger" onClick={() => setDraft({ ...draft, academic: { ...draft.academic, years: draft.academic.years.filter((_, idx) => idx !== i) } })}><i className="ti ti-trash" /></button></div></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}><button type="button" className="mini-btn" onClick={() => setYearModal({ index: null, item: { label: '', start: '', end: '' } })}><i className="ti ti-plus" />Add Academic Year</button></div>
                <div className="section-subhead"><i className="ti ti-calendar-event" />Terms for the current academic year</div>
                <div className="inline-table-wrap">
                  <table className="inline-table">
                    <thead><tr><th>Term name</th><th>Start date</th><th>End date</th><th style={{ textAlign: 'right' }}>Actions</th></tr></thead>
                    <tbody>
                      {draft.academic.terms.map((t, i) => (
                        <tr key={t.id}>
                          <td><input value={t.name} onChange={(e) => { const next = [...draft.academic.terms]; next[i] = { ...t, name: e.target.value }; setDraft({ ...draft, academic: { ...draft.academic, terms: next } }) }} /></td>
                          <td><input type="date" value={t.start} onChange={(e) => { const next = [...draft.academic.terms]; next[i] = { ...t, start: e.target.value }; setDraft({ ...draft, academic: { ...draft.academic, terms: next } }) }} /></td>
                          <td><input type="date" value={t.end} onChange={(e) => { const next = [...draft.academic.terms]; next[i] = { ...t, end: e.target.value }; setDraft({ ...draft, academic: { ...draft.academic, terms: next } }) }} /></td>
                          <td><div className="inline-actions"><button type="button" className="mini-btn" onClick={() => setTermModal({ index: i, item: { ...t } })}><i className="ti ti-pencil" /></button><button type="button" className="mini-btn danger" onClick={() => setDraft({ ...draft, academic: { ...draft.academic, terms: draft.academic.terms.filter((_, idx) => idx !== i), termCount: draft.academic.terms.length - 1 } })}><i className="ti ti-trash" /></button></div></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}><button type="button" className="mini-btn" onClick={() => setTermModal({ index: null, item: { id: '', name: '', start: '', end: '' } })}><i className="ti ti-plus" />Add Term</button></div>
              </div>
              <div className="settings-card-ft"><span className="ft-note">Term and academic-year dates are validated before saving.</span><div className="ft-actions"><button type="button" className="btn-outline" onClick={() => cancelSection('academic', 'Academic Settings')}><i className="ti ti-rotate" />Cancel</button><button type="submit" className="btn-navy"><i className="ti ti-device-floppy" />Save Changes</button></div></div>
            </form>
          )}

          {section === 'enrollment' && (
            <form className="settings-card" onSubmit={(e) => { e.preventDefault(); saveSection('enrollment', 'Enrollment Settings') }}>
              <div className="settings-card-hd"><div><h2>Enrollment Settings</h2><p>Default rules applied to new applications and class placement.</p></div><span className="mini-badge">Configuration only</span></div>
              <div className="settings-card-bd">
                {renderErrorBox('enrollment')}
                <div className="form-grid">
                  <div className="field"><label>Enrollment opening date<span className="req">*</span></label><input type="date" value={draft.enrollment.openDate} onChange={(e) => setDraft({ ...draft, enrollment: { ...draft.enrollment, openDate: e.target.value } })} /></div>
                  <div className="field"><label>Enrollment closing date<span className="req">*</span></label><input type="date" value={draft.enrollment.closeDate} onChange={(e) => setDraft({ ...draft, enrollment: { ...draft.enrollment, closeDate: e.target.value } })} /></div>
                  <div className="field"><label>Default enrollment status<span className="req">*</span></label><select value={draft.enrollment.defaultStatus} onChange={(e) => setDraft({ ...draft, enrollment: { ...draft.enrollment, defaultStatus: e.target.value } })}><option>Pending</option><option>Approved</option><option>Rejected</option><option>Draft</option></select></div>
                  <div className="field"><label>Maximum class capacity<span className="req">*</span></label><input type="number" min={1} max={200} value={draft.enrollment.maxCapacity} onChange={(e) => setDraft({ ...draft, enrollment: { ...draft.enrollment, maxCapacity: Number(e.target.value) } })} /></div>
                  <div className="field span-2"><label>Admission requirements description<span className="req">*</span></label><textarea value={draft.enrollment.requirements} onChange={(e) => setDraft({ ...draft, enrollment: { ...draft.enrollment, requirements: e.target.value } })} /></div>
                  <div className="field span-2">
                    <label>Approval defaults</label>
                    <div className="check-list">
                      <label className="check-item"><input type="checkbox" checked={draft.enrollment.requireApproval} onChange={(e) => setDraft({ ...draft, enrollment: { ...draft.enrollment, requireApproval: e.target.checked } })} /><span>New applications require approval</span></label>
                      <label className="check-item"><input type="checkbox" checked={draft.enrollment.transfersRequireApproval} onChange={(e) => setDraft({ ...draft, enrollment: { ...draft.enrollment, transfersRequireApproval: e.target.checked } })} /><span>Student transfers require approval</span></label>
                    </div>
                  </div>
                </div>
              </div>
              <div className="settings-card-ft"><span className="ft-note">Enrollment dates must form a valid range.</span><div className="ft-actions"><button type="button" className="btn-outline" onClick={() => cancelSection('enrollment', 'Enrollment Settings')}><i className="ti ti-rotate" />Cancel</button><button type="submit" className="btn-navy"><i className="ti ti-device-floppy" />Save Changes</button></div></div>
            </form>
          )}

          {section === 'communication' && (
            <form className="settings-card" onSubmit={(e) => { e.preventDefault(); saveSection('communication', 'Communication Settings') }}>
              <div className="settings-card-hd"><div><h2>Communication Settings</h2><p>Default contacts and preferred channels. No messages are sent from this page.</p></div><span className="mini-badge amber">Preferences only</span></div>
              <div className="settings-card-bd">
                {renderErrorBox('communication')}
                <div className="form-grid">
                  <div className="field"><label>Main school contact<span className="req">*</span></label><input value={draft.communication.mainContact} onChange={(e) => setDraft({ ...draft, communication: { ...draft.communication, mainContact: e.target.value } })} /></div>
                  <div className="field"><label>Administrative contact<span className="req">*</span></label><input value={draft.communication.adminContact} onChange={(e) => setDraft({ ...draft, communication: { ...draft.communication, adminContact: e.target.value } })} /></div>
                  <div className="field"><label>Default communication language<span className="req">*</span></label><select value={draft.communication.language} onChange={(e) => setDraft({ ...draft, communication: { ...draft.communication, language: e.target.value } })}>{['English', 'Afrikaans', 'isiZulu', 'isiXhosa', 'Sesotho', 'Setswana'].map((l) => <option key={l}>{l}</option>)}</select></div>
                  <div className="field">
                    <label>Default communication channels</label>
                    <div className="hint">Select all channels that should be available by default.</div>
                    <div className="check-list" style={{ marginTop: 8 }}>
                      {['Email', 'In-app', 'SMS', 'Parent portal'].map((c) => <label className="check-item" key={c}><input type="checkbox" checked={draft.communication.channels.includes(c)} onChange={() => setDraft({ ...draft, communication: { ...draft.communication, channels: toggleArrayItem(draft.communication.channels, c) } })} /><span>{c === 'In-app' ? 'In-app notifications' : c}</span></label>)}
                    </div>
                  </div>
                  <div className="field span-2">
                    <label>Announcement preferences</label>
                    <div className="check-list">
                      {([
                        ['Email', 'Email announcement summary'],
                        ['In-app', 'In-app announcement alert'],
                        ['SMS', 'SMS announcement alert'],
                        ['Parent portal', 'Parent portal announcement'],
                      ] as Array<[string, string]>).map(([val, label]) => (
                        <label className="check-item" key={val}>
                          <input type="checkbox" checked={draft.communication.announcementPrefs.includes(val)} onChange={() => setDraft({ ...draft, communication: { ...draft.communication, announcementPrefs: toggleArrayItem(draft.communication.announcementPrefs, val) } })} />
                          <span>{label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className="field span-2">
                    <label>Notification preferences</label>
                    <div className="check-list">
                      {([
                        ['Email', 'Email notification digest'],
                        ['In-app', 'In-app notification'],
                        ['SMS', 'SMS notification'],
                        ['Parent portal', 'Parent portal notification'],
                      ] as Array<[string, string]>).map(([val, label]) => (
                        <label className="check-item" key={val}>
                          <input type="checkbox" checked={draft.communication.notificationPrefs.includes(val)} onChange={() => setDraft({ ...draft, communication: { ...draft.communication, notificationPrefs: toggleArrayItem(draft.communication.notificationPrefs, val) } })} />
                          <span>{label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className="field span-2">
                    <label>SMS notification preferences</label>
                    <div className="check-list">
                      {['Enrollment alerts', 'Attendance alerts', 'Fee reminders', 'Emergency notices'].map((c) => <label className="check-item" key={c}><input type="checkbox" checked={draft.communication.smsPrefs.includes(c)} onChange={() => setDraft({ ...draft, communication: { ...draft.communication, smsPrefs: toggleArrayItem(draft.communication.smsPrefs, c) } })} /><span>{c}</span></label>)}
                    </div>
                    <span className="hint">SMS preferences are stored locally; this prototype does not send SMS messages.</span>
                  </div>
                </div>
              </div>
              <div className="settings-card-ft"><span className="ft-note">Changing preferences here does not send any messages.</span><div className="ft-actions"><button type="button" className="btn-outline" onClick={() => cancelSection('communication', 'Communication Settings')}><i className="ti ti-rotate" />Cancel</button><button type="submit" className="btn-navy"><i className="ti ti-device-floppy" />Save Changes</button></div></div>
            </form>
          )}

          {section === 'access' && (
            <form className="settings-card" onSubmit={(e) => { e.preventDefault(); saveSection('access', 'User and Access Defaults') }}>
              <div className="settings-card-hd"><div><h2>User and Access Defaults</h2><p>Defaults for newly created accounts. Detailed permissions live in access-control architecture.</p></div><span className="mini-badge blue">Defaults</span></div>
              <div className="settings-card-bd">
                {renderErrorBox('access')}
                <div className="form-grid">
                  <div className="field"><label>Default role for new accounts<span className="req">*</span></label><select value={draft.access.defaultRole} onChange={(e) => setDraft({ ...draft, access: { ...draft.access, defaultRole: e.target.value } })}>{['Teacher', 'Learner', 'Parent', 'Administrator', 'Office Staff'].map((r) => <option key={r}>{r}</option>)}</select></div>
                  <div className="field"><label>Account activation default<span className="req">*</span></label><select value={draft.access.activationDefault} onChange={(e) => setDraft({ ...draft, access: { ...draft.access, activationDefault: e.target.value } })}>{['Require administrator activation', 'Activate immediately', 'Send activation invitation'].map((a) => <option key={a}>{a}</option>)}</select></div>
                  <div className="field span-2"><label>Password policy guidance<span className="req">*</span></label><textarea value={draft.access.passwordGuidance} onChange={(e) => setDraft({ ...draft, access: { ...draft.access, passwordGuidance: e.target.value } })} /><span className="hint">Guidance text only; password enforcement belongs to authentication services.</span></div>
                  <div className="field"><label>Session timeout preference<span className="req">*</span></label><select value={draft.access.sessionTimeout} onChange={(e) => setDraft({ ...draft, access: { ...draft.access, sessionTimeout: e.target.value } })}><option value="15">15 minutes</option><option value="30">30 minutes</option><option value="60">60 minutes</option><option value="120">120 minutes</option></select></div>
                </div>
              </div>
              <div className="settings-card-ft"><span className="ft-note">These are defaults, not a permissions editor.</span><div className="ft-actions"><button type="button" className="btn-outline" onClick={() => cancelSection('access', 'User and Access Defaults')}><i className="ti ti-rotate" />Cancel</button><button type="submit" className="btn-navy"><i className="ti ti-device-floppy" />Save Changes</button></div></div>
            </form>
          )}

          {section === 'appearance' && (
            <form className="settings-card" onSubmit={(e) => { e.preventDefault(); saveSection('appearance', 'Appearance and Preferences') }}>
              <div className="settings-card-hd"><div><h2>Appearance and Preferences</h2><p>Shared display defaults used across the prototype.</p></div><span className="mini-badge blue">Ubuntu Ethos Dark</span></div>
              <div className="settings-card-bd">
                {renderErrorBox('appearance')}
                <div className="form-grid">
                  <div className="field span-2">
                    <label>School logo preview</label>
                    <div className="logo-row">
                      <div className="logo-preview">{logoPreview}</div>
                      <div className="logo-actions"><span className="hint">This mirrors the logo configured in General Information.</span><button type="button" className="mini-btn" onClick={() => setSection('general')}><i className="ti ti-pencil" />Edit logo</button></div>
                    </div>
                  </div>
                  <div className="field"><label>School display name<span className="req">*</span></label><input value={draft.appearance.displayName} onChange={(e) => setDraft({ ...draft, appearance: { ...draft.appearance, displayName: e.target.value } })} /></div>
                  <div className="field"><label>Date format<span className="req">*</span></label><select value={draft.appearance.dateFormat} onChange={(e) => setDraft({ ...draft, appearance: { ...draft.appearance, dateFormat: e.target.value } })}>{['DD MMM YYYY', 'YYYY-MM-DD', 'MM/DD/YYYY', 'DD/MM/YYYY'].map((f) => <option key={f}>{f}</option>)}</select></div>
                  <div className="field"><label>Time format<span className="req">*</span></label><select value={draft.appearance.timeFormat} onChange={(e) => setDraft({ ...draft, appearance: { ...draft.appearance, timeFormat: e.target.value } })}><option>24-hour</option><option>12-hour</option></select></div>
                  <div className="field"><label>Default dashboard preference<span className="req">*</span></label><select value={draft.appearance.dashboardPreference} onChange={(e) => setDraft({ ...draft, appearance: { ...draft.appearance, dashboardPreference: e.target.value } })}><option>Overview first</option><option>Enrollments first</option><option>Reports first</option><option>Communication first</option></select></div>
                  <div className="field"><label>Theme preference</label><select disabled><option>Ubuntu Ethos Dark (active)</option></select><span className="hint">Aligned with the Ubuntufy Admin Suite dark design system.</span></div>
                </div>
              </div>
              <div className="settings-card-ft"><span className="ft-note">Display preferences are saved locally and applied to this prototype only.</span><div className="ft-actions"><button type="button" className="btn-outline" onClick={() => cancelSection('appearance', 'Appearance and Preferences')}><i className="ti ti-rotate" />Cancel</button><button type="submit" className="btn-navy"><i className="ti ti-device-floppy" />Save Changes</button></div></div>
            </form>
          )}

          {section === 'system' && (
            <div className="settings-card">
              <div className="settings-card-hd"><div><h2>System Information</h2><p>Read-only prototype details and local storage status.</p></div><span className="mini-badge green">Local storage</span></div>
              <div className="settings-card-bd">
                <div className="info-grid">
                  <div className="info-tile"><div className="stat-lbl">Platform name</div><div className="info-value">Ubuntufy</div><div className="info-sub">School Management</div></div>
                  <div className="info-tile"><div className="stat-lbl">Prototype version</div><div className="info-value">{saved.system.version}</div><div className="info-sub">React Admin Suite</div></div>
                  <div className="info-tile"><div className="stat-lbl">Last settings update</div><div className="info-value">{formatDateTime(saved.system.lastUpdated)}</div><div className="info-sub">Most recent saved change</div></div>
                  <div className="info-tile"><div className="stat-lbl">Current academic year</div><div className="info-value">{saved.academic.currentYear}</div><div className="info-sub">Configured in Academic Settings</div></div>
                  <div className="info-tile"><div className="stat-lbl">Data storage status</div><div className="info-value">Local browser storage (active)</div><div className="info-sub">Local browser storage only</div></div>
                  <div className="info-tile"><div className="stat-lbl">Last saved timestamp</div><div className="info-value">{formatDateTime(saved.system.lastSaved)}</div><div className="info-sub">Persisted in localStorage</div></div>
                </div>
              </div>
              <div className="settings-card-ft"><span className="ft-note">Resetting clears saved settings and restores the seeded prototype values.</span><div className="ft-actions"><button type="button" className="btn-danger" onClick={() => setConfirmState({ title: 'Reset all settings', message: 'This clears saved settings from local storage and restores the seeded prototype values.', action: () => { const fresh = JSON.parse(JSON.stringify(DEFAULT_SETTINGS)) as SchoolSettings; setSaved(fresh); setDraft(fresh); showToast('Settings reset to prototype defaults') } })}><i className="ti ti-trash" />Reset All Settings</button></div></div>
            </div>
          )}
        </div>
      </div>

      {/* Term Modal */}
      <div className={`overlay${termModal ? ' open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setTermModal(null) }}>
        {termModal && (
          <div className="sheet narrow" role="dialog" aria-modal="true">
            <div className="sheet-hd"><div><div className="sheet-title">{termModal.index == null ? 'Add Term' : 'Edit Term'}</div><div className="sheet-subtitle">Term dates must not overlap another term.</div></div><button type="button" className="sheet-close" onClick={() => setTermModal(null)}><i className="ti ti-x" /></button></div>
            <form onSubmit={saveTerm}>
              <div className="form-grid">
                <div className="field span-2"><label>Term name<span className="req">*</span></label><input value={termModal.item.name} onChange={(e) => setTermModal({ ...termModal, item: { ...termModal.item, name: e.target.value } })} /></div>
                <div className="field"><label>Start date<span className="req">*</span></label><input type="date" value={termModal.item.start} onChange={(e) => setTermModal({ ...termModal, item: { ...termModal.item, start: e.target.value } })} /></div>
                <div className="field"><label>End date<span className="req">*</span></label><input type="date" value={termModal.item.end} onChange={(e) => setTermModal({ ...termModal, item: { ...termModal.item, end: e.target.value } })} /></div>
              </div>
              <div className="sheet-actions"><button type="button" className="btn-outline" onClick={() => setTermModal(null)}>Cancel</button><button type="submit" className="btn-navy">Save Term</button></div>
            </form>
          </div>
        )}
      </div>

      {/* Year Modal */}
      <div className={`overlay${yearModal ? ' open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setYearModal(null) }}>
        {yearModal && (
          <div className="sheet narrow" role="dialog" aria-modal="true">
            <div className="sheet-hd"><div><div className="sheet-title">{yearModal.index == null ? 'Add Academic Year' : 'Edit Academic Year'}</div><div className="sheet-subtitle">Academic years must not overlap.</div></div><button type="button" className="sheet-close" onClick={() => setYearModal(null)}><i className="ti ti-x" /></button></div>
            <form onSubmit={saveYear}>
              <div className="form-grid">
                <div className="field span-2"><label>Academic year label<span className="req">*</span></label><input placeholder="2027" value={yearModal.item.label} onChange={(e) => setYearModal({ ...yearModal, item: { ...yearModal.item, label: e.target.value } })} /></div>
                <div className="field"><label>Start date<span className="req">*</span></label><input type="date" value={yearModal.item.start} onChange={(e) => setYearModal({ ...yearModal, item: { ...yearModal.item, start: e.target.value } })} /></div>
                <div className="field"><label>End date<span className="req">*</span></label><input type="date" value={yearModal.item.end} onChange={(e) => setYearModal({ ...yearModal, item: { ...yearModal.item, end: e.target.value } })} /></div>
              </div>
              <div className="sheet-actions"><button type="button" className="btn-outline" onClick={() => setYearModal(null)}>Cancel</button><button type="submit" className="btn-navy">Save Year</button></div>
            </form>
          </div>
        )}
      </div>

      {/* Confirm Modal */}
      <div className={`overlay${confirmState ? ' open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setConfirmState(null) }}>
        {confirmState && (
          <div className="sheet narrow" role="dialog" aria-modal="true">
            <div className="sheet-hd"><div className="sheet-title">{confirmState.title}</div><button type="button" className="sheet-close" onClick={() => setConfirmState(null)}><i className="ti ti-x" /></button></div>
            <p style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.6 }}>{confirmState.message}</p>
            <div className="sheet-actions"><button type="button" className="btn-outline" onClick={() => setConfirmState(null)}>Cancel</button><button type="button" className="btn-danger" onClick={() => { confirmState.action(); setConfirmState(null) }}>Confirm</button></div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function AdminSettings() {
  return (
    <AdminLayout
      topbarTitle="School Management"
      topbarSub="Configuration centre"
      searchPlaceholder="Search settings…"
      searchShortcut="/"
    >
      <SettingsInner />
    </AdminLayout>
  )
}
