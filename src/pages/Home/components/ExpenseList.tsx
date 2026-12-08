import { useState } from 'react'
import { Link } from 'react-router-dom'
import { canUse } from '../../../api'
import EditExpenseDialog from '../../../components/ExpenseForm/EditExpenseDialog'
import Card from '../../../components/ui/Card'
import Chip from '../../../components/ui/Chip'
import Skeleton from '../../../components/ui/Skeleton'
import { getCategoryName } from '../../../constants/categories'
import type { Expense } from '../../../types'
import { formatDay, formatMoney } from '../../../utils/format'

interface Props {
  expenses: Expense[]
  loading?: boolean
  skeletonRows?: number
}

export default function ExpenseList({ expenses, loading = false, skeletonRows = 5 }: Props) {
  const [editing, setEditing] = useState<Expense | null>(null)
  // Without the "Modifier un mouvement" action, the rows are plain rows instead of buttons.
  const editable = canUse('updateSpending')
  const Row = editable ? 'button' : 'div'
  return (
    <Card aria-busy={loading}>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Derniers mouvements</h2>
        <Link className="text-ink-soft" to="/accounts">
          Tout voir
        </Link>
      </div>
      {loading &&
        Array.from({ length: skeletonRows }, (_, i) => (
          <div key={i} className="flex items-center gap-3 border-t border-mint py-3">
            <Skeleton className="size-9 shrink-0 rounded-full" />
            <div className="flex flex-col gap-1.5">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-3 w-40" />
            </div>
            <Skeleton className="ml-auto h-4 w-16" />
          </div>
        ))}
      {!loading && expenses.length === 0 && (
        <p className="border-t border-mint py-8 text-center text-ink-soft">Aucun mouvement pour le moment.</p>
      )}
      {!loading && expenses.map((e) => (
        // Ids are only unique within an account.
        <Row
          type={editable ? 'button' : undefined}
          key={`${e.account}-${e.id}`}
          className={`flex w-full items-center gap-3 border-t border-mint py-3 text-left ${editable ? 'hover:bg-mint/40' : ''}`}
          onClick={editable ? () => setEditing(e) : undefined}
        >
          <div className="grid size-9 shrink-0 place-items-center rounded-full bg-mint font-semibold">{e.label[0]}</div>
          <div className="min-w-0 flex-1">
            <div>{e.label}</div>
            <div className="text-[13px] text-ink-soft">
              <span className="whitespace-nowrap">{getCategoryName(e.category)}</span> · {e.automated && 'automatisée · '}
              {formatDay(e.date)}
            </div>
          </div>
          {/* Fixed-width columns for the tag and the amount, so every row lines up. */}
          <div className="w-[76px] shrink-0">
            <Chip tone={e.reconciled ? 'default' : 'warn'}>{e.reconciled ? 'Pointé' : 'À pointer'}</Chip>
          </div>
          <span className="min-w-20 shrink-0 whitespace-nowrap text-right font-semibold tabular-nums">{formatMoney(e.amount)}</span>
        </Row>
      ))}
      {editable && <EditExpenseDialog expense={editing} onClose={() => setEditing(null)} />}
    </Card>
  )
}
