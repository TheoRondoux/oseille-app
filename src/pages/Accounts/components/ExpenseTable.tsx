import Card from '../../../components/ui/Card'
import Checkbox from '../../../components/ui/Checkbox'
import Chip from '../../../components/ui/Chip'
import { CATEGORY_BY_ID } from '../../../constants/categories'
import type { Expense } from '../../../types'
import { formatDay, formatEur } from '../../../utils/format'

interface Props {
  expenses: Expense[]
  onToggleReconciled: (expense: Expense) => void
}

const HEAD = 'border-b border-line px-2 py-2 text-left text-[13px] font-medium text-ink-soft'

export default function ExpenseTable({ expenses, onToggleReconciled }: Props) {
  return (
    <Card className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            <th className={HEAD}>Date</th>
            <th className={HEAD}>Libellé</th>
            <th className={HEAD}>Catégorie</th>
            <th className={HEAD}>Dans ma banque</th>
            <th className={`${HEAD} text-right`}>Montant</th>
          </tr>
        </thead>
        <tbody>
          {expenses.map((e) => (
            <tr key={e.id} className="border-b border-mint">
              <td className="px-2 py-3">{formatDay(e.date)}</td>
              <td className="px-2 py-3">{e.label}</td>
              <td className="px-2 py-3 text-ink-soft">
                {CATEGORY_BY_ID[e.category].name}
                {e.automated && ' · auto'}
              </td>
              <td className="px-2 py-3">
                <Checkbox checked={e.reconciled} onChange={() => onToggleReconciled(e)} aria-label={`${e.label} pointé`}>
                  <Chip tone={e.reconciled ? 'default' : 'warn'}>{e.reconciled ? 'Pointé' : 'À pointer'}</Chip>
                </Checkbox>
              </td>
              <td className="whitespace-nowrap px-2 py-3 text-right font-semibold tabular-nums">{formatEur(e.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  )
}
