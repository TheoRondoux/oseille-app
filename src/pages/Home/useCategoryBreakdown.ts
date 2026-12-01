import { useMemo } from 'react'
import { CATEGORIES } from '../../constants/categories'
import type { Expense } from '../../types'

// Spending per category (negative amounts only). Unclassified expenses count as "other".
export function useCategoryBreakdown(expenses: Expense[]) {
  return useMemo(() => {
    const totals = new Map<string, number>()
    for (const e of expenses) {
      const key = e.category ?? 'other'
      if (e.amount < 0) totals.set(key, (totals.get(key) ?? 0) + Math.abs(e.amount))
    }
    const total = [...totals.values()].reduce((sum, v) => sum + v, 0)
    const parts = CATEGORIES.map((c) => ({ ...c, value: totals.get(c.id) ?? 0 }))
    return { total, parts }
  }, [expenses])
}
