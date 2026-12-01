import { formatEur } from '../../../utils/format'

interface Part {
  id: string
  color: string
  value: number
}

interface Props {
  parts: Part[]
  total: number
}

const RADIUS = 70
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

// Anneau de répartition : chaque segment est un cercle dont on découpe la longueur d'arc.
export default function DonutChart({ parts, total }: Props) {
  let offset = 0

  return (
    <div className="mb-2 flex justify-center">
      <svg width="200" height="200" viewBox="0 0 200 200" role="img" aria-label="Répartition des dépenses par catégorie">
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
