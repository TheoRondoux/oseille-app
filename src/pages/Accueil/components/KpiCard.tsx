import type { ReactNode } from 'react'
import Card from '../../../components/ui/Card'
import Chip from '../../../components/ui/Chip'

interface Props {
  label: string
  value: string
  note?: ReactNode
  noteTone?: 'warn' | 'muted'
}

// Carte de chiffre clé de l'accueil : libellé, gros montant, petite note optionnelle.
export default function KpiCard({ label, value, note, noteTone }: Props) {
  return (
    <Card>
      <div className="text-[13px] font-medium text-ink-soft">{label}</div>
      <div className="my-1.5 mb-2.5 font-display text-[34px] font-semibold">{value}</div>
      {note &&
        (noteTone === 'muted' ? (
          <div className="text-ink-soft">{note}</div>
        ) : (
          <Chip tone={noteTone ?? 'default'}>{note}</Chip>
        ))}
    </Card>
  )
}
