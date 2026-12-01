import { Link } from 'react-router-dom'
import Card from '../../../components/ui/Card'
import Chip from '../../../components/ui/Chip'
import { CATEGORY_BY_ID } from '../../../constants/categories'
import type { Expense } from '../../../types'
import { formatDay, formatEur } from '../../../utils/format'

interface Props {
  expenses: Expense[]
}

export default function ExpenseList({ expenses }: Props) {
  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Dernières dépenses</h2>
        <Link className="text-ink-soft" to="/accounts">
          Tout voir
        </Link>
      </div>
      {expenses.map((e) => (
        <div key={e.id} className="flex items-center gap-3 border-t border-mint py-3">
          <div className="grid size-9 shrink-0 place-items-center rounded-full bg-mint font-semibold">{e.label[0]}</div>
          <div>
            <div>{e.label}</div>
            <div className="text-[13px] text-ink-soft">
              {CATEGORY_BY_ID[e.category].name} · {e.automated && 'automatisée · '}
              {formatDay(e.date)}
            </div>
          </div>
          <Chip tone={e.reconciled ? 'default' : 'warn'}>{e.reconciled ? 'Pointé' : 'À pointer'}</Chip>
          <span className="ml-auto whitespace-nowrap font-semibold tabular-nums">{formatEur(e.amount)}</span>
        </div>
      ))}
    </Card>
  )
}
