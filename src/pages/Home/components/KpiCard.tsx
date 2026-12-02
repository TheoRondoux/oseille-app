import Card from '../../../components/ui/Card'
import Chip from '../../../components/ui/Chip'
import Skeleton from '../../../components/ui/Skeleton'

interface Props {
  label: string
  value: string
  note?: string
  noteTone?: 'default' | 'warn' | 'muted'
  loading?: boolean
}

// Key figure card: label, large amount, optional note.
export default function KpiCard({ label, value, note, noteTone = 'default', loading = false }: Props) {
  return (
    <Card className="@container" aria-busy={loading}>
      <div className="text-[13px] font-medium text-ink-soft">{label}</div>
      {loading ? (
        <>
          <Skeleton className="my-2.5 mb-3.5 h-9 w-40" />
          {note && <Skeleton className="h-5 w-32 rounded-full" />}
        </>
      ) : (
        <>
          {/* The amount shrinks in narrow cards (three columns on a small screen) instead of overflowing. */}
          <div className="my-1.5 mb-2.5 whitespace-nowrap font-display text-[26px] font-semibold @[16rem]:text-[34px]">{value}</div>
          {note &&
            (noteTone === 'muted' ? (
              <div className="text-ink-soft">{note}</div>
            ) : (
              <Chip tone={noteTone}>{note}</Chip>
            ))}
        </>
      )}
    </Card>
  )
}
