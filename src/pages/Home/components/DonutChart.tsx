import { formatMoney } from '../../../utils/format'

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
const CENTER = 100

// Point on the ring at a share of the turn (0 = 12 o'clock, clockwise).
function pointAt(share: number): string {
  const angle = share * 2 * Math.PI - Math.PI / 2
  return `${CENTER + RADIUS * Math.cos(angle)} ${CENTER + RADIUS * Math.sin(angle)}`
}

// Arc of the ring between two shares of the turn. Explicit arcs rather than dashes on a circle stroke:
// browsers measure a circle's length slightly differently from 2πr, so the last dash used to wrap past
// 12 o'clock and overlap the first segment.
function arcPath(start: number, end: number): string {
  const largeArc = end - start > 0.5 ? 1 : 0
  return `M ${pointAt(start)} A ${RADIUS} ${RADIUS} 0 ${largeArc} 1 ${pointAt(end)}`
}

// Donut chart: each segment is an arc whose length matches its share.
export default function DonutChart({ parts, total, size = 200, loading = false }: Props) {
  let start = 0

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
          <circle cx={100} cy={100} r={RADIUS} fill="none" className="stroke-tint" strokeWidth={26} strokeDasharray="4 8" />
          <text x={100} y={98} textAnchor="middle" fontSize={16} fontWeight={600} className="fill-ink">
            Aucune dépense
          </text>
          <text x={100} y={118} textAnchor="middle" fontSize={13} className="fill-ink-soft">
            sur la période
          </text>
        </svg>
      </div>
    )
  }

  return (
    <div className="mb-2 flex shrink-0 justify-center">
      <svg width={size} height={size} viewBox="0 0 200 200" role="img" aria-label="Répartition des dépenses par catégorie">
        <g fill="none" strokeWidth={26}>
          {parts.map((p) => {
            const share = p.value / total
            if (share <= 0) return null
            // A single category takes the whole ring: an arc cannot start and end on the same point.
            const segment =
              share >= 1 ? (
                <circle key={p.id} cx={CENTER} cy={CENTER} r={RADIUS} stroke={p.color} />
              ) : (
                <path key={p.id} d={arcPath(start, Math.min(start + share, 1))} stroke={p.color} />
              )
            start += share
            return segment
          })}
        </g>
        <text x={100} y={98} textAnchor="middle" fontSize={22} fontWeight={600} className="fill-ink">
          {formatMoney(total)}
        </text>
        <text x={100} y={118} textAnchor="middle" fontSize={13} className="fill-ink-soft">
          dépensé
        </text>
      </svg>
    </div>
  )
}
