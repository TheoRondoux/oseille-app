import { useMemo } from 'react'
import { CATEGORIES } from '../../constants/categories'
import type { Expense } from '../../types'

// Spending per category (negative amounts only) between two ISO dates, both included.
// Unclassified expenses count as "other".
export function useCategoryBreakdown(expenses: Expense[], from: string, to: string) {
  return useMemo(() => {
    const totals = new Map<string, number>()
    for (const e of expenses) {
      if (e.date < from || e.date > to) continue
      const key = e.category ?? 'other'
      if (e.amount < 0) totals.set(key, (totals.get(key) ?? 0) + Math.abs(e.amount))
    }
    const total = [...totals.values()].reduce((sum, v) => sum + v, 0)
    const parts = CATEGORIES.map((c) => ({ ...c, value: totals.get(c.id) ?? 0 }))
    return { total, parts }
  }, [expenses, from, to])
}
