import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { clsx } from 'clsx'

type Variant = 'gold' | 'blue' | 'outline' | 'ghost' | 'green'
type Size = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  icon?: string
  loading?: boolean
  fullWidth?: boolean
  children?: ReactNode
}

const VARIANTS: Record<Variant, string> = {
  gold: 'ub-pill-gold px-6 border-0',
  blue: 'ub-pill-blue px-6 border-0',
  outline: 'ub-pill-outline px-6',
  ghost: 'rounded-full px-4 font-bold text-primary hover:bg-surface-container transition-colors',
  green: 'rounded-full px-6 font-bold bg-tertiary-fixed text-on-tertiary-fixed hover:bg-[#62df7d] transition-colors',
}

const SIZES: Record<Size, string> = {
  sm: 'min-h-[38px] text-sm py-2',
  md: 'min-h-[48px] text-base',
  lg: 'min-h-[52px] text-base',
}

export default function Button({
  variant = 'gold',
  size = 'md',
  icon,
  loading = false,
  fullWidth = false,
  className,
  children,
  disabled,
  ...rest
}: ButtonProps) {
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      className={clsx(
        'inline-flex items-center justify-center gap-2 whitespace-nowrap transition-all',
        VARIANTS[variant],
        SIZES[size],
        fullWidth && 'w-full',
        className,
      )}
    >
      {loading ? (
        <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : (
        icon && <span className="material-symbols-outlined text-[18px]" aria-hidden="true">{icon}</span>
      )}
      {children}
    </button>
  )
}
