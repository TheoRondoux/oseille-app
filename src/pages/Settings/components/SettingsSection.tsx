import type { ReactNode } from 'react'
import Card from '../../../components/ui/Card'

interface Props {
  title: string
  description: string
  danger?: boolean
  children: ReactNode
}

// Settings block: title and description on the left, controls on the right (single column on mobile).
export default function SettingsSection({ title, description, danger = false, children }: Props) {
  return (
    <Card className={`grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] items-start gap-4 max-md:grid-cols-1 ${danger ? 'border-[#e7c2b2]' : ''}`}>
      <div>
        <h2 className="text-[17px] font-semibold">{title}</h2>
        <p className="mt-1.5 text-sm text-ink-soft">{description}</p>
      </div>
      <div className="flex flex-col gap-3">{children}</div>
    </Card>
  )
}
