import Card from '../../../components/ui/Card'
import Chip from '../../../components/ui/Chip'

interface Props {
  label: string
  value: string
  note?: string
  noteTone?: 'default' | 'warn' | 'muted'
}

// Key figure card: label, large amount, optional note.
export default function KpiCard({ label, value, note, noteTone = 'default' }: Props) {
  return (
    <Card>
      <div className="text-[13px] font-medium text-ink-soft">{label}</div>
      <div className="my-1.5 mb-2.5 font-display text-[34px] font-semibold">{value}</div>
      {note &&
        (noteTone === 'muted' ? (
          <div className="text-ink-soft">{note}</div>
        ) : (
          <Chip tone={noteTone}>{note}</Chip>
        ))}
    </Card>
  )
}
