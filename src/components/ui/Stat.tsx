import type { ReactNode } from 'react'

interface Props {
  label: string
  value: ReactNode
  size?: 'sm' | 'lg'
}

export default function Stat({ label, value, size = 'sm' }: Props) {
  return (
    <div>
      <div className="text-[13px] font-medium text-ink-soft">{label}</div>
      <div className={`font-display font-semibold ${size === 'lg' ? 'my-1.5 text-[34px]' : 'text-xl'}`}>{value}</div>
    </div>
  )
}
