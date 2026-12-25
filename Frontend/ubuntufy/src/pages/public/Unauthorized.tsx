import { Link } from 'react-router-dom'
import PublicLayout from '../../components/layout/PublicLayout'

export default function Unauthorized() {
  return (
    <PublicLayout>
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-6 py-20 text-center">
        <div className="ub-card w-full max-w-xl p-10">
          <span className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-error-container text-error">
            <span className="material-symbols-outlined text-[32px]" aria-hidden="true">lock</span>
          </span>
          <p className="ub-label-caps mt-6 text-secondary-container">Access restricted</p>
          <h1 className="mt-3 text-3xl font-bold text-on-surface">You don&apos;t have access to this page</h1>
          <p className="mt-4 text-base leading-relaxed text-on-surface-variant">
            This portal area is for a different role. Please sign in with the correct account or return to portal selection.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/portal-selection"
              className="ub-pill-gold inline-flex min-h-[48px] items-center justify-center px-6 py-3 text-base"
            >
              Choose a portal
            </Link>
            <Link
              to="/"
              className="ub-pill-outline inline-flex min-h-[48px] items-center justify-center px-6 py-3 text-base"
            >
              Go home
            </Link>
          </div>
        </div>
      </div>
    </PublicLayout>
  )
}
