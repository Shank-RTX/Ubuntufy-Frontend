import type { InputHTMLAttributes, ReactNode } from 'react'
import { clsx } from 'clsx'
import { useId } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  helper?: string
  error?: string | null
  icon?: string
  prefixLabel?: ReactNode
}

export default function Input({ label, helper, error, icon, prefixLabel, className, id, ...rest }: InputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm font-bold text-on-surface">{label}</label>
      )}
      <div className={clsx('flex items-center rounded-xl border bg-surface-lowest transition-colors', error ? 'border-error' : 'border-outline-variant focus-within:border-primary')}>
        {icon && <span className="material-symbols-outlined ml-3.5 text-primary text-[20px]" aria-hidden="true">{icon}</span>}
        {prefixLabel && <span className="ml-3.5 font-semibold text-on-surface-variant">{prefixLabel}</span>}
        <input
          {...rest}
          id={inputId}
          className={clsx('w-full min-h-[48px] bg-transparent px-4 py-2.5 text-on-surface placeholder:text-outline outline-none', className)}
          aria-invalid={Boolean(error)}
        />
      </div>
      {error ? (
        <p className="text-sm text-error" role="alert">{error}</p>
      ) : (
        helper && <p className="text-sm text-on-surface-variant">{helper}</p>
      )}
    </div>
  )
}
