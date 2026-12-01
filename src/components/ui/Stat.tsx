import type { ReactNode } from 'react'
import Skeleton from './Skeleton'

interface Props {
  label: string
  value: ReactNode
  size?: 'sm' | 'lg'
  loading?: boolean
}

export default function Stat({ label, value, size = 'sm', loading = false }: Props) {
  const isLarge = size === 'lg'

  return (
    <div>
      <div className="text-[13px] font-medium text-ink-soft">{label}</div>
      {loading ? (
        <Skeleton className={isLarge ? 'my-2 h-8 w-32' : 'my-1 h-5 w-20'} />
      ) : (
        <div className={`font-display font-semibold ${isLarge ? 'my-1.5 text-[34px]' : 'text-xl'}`}>{value}</div>
      )}
    </div>
  )
}
