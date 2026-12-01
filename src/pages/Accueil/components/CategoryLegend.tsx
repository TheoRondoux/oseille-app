import { formatEur } from '../../../utils/format'

interface Part {
  id: string
  name: string
  color: string
  value: number
}

interface Props {
  parts: Part[]
  total: number
}

export default function CategoryLegend({ parts, total }: Props) {
  return (
    <div>
      {parts.map((p) => (
        <div key={p.id} className="flex items-center gap-2.5 border-t border-mint py-1.5">
          <span className="size-3 shrink-0 rounded" style={{ background: p.color }} />
          {p.name}
          <span className="ml-auto text-ink-soft">{total ? Math.round((p.value / total) * 100) : 0} %</span>
          <b className="min-w-21 text-right">{formatEur(p.value)}</b>
        </div>
      ))}
    </div>
  )
}
