import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTheme } from '../../hooks/useTheme'
import { LANGUAGES } from '../../utils/constants'
import BrandLogo from '../common/BrandLogo'

const roleLinks = [
  { role: 'parent', label: 'Parent Login', to: '/login?role=parent' },
  { role: 'teacher', label: 'Teacher Login', to: '/login?role=teacher' },
  { role: 'admin', label: 'Admin Portal', to: '/login?role=admin' },
] as const

export default function Navbar() {
  const [openMenu, setOpenMenu] = useState<'features' | 'portals' | 'language' | 'mobile' | null>(null)
  const { language, setLanguage } = useTheme()

  const toggle = (menu: 'features' | 'portals' | 'language' | 'mobile') => {
    setOpenMenu((current) => (current === menu ? null : menu))
  }

  const close = () => setOpenMenu(null)

  return (
    <header className="sticky top-0 z-30 border-b border-outline-variant bg-surface-container-lowest">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-3.5">
        <div className="flex items-center gap-4 lg:gap-6">
          <button
            type="button"
            aria-label="Open navigation menu"
            aria-expanded={openMenu === 'mobile'}
            aria-controls="mobile-nav-drawer"
            onClick={() => toggle('mobile')}
            className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-outline-variant bg-surface-container text-primary hover:bg-surface-container-high lg:hidden"
          >
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">menu</span>
          </button>

          <BrandLogo />

          <nav aria-label="Primary Navigation" className="hidden items-center gap-2 lg:flex">
            <div className="relative">
              <button
                type="button"
                onClick={() => toggle('features')}
                aria-expanded={openMenu === 'features'}
                className="inline-flex min-h-[48px] items-center gap-1 whitespace-nowrap rounded-full px-3.5 py-2 font-button text-button font-bold text-on-surface transition-colors hover:bg-surface-container hover:text-primary"
              >
                <span>Features</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">expand_more</span>
              </button>
              {openMenu === 'features' && (
                <div className="absolute left-0 z-40 mt-2 w-64 rounded-2xl border border-outline-variant bg-surface-container p-2 shadow-xl">
                  <Link to="/#feature-attendance" onClick={close} className="block rounded-xl px-4 py-2.5 font-body-md text-body-md font-semibold text-on-surface hover:bg-surface-container-high hover:text-primary">Real-time Presence</Link>
                  <Link to="/#feature-notes" onClick={close} className="block rounded-xl px-4 py-2.5 font-body-md text-body-md font-semibold text-on-surface hover:bg-surface-container-high hover:text-primary">Digital Notes &amp; Observations</Link>
                  <Link to="/#feature-sms" onClick={close} className="block rounded-xl px-4 py-2.5 font-body-md text-body-md font-semibold text-on-surface hover:bg-surface-container-high hover:text-primary">Direct SMS Outreach</Link>
                  <Link to="/#feature-marks" onClick={close} className="block rounded-xl px-4 py-2.5 font-body-md text-body-md font-semibold text-on-surface hover:bg-surface-container-high hover:text-primary">Marks &amp; Performance</Link>
                </div>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => toggle('portals')}
                aria-expanded={openMenu === 'portals'}
                className="inline-flex min-h-[48px] items-center gap-1 whitespace-nowrap rounded-full px-3.5 py-2 font-button text-button font-bold text-on-surface transition-colors hover:bg-surface-container hover:text-primary"
              >
                <span>Portals</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">expand_more</span>
              </button>
              {openMenu === 'portals' && (
                <div className="absolute left-0 z-40 mt-2 w-56 rounded-2xl border border-outline-variant bg-surface-container p-2 shadow-xl">
                  {roleLinks.map((item) => (
                    <Link
                      key={item.role}
                      to={item.to}
                      onClick={close}
                      className="block rounded-xl px-4 py-2.5 text-left font-body-md text-body-md font-semibold text-on-surface hover:bg-surface-container-high hover:text-primary"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link to="/#philosophy" className="inline-flex min-h-[48px] items-center whitespace-nowrap rounded-full px-3.5 py-2 font-button text-button font-bold text-on-surface-variant transition-colors hover:bg-surface-container hover:text-primary">Our Philosophy</Link>
            <Link to="/#contact" className="inline-flex min-h-[48px] items-center whitespace-nowrap rounded-full px-3.5 py-2 font-button text-button font-bold text-on-surface-variant transition-colors hover:bg-surface-container hover:text-primary">Contact</Link>
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => toggle('language')}
              aria-haspopup="listbox"
              aria-expanded={openMenu === 'language'}
              className="inline-flex min-h-[48px] items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 font-button text-button font-bold text-on-surface transition-colors hover:bg-surface-container"
            >
              <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">language</span>
              <span>{language}</span>
              <span className="material-symbols-outlined text-[18px] text-on-surface-variant" aria-hidden="true">expand_more</span>
            </button>
            {openMenu === 'language' && (
              <ul role="listbox" className="absolute right-0 z-40 mt-2 w-44 rounded-2xl border border-outline-variant bg-surface-container py-2 shadow-xl">
                {LANGUAGES.map((option) => (
                  <li key={option}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={option === language}
                      onClick={() => { setLanguage(option); close() }}
                      className={`w-full px-4 py-2.5 text-left font-body-md text-body-md hover:bg-surface-container-high ${option === language ? 'font-bold text-primary' : 'font-semibold text-on-surface'}`}
                    >
                      {option}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <Link to="/portal-selection" className="ub-pill-gold inline-flex min-h-[48px] items-center justify-center px-6 py-2.5 text-button font-bold">
            Log in
          </Link>
        </div>
      </div>

      {openMenu === 'mobile' && (
        <div id="mobile-nav-drawer" className="border-t border-outline-variant bg-surface-container px-6 py-4 lg:hidden">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-2">
            <Link to="/#features" onClick={close} className="rounded-xl px-3 py-3 font-button text-button font-bold text-on-surface hover:bg-surface-container-high">Features</Link>
            <Link to="/#philosophy" onClick={close} className="rounded-xl px-3 py-3 font-button text-button font-bold text-on-surface hover:bg-surface-container-high">Our Philosophy</Link>
            <Link to="/#contact" onClick={close} className="rounded-xl px-3 py-3 font-button text-button font-bold text-on-surface hover:bg-surface-container-high">Contact</Link>
            <div className="my-1 border-t border-outline-variant pt-3">
              <p className="px-3 pb-1 ub-label-caps text-secondary-container">Portals</p>
              {roleLinks.map((item) => (
                <Link key={item.role} to={item.to} onClick={close} className="block rounded-xl px-3 py-3 font-button text-button font-semibold text-primary hover:bg-surface-container-high">
                  {item.label}
                </Link>
              ))}
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
