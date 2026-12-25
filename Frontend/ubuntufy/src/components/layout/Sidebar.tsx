import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { clsx } from 'clsx'
import { SCHOOL_CIRCUIT, SCHOOL_NAME } from '../../utils/constants'
import { initials } from '../../utils/formatDate'

export interface NavItem {
  label: string
  to: string
  icon: string
  badge?: string
  section?: string
}

interface SidebarProps {
  items: NavItem[]
  roleLabel: string
  userName: string
  userTitle?: string
  onLogout: () => void
  mobileOpen: boolean
  onCloseMobile: () => void
}

export default function Sidebar({ items, roleLabel, userName, userTitle, onLogout, mobileOpen, onCloseMobile }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false)
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#00152d]/70 lg:hidden"
          onClick={onCloseMobile}
          role="presentation"
        />
      )}
      <aside
        className={clsx(
          'fixed inset-y-0 left-0 z-50 flex flex-col border-r border-outline-variant bg-surface-lowest transition-all duration-200',
          collapsed ? 'w-[72px]' : 'w-[248px]',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        )}
      >
        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-outline-variant px-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary-container text-on-secondary">
            <span className="material-symbols-outlined text-[22px]">diversity_3</span>
          </span>
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-lg font-bold leading-tight tracking-tight text-on-surface">ubuntufy</p>
              <p className="ub-label-caps truncate text-[10px] text-primary">{roleLabel}</p>
            </div>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Portal navigation">
          {items.map((item, index) => {
            const previousSection = index > 0 ? items[index - 1].section : undefined
            const showSection = Boolean(item.section) && item.section !== previousSection
            return (
              <div key={item.to}>
                {showSection && !collapsed && (
                  <p className="ub-label-caps px-3 pb-1.5 pt-4 text-[10px] text-outline">{item.section}</p>
                )}
                <NavLink
                  to={item.to}
                  end={item.to.endsWith('dashboard') || item.to === '/admin' || item.to === '/parent'}
                  onClick={onCloseMobile}
                  title={collapsed ? item.label : undefined}
                  className={({ isActive }) => clsx(
                    'mb-1 flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors',
                    isActive
                      ? 'bg-secondary-container text-on-secondary font-bold'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-primary',
                  )}
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">{item.icon}</span>
                  {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
                  {!collapsed && item.badge && (
                    <span className="rounded-full bg-surface-container px-2 py-0.5 text-[11px] font-bold text-secondary">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              </div>
            )
          })}
        </nav>

        <div className="shrink-0 border-t border-outline-variant p-3">
          {!collapsed && (
            <div className="mb-3 rounded-xl border border-outline-variant bg-surface-container p-3">
              <p className="text-xs font-bold text-on-surface">{SCHOOL_NAME}</p>
              <p className="text-[11px] text-on-surface-variant">{SCHOOL_CIRCUIT} · Term 4</p>
            </div>
          )}
          <div className="flex items-center gap-3 rounded-xl px-2 py-2">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-on-primary">
              {initials(userName)}
            </span>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-on-surface">{userName}</p>
                <p className="truncate text-[11px] text-on-surface-variant">{userTitle ?? roleLabel}</p>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={onLogout}
            title="Logout"
            className="mt-1 flex min-h-[42px] w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-on-surface-variant hover:bg-surface-container hover:text-error"
          >
            <span className="material-symbols-outlined text-[20px]">logout</span>
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      <button
        type="button"
        onClick={() => setCollapsed((value) => !value)}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        className="fixed left-[234px] top-[18px] z-40 hidden h-7 w-7 items-center justify-center rounded-full border border-outline-variant bg-surface-container text-primary transition-all hover:bg-surface-container-high lg:flex"
        style={{ left: collapsed ? '58px' : '234px' }}
      >
        <span className="material-symbols-outlined text-[16px]">{collapsed ? 'chevron_right' : 'chevron_left'}</span>
      </button>
    </>
  )
}
