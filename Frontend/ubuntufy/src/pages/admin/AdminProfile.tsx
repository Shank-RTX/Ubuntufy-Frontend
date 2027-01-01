import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import AdminLayout from '../../layouts/AdminLayout'
import { useAdminShell } from './adminShellContext'
import './styles/profile.css'

interface ProfileData {
  firstName: string
  lastName: string
  email: string
  phone: string
  displayName: string
  photo: string
  updatedAt: string
}

interface ProfilePreferences {
  language: string
  dateFormat: string
  timeFormat: string
  emailNotifications: boolean
  smsNotifications: boolean
  inAppNotifications: boolean
}

interface ActivityItem {
  id: string
  title: string
  description: string
  ts: string
  icon: string
}

const PROFILE_KEY = 'ubuntify_profile_v1'
const PREFS_KEY = 'ubuntify_profile_prefs_v1'
const ACTIVITY_KEY = 'ubuntify_profile_activity_v1'
const SCHOOL_SETTINGS_KEY = 'ubuntify_school_settings_v1'
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const DEFAULT_PROFILE: ProfileData = {
  firstName: 'Amahle',
  lastName: 'Mokoena',
  email: 'a.mokoena@ubuntify.school',
  phone: '+27 82 551 0198',
  displayName: 'A. Mokoena',
  photo: '',
  updatedAt: '2026-11-12T10:20:00Z',
}

const DEFAULT_PREFERENCES: ProfilePreferences = {
  language: 'English (South Africa)',
  dateFormat: 'DD MMM YYYY',
  timeFormat: '24-hour',
  emailNotifications: true,
  smsNotifications: true,
  inAppNotifications: true,
}

const DEFAULT_ACTIVITIES: ActivityItem[] = [
  { id: 'ACT-SEED-4', title: 'Last login', description: 'Signed in from Chrome on Windows', ts: '2026-11-18T08:35:00Z', icon: 'ti ti-login' },
  { id: 'ACT-SEED-3', title: 'Profile updated', description: 'Display name and contact details reviewed', ts: '2026-11-12T10:20:00Z', icon: 'ti ti-user-edit' },
  { id: 'ACT-SEED-2', title: 'Password change requested', description: 'Simulated password validation completed locally', ts: '2026-10-28T14:08:00Z', icon: 'ti ti-key' },
  { id: 'ACT-SEED-1', title: 'Notification preferences updated', description: 'Email and in-app notifications enabled', ts: '2026-10-15T09:12:00Z', icon: 'ti ti-bell' },
]

function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : JSON.parse(JSON.stringify(fallback)) as T
  } catch {
    return JSON.parse(JSON.stringify(fallback)) as T
  }
}

function readSchoolName(): string {
  try {
    const raw = localStorage.getItem(SCHOOL_SETTINGS_KEY)
    if (!raw) return 'Ubuntufy School'
    const settings = JSON.parse(raw) as { appearance?: { displayName?: string }; general?: { schoolName?: string } }
    return settings.appearance?.displayName || settings.general?.schoolName || 'Ubuntufy School'
  } catch {
    return 'Ubuntufy School'
  }
}

function initialsFrom(profile: Pick<ProfileData, 'firstName' | 'lastName'>): string {
  return `${(profile.firstName || '').charAt(0)}${(profile.lastName || '').charAt(0)}`.toUpperCase() || 'AM'
}

function formatDateTime(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date)
}

function formatActivityTime(ts: string): string {
  const date = new Date(ts)
  if (Number.isNaN(date.getTime())) return '—'
  const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false }).format(date)
  if (String(ts).slice(0, 10) === '2026-11-18') return `Today, ${time}`
  return formatDateTime(ts)
}

function passwordScore(value: string): number {
  let score = 0
  if (value.length >= 8) score += 1
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score += 1
  if (/\d/.test(value)) score += 1
  if (/[^A-Za-z0-9]/.test(value)) score += 1
  return score
}

function ProfileInner() {
  const { globalQuery, showToast } = useAdminShell()

  const [savedProfile, setSavedProfile] = useState<ProfileData>(() => ({
    ...DEFAULT_PROFILE,
    ...loadJSON<Partial<ProfileData>>(PROFILE_KEY, DEFAULT_PROFILE),
  }))
  const [draftProfile, setDraftProfile] = useState<ProfileData>(savedProfile)
  const [preferences, setPreferences] = useState<ProfilePreferences>(() => ({
    ...DEFAULT_PREFERENCES,
    ...loadJSON<Partial<ProfilePreferences>>(PREFS_KEY, DEFAULT_PREFERENCES),
  }))
  const [activities, setActivities] = useState<ActivityItem[]>(() => {
    const loaded = loadJSON<ActivityItem[]>(ACTIVITY_KEY, DEFAULT_ACTIVITIES)
    return Array.isArray(loaded) && loaded.length ? loaded : JSON.parse(JSON.stringify(DEFAULT_ACTIVITIES)) as ActivityItem[]
  })
  const [editing, setEditing] = useState(false)
  const [schoolName, setSchoolName] = useState<string>(readSchoolName)

  const [profileErrors, setProfileErrors] = useState<string[]>([])
  const [profileFieldErrors, setProfileFieldErrors] = useState<Record<string, string>>({})

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [passwordErrors, setPasswordErrors] = useState<string[]>([])
  const [passwordFieldErrors, setPasswordFieldErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    setSchoolName(readSchoolName())
  }, [])

  function saveJSON(key: string, value: unknown) {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      showToast('Local storage is unavailable; changes are session-only.', true)
    }
  }

  function addActivity(title: string, description: string, icon: string) {
    const next: ActivityItem[] = [
      { id: `ACT-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, title, description, ts: new Date().toISOString(), icon },
      ...activities,
    ].slice(0, 8)
    setActivities(next)
    saveJSON(ACTIVITY_KEY, next)
  }

  function enableEdit() {
    if (editing) {
      showToast('Profile is already in edit mode')
      return
    }
    setEditing(true)
    setDraftProfile({ ...savedProfile })
    setProfileErrors([])
    setProfileFieldErrors({})
    showToast('Profile edit mode enabled')
  }

  function cancelEdit() {
    if (!editing) {
      showToast('No unsaved changes to cancel')
      return
    }
    setEditing(false)
    setDraftProfile({ ...savedProfile })
    setProfileErrors([])
    setProfileFieldErrors({})
    showToast('Profile changes cancelled')
  }

  function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    if (!editing) {
      event.target.value = ''
      return
    }
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      showToast('Choose an image file', true)
      event.target.value = ''
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      showToast('Image must be 2 MB or smaller', true)
      event.target.value = ''
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      setDraftProfile((prev) => ({ ...prev, photo: String(reader.result) }))
      showToast('Profile photo preview updated')
    }
    reader.onerror = () => showToast('Could not read the selected image', true)
    reader.readAsDataURL(file)
  }

  function handleSaveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editing) {
      showToast('Click Edit Profile first', true)
      return
    }
    const first = draftProfile.firstName.trim()
    const last = draftProfile.lastName.trim()
    const email = draftProfile.email.trim()
    const phone = draftProfile.phone.trim()
    const display = draftProfile.displayName.trim()

    const errors: string[] = []
    const fieldErrs: Record<string, string> = {}
    if (!first) { errors.push('First name is required.'); fieldErrs.firstName = 'Required' }
    if (!last) { errors.push('Last name is required.'); fieldErrs.lastName = 'Required' }
    if (!email) { errors.push('Email address is required.'); fieldErrs.email = 'Required' }
    else if (!EMAIL_RE.test(email)) { errors.push('Enter a valid email address.'); fieldErrs.email = 'Enter a valid email address.' }
    if (!phone) { errors.push('Phone number is required.'); fieldErrs.phone = 'Required' }
    else if (phone.replace(/\D/g, '').length < 7) { errors.push('Enter a valid phone number.'); fieldErrs.phone = 'Enter a valid phone number.' }
    if (!display) { errors.push('Preferred display name is required.'); fieldErrs.displayName = 'Required' }

    setProfileErrors(errors)
    setProfileFieldErrors(fieldErrs)
    if (errors.length) return

    const updated: ProfileData = {
      ...draftProfile,
      firstName: first,
      lastName: last,
      email,
      phone,
      displayName: display,
      updatedAt: new Date().toISOString(),
    }
    setSavedProfile(updated)
    setDraftProfile(updated)
    saveJSON(PROFILE_KEY, updated)
    setEditing(false)
    addActivity('Profile updated', 'Personal information and photo preference saved locally.', 'ti ti-user-edit')
    showToast('Profile changes saved')
  }

  function resetPasswordFields() {
    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
    setShowCurrent(false)
    setShowNew(false)
    setShowConfirm(false)
  }

  function handleClearPassword() {
    setPasswordErrors([])
    setPasswordFieldErrors({})
    resetPasswordFields()
    showToast('Password fields cleared')
  }

  function handleSavePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const score = passwordScore(newPassword)
    const errors: string[] = []
    const fieldErrs: Record<string, string> = {}
    if (!currentPassword) { errors.push('Current password is required.'); fieldErrs.currentPassword = 'Required' }
    if (newPassword.length < 8) { errors.push('New password must be at least 8 characters.'); fieldErrs.newPassword = 'Use at least 8 characters.' }
    else if (score < 2) { errors.push('Choose a stronger new password.'); fieldErrs.newPassword = 'Choose a stronger password.' }
    if (!confirmPassword) { errors.push('Confirm new password is required.'); fieldErrs.confirmPassword = 'Required' }
    else if (newPassword !== confirmPassword) { errors.push('New password and confirmation must match.'); fieldErrs.confirmPassword = 'Passwords do not match.' }

    setPasswordErrors(errors)
    setPasswordFieldErrors(fieldErrs)
    if (errors.length) return

    addActivity('Password change requested', 'Simulated password validation completed locally; no password was changed or stored.', 'ti ti-key')
    resetPasswordFields()
    showToast('Password validation simulated — no password changed')
  }

  function handleSavePreferences(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    saveJSON(PREFS_KEY, preferences)
    addActivity('Notification preferences updated', 'Language, date, time and notification preferences saved locally.', 'ti ti-bell')
    showToast('Preferences saved')
  }

  function handleResetDemo() {
    const freshProfile = { ...DEFAULT_PROFILE }
    const freshPrefs = { ...DEFAULT_PREFERENCES }
    const freshActivities = JSON.parse(JSON.stringify(DEFAULT_ACTIVITIES)) as ActivityItem[]
    setSavedProfile(freshProfile)
    setDraftProfile(freshProfile)
    setPreferences(freshPrefs)
    setActivities(freshActivities)
    setEditing(false)
    setProfileErrors([])
    setProfileFieldErrors({})
    setPasswordErrors([])
    setPasswordFieldErrors({})
    resetPasswordFields()
    saveJSON(PROFILE_KEY, freshProfile)
    saveJSON(PREFS_KEY, freshPrefs)
    saveJSON(ACTIVITY_KEY, freshActivities)
    showToast('Demo data reset')
  }

  const score = passwordScore(newPassword)
  const strengthLabel = !newPassword ? 'Not set' : score <= 1 ? 'Weak' : score === 2 ? 'Fair' : score === 3 ? 'Good' : 'Strong'
  const strengthHint = !newPassword
    ? 'Use at least 8 characters with a mix of uppercase, lowercase, numbers and symbols.'
    : score <= 1
      ? 'Add more characters and mix uppercase, lowercase, numbers and symbols.'
      : score === 2
        ? 'Add a number or symbol to make this password stronger.'
        : 'This would pass the simulated password checks.'
  const strengthWidth = newPassword ? `${Math.max(12, score * 25)}%` : '0%'
  const strengthClass = score >= 4 ? ' strong' : score >= 3 ? ' medium' : ''

  const term = globalQuery.trim().toLowerCase()
  const showCard = (keywords: string) => !term || keywords.toLowerCase().includes(term)
  const fullName = [savedProfile.firstName, savedProfile.lastName].filter(Boolean).join(' ')
  const headerInitials = initialsFrom(savedProfile)
  const draftInitials = initialsFrom(draftProfile)

  return (
    <div className="adm-profile" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <section className="page-header">
        <div>
          <div className="breadcrumb">
            <Link to="/admin">Dashboard</Link>
            <i className="ti ti-chevron-right" />
            <span>Account</span>
            <i className="ti ti-chevron-right" />
            <span>Profile</span>
          </div>
          <h1 className="page-title">Profile</h1>
          <p className="page-subtitle">Manage your personal details, account preferences and simulated security settings.</p>
        </div>
        <div className="header-actions">
          <button type="button" className="btn-navy" onClick={enableEdit}>
            <i className="ti ti-user-edit" />Edit Profile
          </button>
        </div>
      </section>

      {showCard(`${fullName} ${savedProfile.email} ${schoolName} School Administrator Active account`) && (
        <section className="settings-card profile-header-card">
          <div className="profile-cover" />
          <div className="profile-header-body">
            <div className="profile-avatar-lg">
              {savedProfile.photo ? <img src={savedProfile.photo} alt="" /> : headerInitials}
            </div>
            <div className="profile-identity">
              <div className="profile-name">{fullName}</div>
              <div className="profile-email">{savedProfile.email}</div>
              <div className="profile-badges">
                <span className="mini-badge blue">School Administrator</span>
                <span className="mini-badge green">Active account</span>
                <span className="mini-badge">{schoolName}</span>
              </div>
            </div>
            <button type="button" className="btn-outline" onClick={enableEdit}>
              <i className="ti ti-pencil" />Edit Profile
            </button>
          </div>
        </section>
      )}

      <div className="profile-layout">
        <div className="profile-column">
          {showCard(`Personal Information Update the details other users see ${draftProfile.firstName} ${draftProfile.lastName} ${draftProfile.email} ${draftProfile.phone} ${draftProfile.displayName} photo`) && (
            <section className="settings-card">
              <div className="settings-card-hd">
                <div>
                  <h2>Personal Information</h2>
                  <p>Update the details other users see in Ubuntufy.</p>
                </div>
                <span className={`mini-badge${editing ? ' amber' : ''}`}>{editing ? 'Editing' : 'View only'}</span>
              </div>
              <form onSubmit={handleSaveProfile} noValidate>
                <div className="settings-card-bd">
                  {profileErrors.length > 0 && (
                    <div className="error-box show">
                      <strong>Please correct the following:</strong>
                      <ul style={{ margin: '6px 0 0 16px' }}>
                        {profileErrors.map((err) => <li key={err}>{err}</li>)}
                      </ul>
                    </div>
                  )}
                  <div className="logo-row">
                    <div className="profile-photo-preview">
                      {draftProfile.photo ? <img src={draftProfile.photo} alt="" /> : <span>{draftInitials}</span>}
                    </div>
                    <div className="logo-actions">
                      <input type="file" accept="image/*" disabled={!editing} onChange={handlePhotoChange} title="Choose a profile photo" />
                      <div className="hint">PNG, JPG or GIF up to 2 MB. The preview stays in this browser.</div>
                    </div>
                  </div>
                  <div className="form-grid">
                    <div className={`field${profileFieldErrors.firstName ? ' invalid' : ''}`}>
                      <label htmlFor="prof-firstName">First name<span className="req">*</span></label>
                      <input id="prof-firstName" type="text" disabled={!editing} value={draftProfile.firstName} onChange={(e) => setDraftProfile((p) => ({ ...p, firstName: e.target.value }))} />
                      <span className="err">{profileFieldErrors.firstName || ''}</span>
                    </div>
                    <div className={`field${profileFieldErrors.lastName ? ' invalid' : ''}`}>
                      <label htmlFor="prof-lastName">Last name<span className="req">*</span></label>
                      <input id="prof-lastName" type="text" disabled={!editing} value={draftProfile.lastName} onChange={(e) => setDraftProfile((p) => ({ ...p, lastName: e.target.value }))} />
                      <span className="err">{profileFieldErrors.lastName || ''}</span>
                    </div>
                    <div className={`field${profileFieldErrors.email ? ' invalid' : ''}`}>
                      <label htmlFor="prof-email">Email address<span className="req">*</span></label>
                      <input id="prof-email" type="email" disabled={!editing} value={draftProfile.email} onChange={(e) => setDraftProfile((p) => ({ ...p, email: e.target.value }))} />
                      <span className="err">{profileFieldErrors.email || ''}</span>
                    </div>
                    <div className={`field${profileFieldErrors.phone ? ' invalid' : ''}`}>
                      <label htmlFor="prof-phone">Phone number<span className="req">*</span></label>
                      <input id="prof-phone" type="tel" disabled={!editing} value={draftProfile.phone} onChange={(e) => setDraftProfile((p) => ({ ...p, phone: e.target.value }))} />
                      <span className="err">{profileFieldErrors.phone || ''}</span>
                    </div>
                    <div className={`field span-2${profileFieldErrors.displayName ? ' invalid' : ''}`}>
                      <label htmlFor="prof-displayName">Preferred display name<span className="req">*</span></label>
                      <input id="prof-displayName" type="text" disabled={!editing} value={draftProfile.displayName} onChange={(e) => setDraftProfile((p) => ({ ...p, displayName: e.target.value }))} />
                      <span className="hint">Shown in topbars and activity lists where a short name is needed.</span>
                      <span className="err">{profileFieldErrors.displayName || ''}</span>
                    </div>
                  </div>
                </div>
                <div className="settings-card-ft">
                  <span className="ft-note">Role and account status are managed through administration workflows.</span>
                  <div className="ft-actions">
                    <button type="button" className="btn-outline" disabled={!editing} onClick={cancelEdit}>Cancel</button>
                    <button type="submit" className="btn-navy" disabled={!editing}>
                      <i className="ti ti-device-floppy" />Save Changes
                    </button>
                  </div>
                </div>
              </form>
            </section>
          )}

          {showCard('Security Simulated password validation session information Current password New password strength Active sessions Chrome Safari mobile app') && (
            <section className="settings-card">
              <div className="settings-card-hd">
                <div>
                  <h2>Security</h2>
                  <p>Simulated password validation and session information.</p>
                </div>
                <span className="mini-badge amber">Prototype only</span>
              </div>
              <div className="settings-card-bd">
                <form onSubmit={handleSavePassword} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {passwordErrors.length > 0 && (
                    <div className="error-box show">
                      <strong>Please correct the following:</strong>
                      <ul style={{ margin: '6px 0 0 16px' }}>
                        {passwordErrors.map((err) => <li key={err}>{err}</li>)}
                      </ul>
                    </div>
                  )}
                  <div className="form-grid">
                    <div className={`field span-2${passwordFieldErrors.currentPassword ? ' invalid' : ''}`}>
                      <label htmlFor="prof-currentPassword">Current password<span className="req">*</span></label>
                      <div className="password-input">
                        <input
                          id="prof-currentPassword"
                          type={showCurrent ? 'text' : 'password'}
                          autoComplete="current-password"
                          placeholder="Enter current password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                        />
                        <button type="button" className="password-toggle" title={showCurrent ? 'Hide password' : 'Show password'} aria-label={showCurrent ? 'Hide password' : 'Show password'} onClick={() => setShowCurrent((v) => !v)}>
                          <i className={`ti ti-${showCurrent ? 'eye-off' : 'eye'}`} />
                        </button>
                      </div>
                      <span className="err">{passwordFieldErrors.currentPassword || ''}</span>
                    </div>
                    <div className={`field span-2${passwordFieldErrors.newPassword ? ' invalid' : ''}`}>
                      <label htmlFor="prof-newPassword">New password<span className="req">*</span></label>
                      <div className="password-input">
                        <input
                          id="prof-newPassword"
                          type={showNew ? 'text' : 'password'}
                          autoComplete="new-password"
                          placeholder="At least 8 characters"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                        />
                        <button type="button" className="password-toggle" title={showNew ? 'Hide password' : 'Show password'} aria-label={showNew ? 'Hide password' : 'Show password'} onClick={() => setShowNew((v) => !v)}>
                          <i className={`ti ti-${showNew ? 'eye-off' : 'eye'}`} />
                        </button>
                      </div>
                      <span className="err">{passwordFieldErrors.newPassword || ''}</span>
                    </div>
                    <div className={`field span-2${passwordFieldErrors.confirmPassword ? ' invalid' : ''}`}>
                      <label htmlFor="prof-confirmPassword">Confirm new password<span className="req">*</span></label>
                      <div className="password-input">
                        <input
                          id="prof-confirmPassword"
                          type={showConfirm ? 'text' : 'password'}
                          autoComplete="new-password"
                          placeholder="Repeat new password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                        />
                        <button type="button" className="password-toggle" title={showConfirm ? 'Hide password' : 'Show password'} aria-label={showConfirm ? 'Hide password' : 'Show password'} onClick={() => setShowConfirm((v) => !v)}>
                          <i className={`ti ti-${showConfirm ? 'eye-off' : 'eye'}`} />
                        </button>
                      </div>
                      <span className="err">{passwordFieldErrors.confirmPassword || ''}</span>
                    </div>
                  </div>
                  <div className="strength-box">
                    <div className="strength-head"><span>Password strength</span><span>{strengthLabel}</span></div>
                    <div className="strength-track"><div className={`strength-fill${strengthClass}`} style={{ width: strengthWidth }} /></div>
                    <div className="strength-hint">{strengthHint}</div>
                  </div>
                  <div className="settings-card-ft" style={{ padding: 0, border: 'none', background: 'transparent' }}>
                    <span className="ft-note">No password is changed or stored by this prototype.</span>
                    <div className="ft-actions">
                      <button type="button" className="btn-outline" onClick={handleClearPassword}>Clear</button>
                      <button type="submit" className="btn-navy"><i className="ti ti-shield-check" />Save Password</button>
                    </div>
                  </div>
                </form>
                <div className="session-divider">
                  <div className="session-heading">Active sessions</div>
                  <div className="session-list">
                    <div className="session-item"><i className="ti ti-device-laptop" /><div><strong>Chrome on Windows · This device</strong><span>Johannesburg, South Africa · Simulated IP 192.0.2.18 · Last active 18 Nov 2026, 08:35</span></div></div>
                    <div className="session-item"><i className="ti ti-device-tablet" /><div><strong>Safari on iPad</strong><span>Cape Town, South Africa · Simulated IP 192.0.2.46 · Last active 17 Nov 2026, 19:12</span></div></div>
                    <div className="session-item"><i className="ti ti-device-mobile" /><div><strong>Ubuntufy mobile app</strong><span>Durban, South Africa · Simulated IP 192.0.2.77 · Last active 15 Nov 2026, 07:48</span></div></div>
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>

        <div className="profile-column">
          {showCard(`Account Information USR-0004 Assigned role School Administrator ${schoolName} Active created last login`) && (
            <section className="settings-card">
              <div className="settings-card-hd">
                <div>
                  <h2>Account Information</h2>
                  <p>Read-only account metadata.</p>
                </div>
                <i className="ti ti-shield-lock" style={{ color: 'var(--amber)', fontSize: 20 }} />
              </div>
              <div className="settings-card-bd">
                <div className="info-grid">
                  <div className="info-tile"><div className="stat-lbl">User ID</div><div className="info-value">USR-0004</div></div>
                  <div className="info-tile"><div className="stat-lbl">Assigned role</div><div className="info-value">School Administrator</div><div className="info-sub">Read-only</div></div>
                  <div className="info-tile"><div className="stat-lbl">School association</div><div className="info-value">{schoolName}</div></div>
                  <div className="info-tile"><div className="stat-lbl">Account status</div><div className="info-value"><span className="status-pill active">Active</span></div><div className="info-sub">Managed by administration</div></div>
                  <div className="info-tile"><div className="stat-lbl">Account created</div><div className="info-value">15 Jan 2025</div></div>
                  <div className="info-tile"><div className="stat-lbl">Last login</div><div className="info-value">18 Nov 2026, 08:35</div></div>
                  <div className="info-tile"><div className="stat-lbl">Last profile update</div><div className="info-value">{formatDateTime(savedProfile.updatedAt || DEFAULT_PROFILE.updatedAt)}</div></div>
                </div>
              </div>
            </section>
          )}

          {showCard('Preferences Preferred language Date format Time format Email notifications SMS notifications In-app notifications') && (
            <section className="settings-card">
              <div className="settings-card-hd">
                <div>
                  <h2>Preferences</h2>
                  <p>Personal display and notification choices.</p>
                </div>
              </div>
              <form onSubmit={handleSavePreferences} noValidate>
                <div className="settings-card-bd">
                  <div className="form-grid">
                    <div className="field span-2">
                      <label htmlFor="prof-language">Preferred language</label>
                      <select id="prof-language" value={preferences.language} onChange={(e) => setPreferences((p) => ({ ...p, language: e.target.value }))}>
                        <option>English (South Africa)</option>
                        <option>isiZulu</option>
                        <option>Afrikaans</option>
                        <option>Sesotho</option>
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="prof-dateFormat">Date format</label>
                      <select id="prof-dateFormat" value={preferences.dateFormat} onChange={(e) => setPreferences((p) => ({ ...p, dateFormat: e.target.value }))}>
                        <option>DD MMM YYYY</option>
                        <option>YYYY-MM-DD</option>
                        <option>MM/DD/YYYY</option>
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="prof-timeFormat">Time format</label>
                      <select id="prof-timeFormat" value={preferences.timeFormat} onChange={(e) => setPreferences((p) => ({ ...p, timeFormat: e.target.value }))}>
                        <option>24-hour</option>
                        <option>12-hour</option>
                      </select>
                    </div>
                  </div>
                  <div className="check-list">
                    <label className="check-item">
                      <input type="checkbox" checked={preferences.emailNotifications} onChange={(e) => setPreferences((p) => ({ ...p, emailNotifications: e.target.checked }))} />
                      <span><strong>Email notifications</strong><span>Important account and school updates</span></span>
                    </label>
                    <label className="check-item">
                      <input type="checkbox" checked={preferences.smsNotifications} onChange={(e) => setPreferences((p) => ({ ...p, smsNotifications: e.target.checked }))} />
                      <span><strong>SMS notifications</strong><span>Short alerts where a number is available</span></span>
                    </label>
                    <label className="check-item">
                      <input type="checkbox" checked={preferences.inAppNotifications} onChange={(e) => setPreferences((p) => ({ ...p, inAppNotifications: e.target.checked }))} />
                      <span><strong>In-app notifications</strong><span>Alerts inside the Ubuntufy interface</span></span>
                    </label>
                  </div>
                </div>
                <div className="settings-card-ft">
                  <span className="ft-note">Display preferences apply to this browser session.</span>
                  <div className="ft-actions">
                    <button type="submit" className="btn-navy"><i className="ti ti-device-floppy" />Save Preferences</button>
                  </div>
                </div>
              </form>
            </section>
          )}

          {showCard(`Profile Activity ${activities.map((a) => `${a.title} ${a.description}`).join(' ')}`) && (
            <section className="settings-card">
              <div className="settings-card-hd">
                <div>
                  <h2>Profile Activity</h2>
                  <p>Demonstration records for this prototype.</p>
                </div>
                <span className="mini-badge">Recent</span>
              </div>
              <div className="settings-card-bd">
                <div className="activity-list">
                  {activities.slice(0, 4).map((item) => (
                    <div className="activity-item" key={item.id}>
                      <div className="activity-icon"><i className={`ti ${item.icon || 'ti-activity'}`} /></div>
                      <div>
                        <div className="activity-title">{item.title}</div>
                        <div className="activity-desc">{item.description}</div>
                        <div className="activity-time">{formatActivityTime(item.ts)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button type="button" className="btn-clear" onClick={handleResetDemo}>
          <i className="ti ti-refresh" />Reset demo data
        </button>
      </div>
    </div>
  )
}

export default function AdminProfile() {
  return (
    <AdminLayout
      topbarTitle="Account"
      topbarSub="Personal account settings"
      searchPlaceholder="Search profile settings..."
      searchShortcut="/"
    >
      <ProfileInner />
    </AdminLayout>
  )
}
