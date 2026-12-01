import { useMemo } from 'react'
import { useCategories } from '../../api/queries'
import { FALLBACK_CATEGORY_COLOR, getCategoryName } from '../../constants/categories'
import type { Expense } from '../../types'

const UNCATEGORIZED = 'Sans catégorie'

// Spending per category (negative amounts only) between two ISO dates, both included.
// Only categories with spending are returned, largest first. Colors come from the sheet's category list:
// a label missing from it (or an empty one) is shown in gray.
export function useCategoryBreakdown(expenses: Expense[], from: string, to: string) {
  const { data: categories = [], isLoading } = useCategories()

  return useMemo(() => {
    const totals = new Map<string | null, number>()
    for (const e of expenses) {
      if (e.date < from || e.date > to || e.amount >= 0) continue
      totals.set(e.category, (totals.get(e.category) ?? 0) + Math.abs(e.amount))
    }
    const colorById = new Map(categories.map((c) => [c.id, c.color]))
    const total = [...totals.values()].reduce((sum, v) => sum + v, 0)
    const parts = [...totals.entries()]
      .map(([id, value]) => ({
        id: id ?? UNCATEGORIZED,
        name: id === null ? UNCATEGORIZED : getCategoryName(id),
        color: (id !== null && colorById.get(id)) || FALLBACK_CATEGORY_COLOR,
        value,
      }))
      .sort((a, b) => b.value - a.value)
    return { total, parts, isLoading }
  }, [expenses, from, to, categories, isLoading])
}
