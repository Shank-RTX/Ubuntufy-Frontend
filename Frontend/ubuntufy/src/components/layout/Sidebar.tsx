import { NavLink, Link } from 'react-router-dom'
import { clsx } from 'clsx'
import { SCHOOL_EMIS } from '../../utils/constants'

export interface NavItem {
  label: string
  to: string
  icon: string
  badge?: string
  badgeTone?: 'amber' | 'alert'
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
  collapsed: boolean
  onToggleCollapse: () => void
  admitTo?: string
}

export default function Sidebar({
  items,
  roleLabel,
  mobileOpen,
  onCloseMobile,
  collapsed,
  onToggleCollapse,
  onLogout,
  admitTo,
}: SidebarProps) {
  const isAdmin = roleLabel.toLowerCase().includes('admin')
  const admitHref = admitTo ?? '/admin/new-student'
  const rail = collapsed && !mobileOpen

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#000c1c]/70 backdrop-blur-[2px] lg:hidden"
          onClick={onCloseMobile}
          role="presentation"
        />
      )}

      <button
        type="button"
        onClick={onToggleCollapse}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        className={clsx(
          'fixed top-[18px] z-[60] hidden h-7 w-7 items-center justify-center rounded-full border border-[#2d486d] bg-[#1e3a5f] text-[#f1f0f4] transition-[left] duration-200 ease-out hover:border-[#adc8f5] hover:text-[#adc8f5] lg:flex',
          collapsed ? 'left-[54px]' : 'left-[242px]',
        )}
      >
        <span className="material-symbols-outlined text-[16px]">{collapsed ? 'chevron_right' : 'chevron_left'}</span>
      </button>

      <aside
        className={clsx(
          'ub-sidebar fixed inset-y-0 left-0 z-50 flex flex-col overflow-hidden transition-[width,transform] duration-200 ease-out',
          rail ? 'w-[256px] lg:w-[68px]' : 'w-[256px]',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        )}
        aria-label="Portal sidebar"
      >
        {/* Brand */}
        <div className={clsx(
          'flex h-16 shrink-0 items-center border-b border-[#2d486d] transition-all duration-200',
          rail ? 'justify-center px-4' : 'gap-3 px-4',
        )}>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#fea619] text-[17px] font-bold text-[#2a1700]">
            U
          </span>
          {!rail && (
            <div className="min-w-0 overflow-hidden whitespace-nowrap">
              <p className="flex items-center gap-2 text-[19px] font-bold leading-tight tracking-[-0.02em] text-[#f1f0f4]">
                ubuntu<span className="text-[#fea619]">fy</span>
                <span className="rounded-full border border-[#fea619]/30 bg-[#fea619]/16 px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-[#ffb95f]">
                  {roleLabel.replace(' Portal', '') || 'Admin'}
                </span>
              </p>
              <p className="mt-0.5 text-[11px] text-[#8aa4cf]">School Management</p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden px-2.5 py-3" aria-label="Portal navigation">
          {items.map((item, index) => {
            const previousSection = index > 0 ? items[index - 1].section : undefined
            const showSection = Boolean(item.section) && item.section !== previousSection
            return (
              <div key={item.to}>
                {showSection && !rail && (
                  <p className="whitespace-nowrap px-2.5 pb-1 pt-3 text-[10px] font-bold uppercase tracking-[0.08em] text-[#8aa4cf]">
                    {item.section}
                  </p>
                )}
                {showSection && rail && <div className="mx-2 my-3 h-px bg-[#2d486d]" />}
                <NavLink
                  to={item.to}
                  end={item.to.endsWith('dashboard') || item.to === '/admin' || item.to === '/parent'}
                  onClick={onCloseMobile}
                  data-label={item.label}
                  title={rail ? item.label : undefined}
                  className={({ isActive }) => clsx(
                    'ub-nav-link group relative mb-0.5 flex min-h-[38px] items-center gap-2.5 rounded-xl px-2.5 text-[13px] font-semibold transition-colors',
                    rail && 'justify-center px-0',
                    isActive
                      ? 'bg-[#1e3a5f] font-bold text-[#fea619]'
                      : 'text-[#c4c6cf] hover:bg-[#1e3a5f] hover:text-[#f1f0f4]',
                  )}
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <span className="absolute inset-y-[18%] right-0 w-[3px] rounded-l-full bg-[#fea619]" />
                      )}
                      <span className={clsx(
                        'material-symbols-outlined shrink-0 text-[18px]',
                        isActive ? 'text-[#fea619]' : 'text-[#8aa4cf] group-hover:text-[#adc8f5]',
                      )} aria-hidden="true">{item.icon}</span>
                      {!rail && <span className="min-w-0 flex-1 truncate text-left">{item.label}</span>}
                      {item.badge && (
                        <span className={clsx(
                          'rounded-full border px-1.5 py-0.5 text-[10px] font-bold transition-opacity',
                          rail && 'hidden',
                          item.badgeTone === 'alert'
                            ? 'border-[var(--ub-red)]/25 bg-[var(--ub-red-bg)] text-[var(--ub-red)]'
                            : item.badgeTone === 'amber'
                              ? 'border-[#fea619]/30 bg-[#fea619]/16 text-[#ffb95f]'
                              : 'border-[#2d486d] bg-[#022448] text-[#c4c6cf]',
                        )}>
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              </div>
            )
          })}
          {rail && <div className="mx-2 my-3 h-px bg-[#2d486d]" />}
          <button
            type="button"
            onClick={() => { onCloseMobile(); onLogout() }}
            data-label="Logout"
            title={rail ? 'Logout' : undefined}
            className={clsx(
              'ub-nav-link group relative mb-0.5 flex min-h-[38px] w-full items-center gap-2.5 rounded-xl px-2.5 text-[13px] font-semibold text-[#c4c6cf] transition-colors hover:bg-[#1e3a5f] hover:text-[#f1f0f4]',
              rail && 'justify-center px-0',
            )}
          >
            <span className="material-symbols-outlined shrink-0 text-[18px] text-[#8aa4cf] group-hover:text-[#adc8f5]" aria-hidden="true">logout</span>
            {!rail && <span className="min-w-0 flex-1 truncate text-left">Logout</span>}
          </button>
        </nav>

        {/* Bottom actions */}
        <div className="shrink-0 border-t border-[#2d486d] bg-[#00152d] p-2.5">
          {isAdmin && (
            <Link
              to={admitHref}
              onClick={onCloseMobile}
              title="+ Admit Student"
              className={clsx(
                'flex min-h-[40px] w-full items-center justify-center gap-2 rounded-full bg-[#fea619] text-[13px] font-bold text-[#2a1700] transition-colors hover:bg-[#ffb95f]',
                rail && 'px-0',
              )}
            >
              <span className="material-symbols-outlined shrink-0 text-[17px]">person_add</span>
              {!rail && <span className="whitespace-nowrap">+ Admit Student</span>}
            </Link>
          )}
          {!rail && (
            <div className="mt-2 flex items-center gap-2 overflow-hidden rounded-xl border border-[#2d486d] bg-[#022448] px-2.5 py-2 text-[11px] text-[#c4c6cf]">
              <span className="material-symbols-outlined shrink-0 text-[15px] text-[#adc8f5]">business</span>
              <span className="truncate">EMIS: {SCHOOL_EMIS} · Term 4</span>
            </div>
          )}
        </div>
      </aside>
    </>
  )
}
