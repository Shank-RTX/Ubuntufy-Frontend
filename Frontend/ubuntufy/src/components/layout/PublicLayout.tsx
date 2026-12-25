import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import Navbar from './Navbar'

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <footer id="contact" className="border-t border-outline-variant bg-surface-container-low pt-16 pb-10">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid grid-cols-1 gap-10 pb-12 sm:grid-cols-2 md:grid-cols-4">
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[22px] text-secondary-container">diversity_3</span>
                <span className="text-[24px] font-bold text-on-surface">ubuntufy</span>
              </div>
              <p className="text-sm text-on-surface-variant">
                Simple, effective, and human-centered school communication for the South African community.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <h3 className="ub-label-caps text-secondary-container">Navigation</h3>
              <ul className="flex flex-col gap-2 text-sm text-on-surface-variant">
                <li><Link to="/#features" className="hover:text-on-surface hover:underline">Features</Link></li>
                <li><Link to="/#philosophy" className="hover:text-on-surface hover:underline">Our Philosophy</Link></li>
                <li><Link to="/#story" className="hover:text-on-surface hover:underline">Our Story</Link></li>
                <li><Link to="/portal-selection" className="hover:text-on-surface hover:underline">Request a Demo</Link></li>
              </ul>
            </div>
            <div className="flex flex-col gap-3">
              <h3 className="ub-label-caps text-secondary-container">Portals</h3>
              <ul className="flex flex-col gap-2 text-sm text-on-surface-variant">
                <li><Link to="/portal-selection?role=parent" className="hover:text-on-surface hover:underline">Parent Login</Link></li>
                <li><Link to="/portal-selection?role=teacher" className="hover:text-on-surface hover:underline">Teacher Login</Link></li>
                <li><Link to="/portal-selection?role=admin" className="hover:text-on-surface hover:underline">Admin Portal</Link></li>
              </ul>
            </div>
            <div className="flex flex-col gap-3">
              <h3 className="ub-label-caps text-secondary-container">Contact</h3>
              <ul className="flex flex-col gap-2 text-sm text-on-surface-variant">
                <li className="flex items-center gap-2"><span className="material-symbols-outlined text-[18px] text-secondary-container">mail</span>info@ubuntufy.co.za</li>
                <li className="flex items-center gap-2"><span className="material-symbols-outlined text-[18px] text-secondary-container">call</span>+27 11 000 0000</li>
                <li className="flex items-center gap-2"><span className="material-symbols-outlined text-[18px] text-secondary-container">location_on</span>Johannesburg, SA</li>
              </ul>
            </div>
          </div>
          <p className="text-center text-xs text-outline">© 2026 Ubuntufy · Ubuntu: I Am Because We Are</p>
        </div>
      </footer>
    </div>
  )
}
