import type { ReactNode } from 'react'

interface Props {
  eyebrow?: string
  title: string
  subtitle?: string
  actions?: ReactNode
}

export default function PageHeader({ eyebrow, title, subtitle, actions }: Props) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div>
        {eyebrow && <div className="text-ink-soft">{eyebrow}</div>}
        <h1 className="font-display text-[32px] font-semibold">{title}</h1>
        {subtitle && <p className="mt-1.5 text-ink-soft">{subtitle}</p>}
      </div>
      {actions}
    </header>
  )
}
