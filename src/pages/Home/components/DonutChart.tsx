import { formatEur } from '../../../utils/format'

interface Part {
  id: string
  color: string
  value: number
}

interface Props {
  parts: Part[]
  total: number
  size?: number // rendered width/height in px
  loading?: boolean
}

const RADIUS = 70
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

// Donut chart: each segment is a circle stroke whose dash length matches its share.
export default function DonutChart({ parts, total, size = 200, loading = false }: Props) {
  let offset = 0

  if (loading) {
    // Same footprint as the chart: a ring (thick border) instead of the segments.
    return (
      <div className="mb-2 flex shrink-0 justify-center">
        <div
          aria-hidden="true"
          className="rounded-full border-mint motion-safe:animate-pulse"
          style={{ width: size, height: size, borderWidth: size * 0.13, borderStyle: 'solid' }}
        />
      </div>
    )
  }

  // Nothing spent in the period: an empty ring with a message instead of a chart full of zeros.
  if (total === 0) {
    return (
      <div className="mb-2 flex shrink-0 justify-center">
        <svg width={size} height={size} viewBox="0 0 200 200" role="img" aria-label="Aucune dépense sur la période">
          <circle cx={100} cy={100} r={RADIUS} fill="none" stroke="#DCFCE7" strokeWidth={26} strokeDasharray="4 8" />
          <text x={100} y={98} textAnchor="middle" fontSize={16} fontWeight={600} fill="#10260F">
            Aucune dépense
          </text>
          <text x={100} y={118} textAnchor="middle" fontSize={13} fill="#3F5A45">
            sur la période
          </text>
        </svg>
      </div>
    )
  }

  return (
    <div className="mb-2 flex shrink-0 justify-center">
      <svg width={size} height={size} viewBox="0 0 200 200" role="img" aria-label="Répartition des dépenses par catégorie">
        <g transform="rotate(-90 100 100)" fill="none" strokeWidth={26}>
          {parts.map((p) => {
            const length = total ? (p.value / total) * CIRCUMFERENCE : 0
            const segment = (
              <circle
                key={p.id}
                cx={100}
                cy={100}
                r={RADIUS}
                stroke={p.color}
                strokeDasharray={`${length} ${CIRCUMFERENCE - length}`}
                strokeDashoffset={-offset}
              />
            )
            offset += length
            return segment
          })}
        </g>
        <text x={100} y={98} textAnchor="middle" fontSize={22} fontWeight={600} fill="#10260F">
          {formatEur(total)}
        </text>
        <text x={100} y={118} textAnchor="middle" fontSize={13} fill="#3F5A45">
          dépensé
        </text>
      </svg>
    </div>
  )
}
