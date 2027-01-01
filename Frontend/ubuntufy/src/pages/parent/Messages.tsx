import { Link } from 'react-router-dom'
import ParentLayout from '../../layouts/ParentLayout'
import { senderInitials } from './parentPortalData'
import { useParentPortal } from './parentPortalContext'

export default function Messages() {
  const { messages, openMessageModal, globalQuery } = useParentPortal()
  const q = globalQuery.toLowerCase().trim()
  const list = messages.filter((m) => !q || `${m.teacher} ${m.subject} ${m.body}`.toLowerCase().includes(q))

  return (
    <ParentLayout>
      <div className="page-header">
        <div>
          <div className="breadcrumb">
            <Link to="/parent">Dashboard</Link>
            <i className="ti ti-chevron-right" />
            <span>Messages</span>
          </div>
          <div className="page-title">Messages</div>
          <div className="page-subtitle">Conversations with your children&apos;s class teachers.</div>
        </div>
        <button type="button" className="btn-navy" onClick={() => openMessageModal()}>
          <i className="ti ti-plus" /> New Message
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {list.length === 0 ? (
          <div className="overview-card" style={{ textAlign: 'center', padding: 40, color: 'var(--faint)' }}>
            No messages match your search.
          </div>
        ) : (
          list.map((m, idx) => (
            <div key={`${m.teacher}-${m.subject}-${idx}`} className={`message-item${m.unread ? ' unread' : ''}`}>
              <div className="msg-person">
                <div className={`msg-avatar${m.teacher === 'School Office' ? ' office' : ''}`}>
                  {senderInitials(m.teacher)}
                </div>
                <div className="msg-who">
                  <strong>{m.teacher}</strong>
                  <span>{m.date}</span>
                </div>
              </div>
              <div className="msg-preview">
                <strong>{m.subject}</strong>
                <p>{m.body}</p>
              </div>
              <div className="msg-side">
                {m.unread && <span className="notice-badge">NEW</span>}
                <button type="button" className="tpl-btn" onClick={() => openMessageModal(m.teacher)}>
                  <i className="ti ti-reply" /> Reply
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </ParentLayout>
  )
}
