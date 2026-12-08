import Skeleton from '../../../components/ui/Skeleton'
import { formatMoney } from '../../../utils/format'

interface Part {
  id: string
  name: string
  color: string
  value: number
}

interface Props {
  parts: Part[]
  total: number
  loading?: boolean
}

const SKELETON_ROWS = [0, 1, 2, 3, 4]

export default function CategoryLegend({ parts, total, loading = false }: Props) {
  if (loading) {
    return (
      <div>
        {SKELETON_ROWS.map((row) => (
          <div key={row} className="flex items-center gap-2.5 border-t border-mint py-1.5">
            <Skeleton className="size-3 shrink-0" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="ml-auto h-4 w-20" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div>
      {parts.map((p) => (
        <div key={p.id} className="flex items-center gap-2.5 border-t border-mint py-1.5">
          <span className="size-3 shrink-0 rounded" style={{ background: p.color }} />
          {p.name}
          <span className="ml-auto text-ink-soft">{total ? Math.round((p.value / total) * 100) : 0} %</span>
          <b className="min-w-21 text-right">{formatMoney(p.value)}</b>
        </div>
      ))}
    </div>
  )
}
