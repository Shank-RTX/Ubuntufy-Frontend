interface ErrorStateProps {
  title?: string
  message: string
  onRetry?: () => void
}

export default function ErrorState({ title = 'Something went wrong', message, onRetry }: ErrorStateProps) {
  return (
    <div className="ub-card border-error/40 flex flex-col items-center gap-3 px-6 py-10 text-center">
      <span className="material-symbols-outlined text-[32px] text-error" aria-hidden="true">error_outline</span>
      <h3 className="text-lg font-bold text-on-surface">{title}</h3>
      <p className="text-sm text-on-surface-variant">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="ub-pill-outline px-5 py-2 text-sm">
          Try again
        </button>
      )}
    </div>
  )
}
