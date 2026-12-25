import { useEffect, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { notificationApi } from '../../api/notificationApi'
import { useAuth } from '../../hooks/useAuth'
import type { Notification } from '../../types/api.types'
import { APP_VERSION, SCHOOL_CIRCUIT, SCHOOL_NAME } from '../../utils/constants'
import { toastMessages } from '../../utils/toastMessages'
import Button from '../common/Button'
import Modal from '../common/Modal'
import Sidebar, { type NavItem } from './Sidebar'

interface DashboardLayoutProps {
  items: NavItem[]
  roleLabel: string
  children: ReactNode
}

export default function DashboardLayout({ items, roleLabel, children }: DashboardLayoutProps) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([])

  useEffect(() => {
    void notificationApi.listNotifications().then(setNotifications)
  }, [])

  const unread = notifications.filter((item) => !item.read).length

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
    if (next && unread > 0) {
      setNotifications(await notificationApi.markAllRead())
    }
  }

  return (
    <div className="min-h-screen">
      <Sidebar
        items={items}
        roleLabel={roleLabel}
        userName={user?.name ?? 'Ubuntufy User'}
        userTitle={user?.title ?? roleLabel}
        onLogout={() => setLogoutOpen(true)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-h-screen flex-col lg:pl-[248px]">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-outline-variant bg-surface-dim/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-outline-variant text-primary lg:hidden"
            >
              <span className="material-symbols-outlined text-[22px]">menu</span>
            </button>
            <label className="hidden items-center gap-2 rounded-full border border-outline-variant bg-surface-lowest px-4 py-2 sm:flex">
              <span className="material-symbols-outlined text-[18px] text-outline">search</span>
              <input
                type="search"
                placeholder="Search Ubuntufy…"
                aria-label="Search"
                className="w-44 bg-transparent text-sm text-on-surface placeholder:text-outline outline-none md:w-64"
              />
            </label>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden items-center gap-1.5 rounded-full bg-surface-container px-3 py-1.5 text-xs font-bold text-primary md:inline-flex">
              <span className="material-symbols-outlined text-[16px]">calendar_month</span>
              Term 4 · 2026
            </span>

            <div className="relative">
              <button
                type="button"
                aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
                onClick={toggleNotifications}
                className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-outline-variant bg-surface-lowest text-primary hover:bg-surface-container"
              >
                <span className="material-symbols-outlined text-[20px]">notifications</span>
                {unread > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-secondary-container px-1 text-[10px] font-bold text-on-secondary">
                    {unread}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 z-40 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-outline-variant bg-surface-dim p-3 shadow-2xl">
                  <div className="flex items-center justify-between px-2 pb-2">
                    <p className="font-bold text-on-surface">Notifications</p>
                    <Link to={`/${user?.role ?? ''}/notifications`} onClick={() => setNotifOpen(false)} className="text-xs font-bold text-primary hover:underline">View all</Link>
                  </div>
                  <div className="flex max-h-80 flex-col gap-1 overflow-y-auto">
                    {notifications.slice(0, 6).map((item) => (
                      <div key={item.id} className="rounded-xl p-2.5 hover:bg-surface-container">
                        <p className="text-sm font-bold text-on-surface">{item.title}</p>
                        <p className="text-xs text-on-surface-variant">{item.body}</p>
                        <p className="mt-1 text-[11px] text-outline">{item.date}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              to="/portal-selection"
              className="hidden items-center gap-1.5 rounded-full border border-outline-variant px-3 py-2 text-xs font-bold text-primary hover:bg-surface-container sm:inline-flex"
            >
              <span className="material-symbols-outlined text-[16px]">swap_horiz</span>
              Switch Portal
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 sm:py-8">{children}</main>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-outline-variant bg-surface-lowest px-6 py-3 text-xs text-outline">
          <span className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-tertiary-fixed" />
            System Status: Online · {SCHOOL_NAME} · {SCHOOL_CIRCUIT}
          </span>
          <span>© 2026 Ubuntufy School Management Platform · {APP_VERSION} {roleLabel}</span>
        </footer>
      </div>

      <Modal
        open={logoutOpen}
        onClose={() => !loggingOut && setLogoutOpen(false)}
        title="Log out?"
        size="sm"
        footer={
          <>
            <Button variant="outline" size="sm" disabled={loggingOut} onClick={() => setLogoutOpen(false)}>Cancel</Button>
            <Button size="sm" icon="logout" loading={loggingOut} onClick={confirmLogout}>Confirm Logout</Button>
          </>
        }
      >
        <p className="text-sm text-on-surface-variant">
          Are you sure you want to log out of your Ubuntufy account?
        </p>
        <p className="mt-3 text-xs text-outline">{toastMessages.logoutSuccess} School data and preferences stay saved on this device.</p>
      </Modal>
    </div>
  )
}
