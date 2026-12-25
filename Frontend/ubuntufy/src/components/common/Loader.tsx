export default function Loader({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-on-surface-variant" role="status">
      <span className="inline-block h-8 w-8 animate-spin rounded-full border-3 border-outline-variant border-t-secondary-container" />
      <span className="text-sm font-semibold">{label}</span>
    </div>
  )
}
