import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import Navbar from './Navbar'
import DemoModal from '../common/DemoModal'
import BrandLogo from '../common/BrandLogo'

export default function PublicLayout({ children }: { children: ReactNode }) {
  const [demoOpen, setDemoOpen] = useState(false)

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <footer id="contact" className="border-t border-outline-variant bg-surface-container-low pb-6 pt-9">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid grid-cols-1 gap-6 border-b border-outline-variant pb-7 sm:grid-cols-2 md:grid-cols-4">
            <div className="flex flex-col gap-2">
              <BrandLogo variant="footer" />
              <p className="font-body-md text-body-md text-on-surface-variant">
                Human-centered school communication for South African communities.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <h3 className="ub-label-caps text-secondary-container">Navigation</h3>
              <ul className="flex flex-col gap-1.5 font-body-md text-body-md text-on-surface-variant">
                <li><Link to="/#features" className="hover:text-on-surface hover:underline">Features</Link></li>
                <li><Link to="/#philosophy" className="hover:text-on-surface hover:underline">Our Philosophy</Link></li>
                <li><Link to="/#story" className="hover:text-on-surface hover:underline">Our Story</Link></li>
                <li><button type="button" onClick={() => setDemoOpen(true)} className="text-left hover:text-on-surface hover:underline">Request a Demo</button></li>
              </ul>
            </div>
            <div className="flex flex-col gap-2">
              <h3 className="ub-label-caps text-secondary-container">Portals</h3>
              <ul className="flex flex-col gap-1.5 font-body-md text-body-md text-on-surface-variant">
                <li><Link to="/login?role=parent" className="hover:text-on-surface hover:underline">Parent Login</Link></li>
                <li><Link to="/login?role=teacher" className="hover:text-on-surface hover:underline">Teacher Login</Link></li>
                <li><Link to="/login?role=admin" className="hover:text-on-surface hover:underline">Admin Portal</Link></li>
              </ul>
            </div>
            <div className="flex flex-col gap-2">
              <h3 className="ub-label-caps text-secondary-container">Contact</h3>
              <ul className="flex flex-col gap-1.5 font-body-md text-body-md text-on-surface-variant">
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] text-secondary-container" aria-hidden="true">mail</span>
                  <span>info@ubuntufy.co.za</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] text-secondary-container" aria-hidden="true">call</span>
                  <span>+27 11 000 0000</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] text-secondary-container" aria-hidden="true">location_on</span>
                  <span>Johannesburg, SA</span>
                </li>
              </ul>
            </div>
          </div>
          <div className="flex flex-col items-center justify-between gap-3 pt-4 sm:flex-row">
            <span className="font-label-caps text-label-caps uppercase text-on-surface-variant">© 2026 Ubuntufy. All rights reserved.</span>
            <a href="#top" className="font-label-caps text-label-caps uppercase text-on-surface-variant transition-colors hover:text-secondary-container">Back to top</a>
          </div>
        </div>
      </footer>
      <DemoModal open={demoOpen} onClose={() => setDemoOpen(false)} />
    </div>
  )
}
