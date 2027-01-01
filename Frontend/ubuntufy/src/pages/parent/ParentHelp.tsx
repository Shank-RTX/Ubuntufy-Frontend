import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ParentLayout from '../../layouts/ParentLayout'
import { HELP_FAQS, HELP_GUIDES, type ParentHelpGuide } from './parentPortalData'
import { useParentPortal } from './parentPortalContext'

export default function ParentHelp() {
  const navigate = useNavigate()
  const { openMessageModal, showToast, globalQuery } = useParentPortal()
  const guidesRef = useRef<HTMLDivElement>(null)
  const faqRef = useRef<HTMLDivElement>(null)
  const statusRef = useRef<HTMLDivElement>(null)

  const [search, setSearch] = useState('')
  const [openFaq, setOpenFaq] = useState<string | null>(null)
  const [activeGuide, setActiveGuide] = useState<ParentHelpGuide | null>(null)
  const [supportOpen, setSupportOpen] = useState(false)
  const [srSubject, setSrSubject] = useState('')
  const [srCategory, setSrCategory] = useState('Account & Login')
  const [srMessage, setSrMessage] = useState('')

  useEffect(() => {
    setSearch(globalQuery)
  }, [globalQuery])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveGuide(null)
        setSupportOpen(false)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  const term = search.toLowerCase().trim()
  const guides = HELP_GUIDES.filter((g) => !term || `${g.title} ${g.summary}`.toLowerCase().includes(term))
  const faqs = HELP_FAQS.filter((f) => !term || `${f.q} ${f.a}`.toLowerCase().includes(term))

  function handleSupportSubmit(e: FormEvent) {
    e.preventDefault()
    const sub = srSubject.trim()
    setSupportOpen(false)
    setSrSubject('')
    setSrMessage('')
    showToast(`Support request noted: ${srCategory} · ${sub}`, 'var(--green-bg)')
  }

  return (
    <ParentLayout>
      <div className="page-header">
        <div>
          <div className="breadcrumb">
            <Link to="/parent">Dashboard</Link>
            <i className="ti ti-chevron-right" />
            <span>Help &amp; Support</span>
          </div>
          <div className="page-title">Help &amp; Support</div>
          <div className="page-subtitle">Find answers, follow short guides and request help from the school.</div>
        </div>
        <div className="header-actions">
          <div className="search-bar" style={{ maxWidth: 260, marginLeft: 0 }}>
            <i className="ti ti-search" />
            <input type="text" placeholder="Search help articles..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <button type="button" className="btn-navy" onClick={() => setSupportOpen(true)}>
            <i className="ti ti-plus" /> Support Request
          </button>
        </div>
      </div>

      <div className="help-grid">
        <button type="button" className="help-card" onClick={() => guidesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
          <i className="ti ti-book" />
          <strong>User Guides</strong>
          <span>Step-by-step help for the parent portal.</span>
          <em>Browse guides →</em>
        </button>
        <button type="button" className="help-card" onClick={() => faqRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
          <i className="ti ti-question-circle" />
          <strong>Frequently Asked Questions</strong>
          <span>Quick answers to the most common questions.</span>
          <em>View FAQs →</em>
        </button>
        <button type="button" className="help-card" onClick={() => openMessageModal()}>
          <i className="ti ti-headset" />
          <strong>Contact the School</strong>
          <span>Send a message to a teacher or the office.</span>
          <em>Contact school →</em>
        </button>
        <button type="button" className="help-card" onClick={() => statusRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
          <i className="ti ti-activity" />
          <strong>System Status</strong>
          <span>Simulated availability for this prototype.</span>
          <em>View status →</em>
        </button>
      </div>

      <div className="overview-card" ref={guidesRef}>
        <div className="card-head">
          <span className="card-head-title"><i className="ti ti-file-text" /> Parent Guides</span>
          <span className="card-badge">{guides.length} {guides.length === 1 ? 'guide' : 'guides'}</span>
        </div>
        <div className="guide-list">
          {guides.length === 0 ? (
            <div className="overview-card" style={{ textAlign: 'center', padding: 28, color: 'var(--faint)' }}>
              No guides match your search.
            </div>
          ) : (
            guides.map((g) => (
              <div key={g.id} className="guide-item" onClick={() => setActiveGuide(g)}>
                <i className="ti ti-file-text" />
                <div><strong>{g.title}</strong><span>{g.summary}</span></div>
                <i className="ti ti-chevron-right" />
              </div>
            ))
          )}
        </div>
        <div className="readonly-note" style={{ marginTop: 14 }}>
          <i className="ti ti-info-circle" /> Guide content is demonstration data for the Parent Portal.
        </div>
      </div>

      <div className="overview-card" ref={faqRef}>
        <div className="card-head">
          <span className="card-head-title"><i className="ti ti-help-circle" /> Frequently Asked Questions</span>
          <span className="card-badge">{faqs.length} {faqs.length === 1 ? 'question' : 'questions'}</span>
        </div>
        <div className="faq-list">
          {faqs.length === 0 ? (
            <div className="overview-card" style={{ textAlign: 'center', padding: 28, color: 'var(--faint)' }}>
              No questions match your search.
            </div>
          ) : (
            faqs.map((f) => {
              const isOpen = openFaq === f.q
              return (
                <div key={f.q} className={`faq-item${isOpen ? ' open' : ''}`}>
                  <button type="button" className="faq-q" onClick={() => setOpenFaq(isOpen ? null : f.q)}>
                    <span>{f.q}</span>
                    <i className="ti ti-chevron-right" />
                  </button>
                  <div className="faq-a">{f.a}</div>
                </div>
              )
            })
          )}
        </div>
      </div>

      <div className="overview-card" ref={statusRef}>
        <div className="card-head">
          <span className="card-head-title"><i className="ti ti-activity" /> System Status</span>
          <span className="card-badge">Operational</span>
        </div>
        <div className="support-status">
          <i className="ti ti-circle-check" /> Core parent portal services are operational.
        </div>
        <div className="info-grid-2" style={{ marginTop: 14 }}>
          <div className="info-block"><span className="info-label">Portal</span><span className="info-val">Operational</span></div>
          <div className="info-block"><span className="info-label">Results &amp; Attendance</span><span className="info-val">Operational</span></div>
          <div className="info-block"><span className="info-label">Messages</span><span className="info-val">Operational</span></div>
          <div className="info-block"><span className="info-label">Notifications</span><span className="info-val">Operational</span></div>
        </div>
      </div>

      <div className="overview-card">
        <div className="card-head">
          <span className="card-head-title"><i className="ti ti-life-buoy" /> Still Need Help?</span>
        </div>
        <p style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.6 }}>
          Submit a support request below or use Contact School to message a teacher directly.
        </p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
          <button type="button" className="btn-navy" onClick={() => setSupportOpen(true)}>
            <i className="ti ti-send" /> Submit Support Request
          </button>
          <button type="button" className="btn-outline" onClick={() => navigate('/parent/messages')}>
            <i className="ti ti-message" /> Go to Messages
          </button>
        </div>
      </div>

      {/* Help Article Modal */}
      <div className={`overlay${activeGuide ? ' open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setActiveGuide(null) }}>
        {activeGuide && (
          <div className="sheet wide">
            <div className="sheet-hd">
              <span className="sheet-title">{activeGuide.title}</span>
              <button type="button" className="sheet-close" onClick={() => setActiveGuide(null)}><i className="ti ti-x" /></button>
            </div>
            <div style={{ fontSize: 13.5, color: 'var(--muted)', lineHeight: 1.7 }}>
              <p style={{ marginBottom: 14 }}>{activeGuide.summary}</p>
              <div className="drawer-section-title">Step by step</div>
              <ol style={{ margin: '10px 0 0 20px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                {activeGuide.steps.map((s) => <li key={s}>{s}</li>)}
              </ol>
              <div className="readonly-note" style={{ marginTop: 18 }}>
                <i className="ti ti-info-circle" /> Prototype guidance for the Parent Portal.
              </div>
            </div>
            <div className="sheet-actions">
              <button type="button" className="btn-navy" style={{ flex: 1 }} onClick={() => setActiveGuide(null)}>
                <i className="ti ti-check" /> Got It
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Support Request Modal */}
      <div className={`overlay${supportOpen ? ' open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setSupportOpen(false) }}>
        <div className="sheet">
          <div className="sheet-hd">
            <span className="sheet-title">Submit a Support Request</span>
            <button type="button" className="sheet-close" onClick={() => setSupportOpen(false)}><i className="ti ti-x" /></button>
          </div>
          <form onSubmit={handleSupportSubmit}>
            <div className="readonly-note" style={{ marginBottom: 16 }}>
              <i className="ti ti-info-circle" /> Simulated prototype form. Nothing is sent to a real support team.
            </div>
            <div className="field">
              <label>Subject</label>
              <input type="text" required placeholder="Briefly describe your request" value={srSubject} onChange={(e) => setSrSubject(e.target.value)} />
            </div>
            <div className="field">
              <label>Category</label>
              <select value={srCategory} onChange={(e) => setSrCategory(e.target.value)}>
                {['Account & Login', 'Marks & Results', 'Attendance', 'Messages', 'Announcements', 'Technical Issue', 'Other'].map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Details</label>
              <textarea rows={4} required placeholder="Describe what you need help with..." value={srMessage} onChange={(e) => setSrMessage(e.target.value)} />
            </div>
            <div className="sheet-actions">
              <button type="button" className="btn-outline" style={{ flex: 1 }} onClick={() => setSupportOpen(false)}>Cancel</button>
              <button type="submit" className="btn-navy" style={{ flex: 2 }}><i className="ti ti-send" /> Submit Request</button>
            </div>
          </form>
        </div>
      </div>
    </ParentLayout>
  )
}
