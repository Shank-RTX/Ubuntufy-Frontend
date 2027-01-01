import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import ParentLayout from '../../layouts/ParentLayout'
import { CHILDREN, parentInitials, type ParentPreferences } from './parentPortalData'
import { useParentPortal } from './parentPortalContext'

export default function ParentProfile() {
  const {
    parent,
    updateParent,
    prefs,
    togglePref,
    openMessageModal,
    openChildDrawer,
    openLogoutModal,
    showToast,
  } = useParentPortal()

  const [editOpen, setEditOpen] = useState(false)
  const [title, setTitle] = useState(parent.title)
  const [fullName, setFullName] = useState(parent.fullName)
  const [email, setEmail] = useState(parent.email)
  const [phone, setPhone] = useState(parent.phone)
  const [relationship, setRelationship] = useState(parent.relationship)
  const [address, setAddress] = useState(parent.address)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEditOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  function openEditModal() {
    setTitle(parent.title)
    setFullName(parent.fullName)
    setEmail(parent.email)
    setPhone(parent.phone)
    setRelationship(parent.relationship)
    setAddress(parent.address)
    setEditOpen(true)
  }

  function handleSave(e: FormEvent) {
    e.preventDefault()
    updateParent({
      title,
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      relationship,
      address: address.trim(),
    })
    setEditOpen(false)
    showToast('Profile details updated for this session.', 'var(--green-bg)')
  }

  const av = parentInitials(parent.fullName)
  const displayName = `${parent.title} ${parent.fullName}`
  const prefRows: Array<{ key: keyof ParentPreferences; label: string; desc: string }> = [
    { key: 'announcements', label: 'Announcements', desc: 'New school notices and circulars' },
    { key: 'results', label: 'Results', desc: 'New marks and assessment results' },
    { key: 'attendance', label: 'Attendance alerts', desc: 'Late arrivals and absences' },
    { key: 'messages', label: 'Message replies', desc: 'Replies from teachers and the office' },
  ]

  return (
    <ParentLayout>
      <div className="page-header">
        <div>
          <div className="breadcrumb">
            <Link to="/parent">Dashboard</Link>
            <i className="ti ti-chevron-right" />
            <span>My Profile</span>
          </div>
          <div className="page-title">My Parent Profile</div>
          <div className="page-subtitle">Your account details, notification preferences and linked learners.</div>
        </div>
        <div className="header-actions">
          <button type="button" className="btn-outline" onClick={openEditModal}>
            <i className="ti ti-pencil" /> Edit Profile
          </button>
          <button type="button" className="btn-navy" onClick={() => openMessageModal()}>
            <i className="ti ti-message" /> Contact School
          </button>
        </div>
      </div>

      <div className="profile-grid">
        <div className="profile-side">
          <div className="profile-hero">
            <div className="profile-avatar">{av}</div>
            <div style={{ flex: 1, minWidth: 160 }}>
              <div className="profile-hero-name">{displayName}</div>
              <div className="profile-hero-meta">
                <span>Parent / Guardian</span><span>·</span><span>Westridge High School</span>
              </div>
              <div className="profile-hero-meta">
                <span className="profile-chip">EMIS 700231904</span>
                <span className="profile-chip">Term 4</span>
              </div>
            </div>
          </div>

          <div className="overview-card">
            <div className="card-head">
              <span className="card-head-title"><i className="ti ti-user-circle" /> Account Information</span>
              <span className="card-badge">Verified</span>
            </div>
            <div className="info-grid-2">
              <div className="info-block"><span className="info-label">Full Name</span><span className="info-val">{parent.fullName}</span></div>
              <div className="info-block"><span className="info-label">Preferred Title</span><span className="info-val">{parent.title}</span></div>
              <div className="info-block"><span className="info-label">Email Address</span><span className="info-val">{parent.email}</span></div>
              <div className="info-block"><span className="info-label">Mobile Number</span><span className="info-val">{parent.phone}</span></div>
              <div className="info-block"><span className="info-label">Relationship</span><span className="info-val">{parent.relationship}</span></div>
              <div className="info-block"><span className="info-label">Language</span><span className="info-val">{parent.language}</span></div>
              <div className="info-block info-block-full"><span className="info-label">Home Address</span><span className="info-val">{parent.address}</span></div>
            </div>
          </div>

          <div className="overview-card">
            <div className="card-head">
              <span className="card-head-title"><i className="ti ti-users" /> Linked Children</span>
              <span className="card-badge">{CHILDREN.length} learners</span>
            </div>
            <div>
              {CHILDREN.map((c) => (
                <div key={c.id} className="profile-child-row">
                  <div className="stu-avatar">{parentInitials(c.name)}</div>
                  <div className="profile-child-copy">
                    <strong>{c.name}</strong>
                    <span>Grade {c.stream} · {c.attendance}% attendance · {c.average}% average</span>
                  </div>
                  <button type="button" className="tpl-btn" onClick={() => openChildDrawer(c.id)}>
                    <i className="ti ti-eye" /> View
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="profile-side">
          <div className="overview-card">
            <div className="card-head">
              <span className="card-head-title"><i className="ti ti-bell" /> Notification Preferences</span>
              <span className="card-badge">This browser</span>
            </div>
            {prefRows.map((row) => (
              <div key={row.key} className="pref-row">
                <div className="pref-copy">
                  <strong>{row.label}</strong>
                  <span>{row.desc}</span>
                </div>
                <button
                  type="button"
                  className={`pref-toggle${prefs[row.key] ? ' on' : ''}`}
                  onClick={() => togglePref(row.key)}
                >
                  {prefs[row.key] ? 'On' : 'Off'}
                </button>
              </div>
            ))}
          </div>

          <div className="overview-card">
            <div className="card-head">
              <span className="card-head-title"><i className="ti ti-shield-lock" /> Account &amp; Security</span>
            </div>
            <div className="readonly-note" style={{ marginBottom: 12 }}>
              <i className="ti ti-info-circle" /> This prototype stores profile changes in this browser only.
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button
                type="button"
                className="btn-outline"
                style={{ justifyContent: 'flex-start', borderRadius: 'var(--r-md)' }}
                onClick={() => showToast('Password change is handled by the login portal.', 'var(--surface-mid)')}
              >
                <i className="ti ti-key" style={{ color: 'var(--primary)' }} /> Change Password
              </button>
              <Link
                className="btn-outline"
                style={{ justifyContent: 'flex-start', textDecoration: 'none', borderRadius: 'var(--r-md)' }}
                to="/portal-selection"
              >
                <i className="ti ti-switch-horizontal" style={{ color: 'var(--primary)' }} /> Switch Portal
              </Link>
              <button
                type="button"
                className="btn-outline"
                style={{ justifyContent: 'flex-start', color: 'var(--red)', borderRadius: 'var(--r-md)' }}
                onClick={openLogoutModal}
              >
                <i className="ti ti-logout" style={{ color: 'var(--red)' }} /> Logout
              </button>
            </div>
          </div>

          <div className="overview-card">
            <div className="card-head">
              <span className="card-head-title"><i className="ti ti-clock" /> Account Activity</span>
            </div>
            <div className="info-grid-2">
              <div className="info-block"><span className="info-label">Last Login</span><span className="info-val">{parent.lastLogin}</span></div>
              <div className="info-block"><span className="info-label">Account Status</span><span className="info-val" style={{ color: 'var(--green)' }}>Active</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      <div className={`overlay${editOpen ? ' open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setEditOpen(false) }}>
        <div className="sheet">
          <div className="sheet-hd">
            <span className="sheet-title">Edit Parent Profile</span>
            <button type="button" className="sheet-close" onClick={() => setEditOpen(false)}><i className="ti ti-x" /></button>
          </div>
          <form onSubmit={handleSave}>
            <div className="field">
              <label>Preferred Title</label>
              <select value={title} onChange={(e) => setTitle(e.target.value)}>
                <option>Mr.</option><option>Ms.</option><option>Mrs.</option><option>Dr.</option>
              </select>
            </div>
            <div className="field">
              <label>Full Name</label>
              <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} />
            </div>
            <div className="field">
              <label>Email Address</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="field">
              <label>Mobile Number</label>
              <input type="text" required value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div className="field">
              <label>Relationship to Learner</label>
              <select value={relationship} onChange={(e) => setRelationship(e.target.value)}>
                <option>Father</option><option>Mother</option><option>Guardian</option><option>Grandparent</option>
              </select>
            </div>
            <div className="field">
              <label>Home Address</label>
              <input type="text" required value={address} onChange={(e) => setAddress(e.target.value)} />
            </div>
            <div className="sheet-actions">
              <button type="button" className="btn-outline" style={{ flex: 1 }} onClick={() => setEditOpen(false)}>Cancel</button>
              <button type="submit" className="btn-navy" style={{ flex: 2 }}><i className="ti ti-check" /> Save Changes</button>
            </div>
          </form>
        </div>
      </div>
    </ParentLayout>
  )
}
