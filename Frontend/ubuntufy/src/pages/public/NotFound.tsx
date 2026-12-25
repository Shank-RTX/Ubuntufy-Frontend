import { Link } from 'react-router-dom'
import PublicLayout from '../../components/layout/PublicLayout'

export default function NotFound() {
  return (
    <PublicLayout>
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-6 py-20 text-center">
        <div className="ub-card w-full max-w-xl p-10">
          <span className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-container text-primary">
            <span className="material-symbols-outlined text-[32px]" aria-hidden="true">explore</span>
          </span>
          <p className="ub-label-caps mt-6 text-secondary-container">Page not found</p>
          <h1 className="mt-3 text-3xl font-bold text-on-surface">We couldn&apos;t find that page</h1>
          <p className="mt-4 text-base leading-relaxed text-on-surface-variant">
            The page you&apos;re looking for may have moved or doesn&apos;t exist. Head back home or choose a portal to continue.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="ub-pill-gold inline-flex min-h-[48px] items-center justify-center px-6 py-3 text-base"
            >
              Go home
            </Link>
            <Link
              to="/portal-selection"
              className="ub-pill-outline inline-flex min-h-[48px] items-center justify-center px-6 py-3 text-base"
            >
              Portal selection
            </Link>
          </div>
        </div>
      </div>
    </PublicLayout>
  )
}
