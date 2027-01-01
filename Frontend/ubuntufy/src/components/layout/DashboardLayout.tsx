import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { clsx } from 'clsx'
import { notificationApi } from '../../api/notificationApi'
import { useAuth } from '../../hooks/useAuth'
import type { Notification } from '../../types/api.types'
import { APP_VERSION, SCHOOL_CIRCUIT, SCHOOL_NAME } from '../../utils/constants'
import { initials } from '../../utils/formatDate'
import { toastMessages } from '../../utils/toastMessages'
import Button from '../common/Button'
import Modal from '../common/Modal'
import { DashboardSearchContext } from './DashboardSearchContext'
import Sidebar, { type NavItem } from './Sidebar'

interface DashboardLayoutProps {
  items: NavItem[]
  roleLabel: string
  children: ReactNode
}

export default function DashboardLayout({ items, roleLabel, children }: DashboardLayoutProps) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const searchRef = useRef<HTMLInputElement>(null)
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('ubuntufy_sidebar_collapsed') === '1')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [query, setQuery] = useState('')

  const role = user?.role ?? 'admin'
  const isAdmin = role === 'admin'
  const unread = notifications.filter((item) => !item.read).length
  const activeItem = items.find((item) => item.to === location.pathname)
    ?? items.find((item) => item.to !== `/${role}` && location.pathname.startsWith(item.to))
  const topbarTitle = activeItem?.label ?? 'Dashboard'
  const topbarSub = isAdmin ? 'Administrative Overview' : `${roleLabel} Overview`

  useEffect(() => {
    void notificationApi.listNotifications().then(setNotifications)
  }, [])

  useEffect(() => {
    localStorage.setItem('ubuntufy_sidebar_collapsed', collapsed ? '1' : '0')
  }, [collapsed])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const typing = target && /input|textarea|select/i.test(target.tagName)
      if ((event.key === '/' && !typing) || (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey))) {
        event.preventDefault()
        searchRef.current?.focus()
      }
      if (event.key === 'Escape') {
        setNotifOpen(false)
        setProfileOpen(false)
        setMobileOpen(false)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  async function confirmLogout() {
    setLoggingOut(true)
    await new Promise((resolve) => setTimeout(resolve, 350))
    logout()
    setLogoutOpen(false)
    setLoggingOut(false)
    navigate('/portal-selection', { replace: true })
  }

  async function toggleNotifications() {
    const next = !notifOpen
    setNotifOpen(next)
    setProfileOpen(false)
    if (next && unread > 0) {
      setNotifications(await notificationApi.markAllRead())
    }
  }

  return (
    <DashboardSearchContext.Provider value={{ query, setQuery }}>
      <div className="ub-dash min-h-screen">
        <Sidebar
          items={items}
          roleLabel={roleLabel}
          userName={user?.name ?? 'Ubuntufy User'}
          userTitle={user?.title ?? roleLabel}
          onLogout={() => setLogoutOpen(true)}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((value) => !value)}
        />

        <div
          className={clsx(
            'flex min-h-screen min-w-0 flex-col transition-[padding] duration-200 ease-out',
            collapsed ? 'lg:pl-[68px]' : 'lg:pl-[256px]',
          )}
        >
          <header className="ub-topbar sticky top-0 z-20 flex h-16 min-h-16 items-center gap-4 px-4 sm:px-7">
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Open navigation menu"
                onClick={() => setMobileOpen(true)}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#2d486d] bg-[#1e3a5f] text-[#f1f0f4] lg:hidden"
              >
                <span className="material-symbols-outlined text-[19px]">menu</span>
              </button>
              <div className="min-w-0">
                <p className="truncate text-[16px] font-bold leading-tight tracking-[-0.01em] text-[#f1f0f4]">{topbarTitle}</p>
                <p className="truncate text-[11px] text-[#8aa4cf]">{topbarSub}</p>
              </div>
            </div>

            <label className="relative ml-2 hidden max-w-[420px] flex-1 items-center sm:block">
              <span className="material-symbols-outlined pointer-events-none absolute left-3.5 text-[16px] text-[#8aa4cf]">search</span>
              <input
                ref={searchRef}
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search registrations, classes or activity..."
                aria-label="Search dashboard"
                className="w-full rounded-full border border-[#2d486d] bg-[#022448] py-2 pl-10 pr-9 text-[13px] text-[#f1f0f4] outline-none transition-colors placeholder:text-[#8aa4cf] focus:border-[#adc8f5] focus:bg-[#00152d]"
              />
              <span className="pointer-events-none absolute right-3 rounded border border-[#2d486d] bg-[#1e3a5f] px-1.5 py-0.5 text-[10px] font-bold text-[#8aa4cf]">⌘ K</span>
            </label>

            <div className="ml-auto flex items-center gap-2.5 sm:gap-3">
              <span className="hidden items-center gap-1.5 rounded-full border border-[#2d486d] bg-[#022448] px-3 py-1.5 text-[12px] font-medium text-[#c4c6cf] md:inline-flex">
                <span className="material-symbols-outlined text-[15px] text-[#fea619]">calendar_month</span>
                Term 4 · Week 6
              </span>

              <div className="relative">
                <button
                  type="button"
                  aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
                  onClick={toggleNotifications}
                  className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#2d486d] bg-[#1e3a5f] text-[#f1f0f4] transition-colors hover:border-[#adc8f5] hover:text-[#adc8f5]"
                >
                  <span className="material-symbols-outlined text-[18px]">notifications</span>
                  {unread > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#fea619] px-1 text-[9.5px] font-bold text-[#2a1700]">
                      {unread}
                    </span>
                  )}
                </button>
                {notifOpen && (
                  <div className="absolute right-0 z-40 mt-3 w-[340px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-[#2d486d] bg-[#022448] shadow-[0_16px_36px_rgba(0,0,0,0.45)]">
                    <div className="flex items-center justify-between border-b border-[#2d486d] bg-[#00152d] px-4 py-3">
                      <p className="text-[12.5px] font-bold text-[#f1f0f4]">Notifications ({unread} unread)</p>
                      <button type="button" onClick={() => void notificationApi.markAllRead().then(setNotifications)} className="text-[11.5px] font-bold text-[#ffb95f] hover:underline">
                        Mark all read
                      </button>
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {notifications.slice(0, 6).map((item) => (
                        <div key={item.id} className="flex gap-2.5 border-b border-[#2d486d] px-4 py-3 last:border-b-0">
                          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#fea619]/16 text-[#ffb95f]">
                            <span className="material-symbols-outlined text-[16px]">notifications</span>
                          </span>
                          <div className="min-w-0">
                            <p className="text-[12.5px] font-semibold leading-snug text-[#f1f0f4]">{item.title}</p>
                            <p className="mt-0.5 text-[11px] text-[#8aa4cf]">{item.date}</p>
                          </div>
                        </div>
                      ))}
                      {notifications.length === 0 && (
                        <p className="px-4 py-6 text-center text-xs text-[#8aa4cf]">You&apos;re all caught up.</p>
                      )}
                    </div>
                    <Link
                      to={`/${role}/notifications`}
                      onClick={() => setNotifOpen(false)}
                      className="block border-t border-[#2d486d] bg-[#00152d] py-2.5 text-center text-[12px] font-bold text-[#adc8f5] hover:text-[#d5e3ff]"
                    >
                      View all notifications
                    </Link>
                  </div>
                )}
              </div>

              <Link
                to={`/${role}/settings`}
                aria-label="School Settings"
                className="hidden h-9 w-9 items-center justify-center rounded-full border border-[#2d486d] bg-[#1e3a5f] text-[#f1f0f4] transition-colors hover:border-[#adc8f5] hover:text-[#adc8f5] sm:flex"
              >
                <span className="material-symbols-outlined text-[18px]">settings</span>
              </Link>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => { setProfileOpen((open) => !open); setNotifOpen(false) }}
                  className="flex items-center gap-2.5 border-l border-[#2d486d] pl-3 text-left"
                >
                  <div className="hidden text-right md:block">
                    <p className="text-[12.5px] font-bold text-[#f1f0f4]">{user?.name ?? 'Ubuntufy User'}</p>
                    <p className="text-[10.5px] text-[#8aa4cf]">{user?.title ?? roleLabel}</p>
                  </div>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#ffb95f] bg-[#fea619] text-[12px] font-bold text-[#2a1700]">
                    {initials(user?.name ?? 'Ubuntufy User')}
                  </span>
                  <span className="material-symbols-outlined hidden text-[16px] text-[#8aa4cf] md:block">expand_more</span>
                </button>

                {profileOpen && (
                  <div className="absolute right-0 z-40 mt-3 w-72 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-[#2d486d] bg-[#022448] shadow-[0_16px_36px_rgba(0,0,0,0.45)]">
                    <div className="border-b border-[#2d486d] bg-[#00152d] p-4">
                      <p className="text-[13.5px] font-bold text-[#f1f0f4]">{user?.name ?? 'Ubuntufy User'}</p>
                      <p className="mt-0.5 text-[11.5px] text-[#8aa4cf]">{user?.email ?? 'Administrator'}</p>
                      <p className="mt-2 flex items-center gap-1.5 text-[11.5px] text-[#c4c6cf]">
                        <span className="material-symbols-outlined text-[14px] text-[#adc8f5]">business</span>
                        {SCHOOL_NAME} · {user?.title ?? roleLabel}
                      </p>
                    </div>
                    <div className="p-1.5">
                      <Link to={`/${role}/profile`} onClick={() => setProfileOpen(false)} className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[12.5px] text-[#c4c6cf] hover:bg-[#1e3a5f] hover:text-[#f1f0f4]">
                        <span className="material-symbols-outlined text-[16px]">person</span> My Profile
                      </Link>
                      <Link to={`/${role}/settings`} onClick={() => setProfileOpen(false)} className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[12.5px] text-[#c4c6cf] hover:bg-[#1e3a5f] hover:text-[#f1f0f4]">
                        <span className="material-symbols-outlined text-[16px]">settings</span> School Settings
                      </Link>
                      {isAdmin && (
                        <Link to="/admin/audit" onClick={() => setProfileOpen(false)} className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[12.5px] text-[#c4c6cf] hover:bg-[#1e3a5f] hover:text-[#f1f0f4]">
                          <span className="material-symbols-outlined text-[16px]">verified_user</span> System Audit Log
                        </Link>
                      )}
                      <div className="my-1 h-px bg-[#2d486d]" />
                      <Link to="/portal-selection" onClick={() => setProfileOpen(false)} className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[12.5px] text-[#c4c6cf] hover:bg-[#1e3a5f] hover:text-[#f1f0f4]">
                        <span className="material-symbols-outlined text-[16px]">swap_horiz</span> Switch Portal
                      </Link>
                      <button type="button" onClick={() => { setProfileOpen(false); setLogoutOpen(true) }} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[12.5px] text-[var(--ub-red)] hover:bg-[var(--ub-red-bg)]">
                        <span className="material-symbols-outlined text-[16px]">logout</span> Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </header>

          <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 sm:px-7 sm:py-7">{children}</main>

          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#2d486d] bg-[#00152d] px-7 py-3.5 text-[11.5px] text-[#8aa4cf]">
            <div className="flex flex-wrap items-center gap-4">
              <span className="flex items-center gap-1.5"><span className="h-[7px] w-[7px] rounded-full bg-[#7ffc97]" /> System Status: Online</span>
              <span className="flex items-center gap-1.5"><span className="material-symbols-outlined text-[13px]">sync</span> SA-SAMS: Synced (08:30 AM)</span>
              <span className="hidden sm:flex sm:items-center sm:gap-1.5"><span className="material-symbols-outlined text-[13px]">business</span> {SCHOOL_NAME} · {SCHOOL_CIRCUIT}</span>
            </div>
            <span>© 2026 Ubuntufy School Management Platform · {APP_VERSION} {roleLabel} Suite</span>
          </footer>
        </div>

        <Modal
          open={logoutOpen}
          onClose={() => !loggingOut && setLogoutOpen(false)}
          title="Sign out of Admin Portal?"
          size="sm"
          footer={
            <>
              <Button variant="outline" size="sm" disabled={loggingOut} onClick={() => setLogoutOpen(false)}>Cancel</Button>
              <Button size="sm" icon="logout" loading={loggingOut} onClick={confirmLogout}>Sign Out</Button>
            </>
          }
        >
          <p className="text-sm leading-relaxed text-[#c4c6cf]">
            Your active administrator session on this device will end. You can sign back in anytime via the Portal Selection screen.
          </p>
          <p className="mt-3 text-xs text-[#8aa4cf]">{toastMessages.logoutSuccess} School data and preferences stay saved on this device.</p>
        </Modal>
      </div>
    </DashboardSearchContext.Provider>
  )
}
