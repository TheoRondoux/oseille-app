import { IconLoader2 } from '@tabler/icons-react'
import Card from '../../../components/ui/Card'
import Checkbox from '../../../components/ui/Checkbox'
import Chip from '../../../components/ui/Chip'
import Skeleton from '../../../components/ui/Skeleton'
import CategoryColumnFilter, { type CategoryFilter } from './CategoryColumnFilter'
import { getCategoryName } from '../../../constants/categories'
import type { Expense } from '../../../types'
import { formatDay, formatMoney } from '../../../utils/format'

interface Props {
  expenses: Expense[]
  onToggleReconciled?: (expense: Expense) => void // absent: the state is shown but cannot be changed
  onEdit?: (expense: Expense) => void // clicking a row (or its label) opens it for editing
  reconcilingIds?: Set<number> // rows whose reconciled state is being saved
  failedIds?: Map<number, string> // rows whose last save failed, with the error message
  showCategory?: boolean // false for an account without categories (savings)
  showSubAccount?: boolean // true for savings: shows the book of each line (Livret A…)
  reconcilable?: boolean // false for an account without reconciliation (savings)
  categoryFilter?: CategoryFilter // adds a multi-select filter to the category column header
  emptyMessage?: string
}

const HEAD = 'border-b border-line px-2 py-2 text-left text-[13px] font-medium text-ink-soft'
const NO_IDS = new Set<number>()
const NO_FAILURES = new Map<number, string>()

export default function ExpenseTable({
  expenses,
  onToggleReconciled,
  onEdit,
  reconcilingIds = NO_IDS,
  failedIds = NO_FAILURES,
  showCategory = true,
  showSubAccount = false,
  reconcilable = true,
  categoryFilter,
  emptyMessage = 'Aucun mouvement pour le moment.',
}: Props) {
  const columnCount = 3 + (showCategory ? 1 : 0) + (showSubAccount ? 1 : 0) + (reconcilable ? 1 : 0)
  return (
    <Card className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            <th className={HEAD}>Date</th>
            <th className={HEAD}>Libellé</th>
            {showSubAccount && <th className={HEAD}>Livret</th>}
            {showCategory && (
              <th className={HEAD}>
                <span className="inline-flex items-center gap-1">
                  Catégorie
                  {categoryFilter && <CategoryColumnFilter {...categoryFilter} />}
                </span>
              </th>
            )}
            <th className={`${HEAD} text-right`}>Montant</th>
            {reconcilable && <th className={HEAD}>Dans ma banque</th>}
          </tr>
        </thead>
        <tbody>
          {expenses.length === 0 && (
            <tr>
              <td colSpan={columnCount} className="px-2 py-10 text-center text-ink-soft">
                {emptyMessage}
              </td>
            </tr>
          )}
          {expenses.map((e) => (
            <tr
              key={e.id}
              className={`border-b border-mint ${onEdit ? 'cursor-pointer hover:bg-mint/40' : ''}`}
              onClick={onEdit && (() => onEdit(e))}
            >
              <td className="whitespace-nowrap px-2 py-3">{formatDay(e.date)}</td>
              <td className="px-2 py-3">
                {/* The row is clickable with the mouse; the label is the keyboard way in. */}
                {onEdit ? (
                  <button
                    type="button"
                    className="text-left hover:underline focus-visible:underline"
                    aria-label={`Modifier « ${e.label} »`}
                    onClick={(event) => {
                      event.stopPropagation()
                      onEdit(e)
                    }}
                  >
                    {e.label}
                  </button>
                ) : (
                  e.label
                )}
              </td>
              {showSubAccount && <td className="whitespace-nowrap px-2 py-3 text-ink-soft">{e.subAccount ?? '—'}</td>}
              {showCategory && (
                <td className="whitespace-nowrap px-2 py-3 text-ink-soft">
                  {getCategoryName(e.category)}
                  {e.automated && ' · auto'}
                </td>
              )}
              <td className="whitespace-nowrap px-2 py-3 text-right font-semibold tabular-nums">{formatMoney(e.amount)}</td>
              {reconcilable && (
              // Ticking the box must not open the movement.
              <td className="px-2 py-3" onClick={(event) => event.stopPropagation()}>
                {reconcilingIds.has(e.id) ? (
                  <Checkbox checked={!e.reconciled} onChange={() => {}} disabled aria-label={`${e.label} pointé`}>
                    <Chip tone="muted">
                      <span className="inline-flex items-center gap-1" role="status">
                        <IconLoader2 size={12} className="animate-spin" aria-hidden />
                        {e.reconciled ? 'Dépointage…' : 'Pointage…'}
                      </span>
                    </Chip>
                  </Checkbox>
                ) : !onToggleReconciled ? (
                  <Chip tone={e.reconciled ? 'default' : 'warn'}>{e.reconciled ? 'Pointé' : 'À pointer'}</Chip>
                ) : (
                  <Checkbox checked={e.reconciled} onChange={() => onToggleReconciled(e)} aria-label={`${e.label} pointé`}>
                    {failedIds.has(e.id) ? (
                      <span title={failedIds.get(e.id)}>
                        <Chip tone="error">Échec du pointage</Chip>
                      </span>
                    ) : (
                      <Chip tone={e.reconciled ? 'default' : 'warn'}>{e.reconciled ? 'Pointé' : 'À pointer'}</Chip>
                    )}
                  </Checkbox>
                )}
              </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  )
}

// Same columns as the table, with placeholder rows while the movements load.
export function ExpenseTableSkeleton({ rows = 10 }: { rows?: number }) {
  return (
    <Card className="overflow-x-auto" aria-busy="true">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            <th className={HEAD}>Date</th>
            <th className={HEAD}>Libellé</th>
            <th className={HEAD}>Catégorie</th>
            <th className={`${HEAD} text-right`}>Montant</th>
            <th className={HEAD}>Dans ma banque</th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }, (_, i) => (
            <tr key={i} className="border-b border-mint">
              <td className="px-2 py-3"><Skeleton className="h-4 w-14" /></td>
              <td className="px-2 py-3"><Skeleton className="h-4 w-40" /></td>
              <td className="px-2 py-3"><Skeleton className="h-4 w-24" /></td>
              <td className="px-2 py-3"><Skeleton className="ml-auto h-4 w-16" /></td>
              <td className="px-2 py-3"><Skeleton className="h-5 w-24 rounded-full" /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  )
}
