interface EmptyStateProps {
  icon?: string
  title: string
  description?: string
  action?: React.ReactNode
}

export default function EmptyState({ icon = 'inbox', title, description, action }: EmptyStateProps) {
  return (
    <div className="ub-card flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-container text-primary">
        <span className="material-symbols-outlined text-[28px]" aria-hidden="true">{icon}</span>
      </span>
      <h3 className="text-lg font-bold text-on-surface">{title}</h3>
      {description && <p className="max-w-md text-sm text-on-surface-variant">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}
