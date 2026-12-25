import type { ReactNode } from 'react'

interface PageHeaderProps {
  title: string
  subtitle?: string
  eyebrow?: string
  action?: ReactNode
}

export default function PageHeader({ title, subtitle, eyebrow, action }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="ub-label-caps text-secondary">{eyebrow}</p>}
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-on-surface md:text-[30px] md:leading-[38px]">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-on-surface-variant md:text-base">{subtitle}</p>}
      </div>
      {action && <div className="flex flex-wrap items-center gap-2">{action}</div>}
    </div>
  )
}
