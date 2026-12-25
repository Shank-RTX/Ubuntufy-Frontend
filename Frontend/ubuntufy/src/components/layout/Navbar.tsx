import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTheme } from '../../hooks/useTheme'
import { LANGUAGES } from '../../utils/constants'

interface NavbarProps {
  onOpenSignup?: () => void
  onOpenLogin?: (role: 'parent' | 'teacher' | 'admin') => void
}

export default function Navbar({ onOpenSignup, onOpenLogin }: NavbarProps) {
  const [openMenu, setOpenMenu] = useState<'features' | 'portals' | 'language' | 'mobile' | null>(null)
  const { language, setLanguage } = useTheme()

  const toggle = (menu: 'features' | 'portals' | 'language' | 'mobile') => {
    setOpenMenu((current) => (current === menu ? null : menu))
  }

  return (
    <header className="sticky top-0 z-30 border-b border-outline-variant bg-surface-container-lowest">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-3.5">
        <div className="flex items-center gap-4">
          <button
            type="button"
            aria-label="Open navigation menu"
            aria-expanded={openMenu === 'mobile'}
            onClick={() => toggle('mobile')}
            className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-outline-variant bg-surface-container text-primary lg:hidden"
          >
            <span className="material-symbols-outlined text-[24px]">menu</span>
          </button>

          <Link to="/" className="flex shrink-0 items-center gap-2.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-secondary-container text-on-secondary">
              <span className="material-symbols-outlined text-[22px]">diversity_3</span>
            </span>
            <span className="text-[24px] font-bold tracking-tight text-on-surface">ubuntufy</span>
          </Link>

          <nav aria-label="Primary Navigation" className="hidden items-center gap-2 lg:flex">
            <div className="relative">
              <button
                type="button"
                onClick={() => toggle('features')}
                aria-expanded={openMenu === 'features'}
                className="inline-flex min-h-[48px] items-center gap-1 rounded-full px-3.5 text-base font-bold text-on-surface hover:bg-surface-container hover:text-primary"
              >
                Features <span className="material-symbols-outlined text-[18px]">expand_more</span>
              </button>
              {openMenu === 'features' && (
                <div className="absolute left-0 z-40 mt-2 w-60 rounded-2xl border border-outline-variant bg-surface-container p-2 shadow-xl">
                  <Link to="/#features" onClick={() => setOpenMenu(null)} className="block rounded-xl px-4 py-2.5 font-semibold text-on-surface hover:bg-surface-container-high hover:text-primary">Real-time Presence</Link>
                  <Link to="/#features" onClick={() => setOpenMenu(null)} className="block rounded-xl px-4 py-2.5 font-semibold text-on-surface hover:bg-surface-container-high hover:text-primary">Digital Notes</Link>
                  <Link to="/#philosophy" onClick={() => setOpenMenu(null)} className="block rounded-xl px-4 py-2.5 font-semibold text-on-surface hover:bg-surface-container-high hover:text-primary">Direct SMS Outreach</Link>
                </div>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => toggle('portals')}
                aria-expanded={openMenu === 'portals'}
                className="inline-flex min-h-[48px] items-center gap-1 rounded-full px-3.5 text-base font-bold text-on-surface hover:bg-surface-container hover:text-primary"
              >
                Portals <span className="material-symbols-outlined text-[18px]">expand_more</span>
              </button>
              {openMenu === 'portals' && (
                <div className="absolute left-0 z-40 mt-2 w-56 rounded-2xl border border-outline-variant bg-surface-container p-2 shadow-xl">
                  {(['parent', 'teacher', 'admin'] as const).map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => { setOpenMenu(null); if (onOpenLogin) onOpenLogin(role) }}
                      className="block w-full rounded-xl px-4 py-2.5 text-left font-semibold capitalize text-on-surface hover:bg-surface-container-high hover:text-primary"
                    >
                      {role} Login
                    </button>
                  ))}
                </div>
              )}
            </div>

            <Link to="/#philosophy" className="inline-flex min-h-[48px] items-center rounded-full px-3.5 font-bold text-on-surface-variant hover:bg-surface-container hover:text-primary">Our Philosophy</Link>
            <Link to="/#story" className="inline-flex min-h-[48px] items-center rounded-full px-3.5 font-bold text-on-surface-variant hover:bg-surface-container hover:text-primary">Our Story</Link>
            <Link to="/#contact" className="inline-flex min-h-[48px] items-center rounded-full px-3.5 font-bold text-on-surface-variant hover:bg-surface-container hover:text-primary">Contact</Link>
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => toggle('language')}
              aria-haspopup="listbox"
              aria-expanded={openMenu === 'language'}
              className="inline-flex min-h-[48px] items-center gap-1.5 rounded-full px-3.5 font-bold text-on-surface hover:bg-surface-container"
            >
              <span className="material-symbols-outlined text-[18px] text-primary">language</span>
              {language}
              <span className="material-symbols-outlined text-[18px] text-on-surface-variant">expand_more</span>
            </button>
            {openMenu === 'language' && (
              <ul role="listbox" className="absolute right-0 z-40 mt-2 w-44 rounded-2xl border border-outline-variant bg-surface-container py-2 shadow-xl">
                {LANGUAGES.map((option) => (
                  <li key={option}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={option === language}
                      onClick={() => { setLanguage(option); setOpenMenu(null) }}
                      className={`w-full px-4 py-2.5 text-left font-semibold hover:bg-surface-container-high ${option === language ? 'text-primary font-bold' : 'text-on-surface'}`}
                    >
                      {option}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <Link to="/portal-selection" className="inline-flex min-h-[48px] items-center justify-center rounded-full px-4 font-bold text-primary hover:bg-surface-container">
            Log in
          </Link>
          {onOpenSignup ? (
            <button type="button" onClick={onOpenSignup} className="ub-pill-gold inline-flex min-h-[48px] items-center justify-center px-6 py-2.5 text-base">
              Sign up
            </button>
          ) : (
            <Link to="/portal-selection" className="ub-pill-gold inline-flex min-h-[48px] items-center justify-center px-6 py-2.5 text-base">
              Sign up
            </Link>
          )}
        </div>
      </div>

      {openMenu === 'mobile' && (
        <div className="border-t border-outline-variant bg-surface-container px-6 py-4 lg:hidden">
          <nav className="flex flex-col gap-2">
            <Link to="/" onClick={() => setOpenMenu(null)} className="rounded-xl px-3 py-3 font-bold text-primary hover:bg-surface-container-high">Home</Link>
            <Link to="/#features" onClick={() => setOpenMenu(null)} className="rounded-xl px-3 py-3 font-bold text-on-surface hover:bg-surface-container-high">Features</Link>
            <Link to="/#philosophy" onClick={() => setOpenMenu(null)} className="rounded-xl px-3 py-3 font-bold text-on-surface hover:bg-surface-container-high">Our Philosophy</Link>
            <Link to="/#story" onClick={() => setOpenMenu(null)} className="rounded-xl px-3 py-3 font-bold text-on-surface hover:bg-surface-container-high">Our Story</Link>
            <Link to="/portal-selection" onClick={() => setOpenMenu(null)} className="rounded-xl px-3 py-3 font-bold text-secondary hover:bg-surface-container-high">Select a Portal</Link>
          </nav>
        </div>
      )}
    </header>
  )
}
