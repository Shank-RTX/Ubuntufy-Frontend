import { useNavigate } from 'react-router-dom'
import PublicLayout from '../../components/layout/PublicLayout'

const portals = [
  {
    role: 'parent' as const,
    icon: 'family_restroom',
    title: 'Parent Portal',
    description: 'View attendance, marks, and school updates for your child.',
    audience: 'For parents & guardians',
    iconWrap: 'bg-primary text-on-primary',
    accent: 'text-primary',
    hover: 'hover:border-primary',
  },
  {
    role: 'teacher' as const,
    icon: 'school',
    title: 'Teacher Portal',
    description: 'Manage classes, take attendance, and share student notes.',
    audience: 'For teachers & staff',
    iconWrap: 'bg-secondary-container text-on-secondary',
    accent: 'text-secondary',
    hover: 'hover:border-secondary-container',
  },
  {
    role: 'admin' as const,
    icon: 'admin_panel_settings',
    title: 'Admin Portal',
    description: 'Manage school data, users, and reports in one place.',
    audience: 'For school administrators',
    iconWrap: 'bg-tertiary-fixed text-on-tertiary-fixed',
    accent: 'text-tertiary-fixed',
    hover: 'hover:border-tertiary-fixed',
  },
]

export default function PortalSelection() {
  const navigate = useNavigate()

  return (
    <PublicLayout>
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-6 py-14 lg:py-20">
        <div className="mx-auto mb-12 flex max-w-2xl flex-col items-center gap-4 text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-secondary-container px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-on-secondary">
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">verified_user</span>
            <span>Secure sign in</span>
          </span>
          <h1 className="text-4xl font-bold tracking-tight text-on-surface md:text-5xl">
            Choose your portal
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-on-surface-variant">
            Select how you&apos;re accessing Ubuntufy today. <span className="font-semibold text-on-surface">We&apos;ll guide you</span> to a quick, secure sign-in.
          </p>
        </div>

        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-6 md:grid-cols-3">
          {portals.map((portal) => (
            <button
              key={portal.role}
              type="button"
              onClick={() => navigate(`/login?role=${portal.role}`)}
              className={`group flex flex-col justify-between gap-8 rounded-2xl border border-outline-variant bg-surface-container p-8 text-left shadow-xl transition-all hover:bg-surface-container-high ${portal.hover}`}
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <span className={`inline-flex h-14 w-14 items-center justify-center rounded-2xl shadow-sm ${portal.iconWrap}`}>
                    <span className="material-symbols-outlined text-[30px]" aria-hidden="true">{portal.icon}</span>
                  </span>
                  <span className={`inline-flex h-11 w-11 items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest ${portal.accent} transition-colors group-hover:border-secondary-container group-hover:bg-secondary-container group-hover:text-on-secondary`}>
                    <span className="material-symbols-outlined text-[22px]" aria-hidden="true">arrow_forward</span>
                  </span>
                </div>
                <h2 className="mt-8 text-2xl font-bold text-on-surface">{portal.title}</h2>
                <p className="mt-2 text-base leading-relaxed text-on-surface-variant">
                  {portal.description}
                </p>
              </div>
              <div className={`inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide ${portal.accent}`}>
                <span className="h-2 w-2 rounded-full bg-secondary-container" />
                <span>{portal.audience}</span>
              </div>
            </button>
          ))}
        </div>

        <div className="mx-auto mt-10 flex w-full max-w-2xl flex-col items-center justify-between gap-3 rounded-2xl border border-outline-variant bg-surface-container-low px-6 py-4 text-center sm:flex-row sm:text-left">
          <p className="text-base text-on-surface-variant">
            Not sure which one? <span className="font-semibold text-on-surface">Ask your school office</span> for the right portal.
          </p>
          <button
            type="button"
            onClick={() => navigate('/login?role=parent')}
            className="inline-flex min-h-[48px] items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-base font-bold text-primary transition-colors hover:bg-surface-container"
          >
            <span>Need help?</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">help</span>
          </button>
        </div>
      </div>
    </PublicLayout>
  )
}
