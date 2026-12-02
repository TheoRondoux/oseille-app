// The list of movements, loaded once when the app starts and reloaded only through refreshExpenses().
// Adding a movement is what calls it (see useCreateExpense). Pages filter the list themselves (account, dates…).
import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react'
import { api } from '../api/n8n'
import type { Expense } from '../types'
import { useRefreshableResource } from './useRefreshableResource'

interface ExpensesContextValue {
  expenses: Expense[]
  isLoading: boolean
  error: Error | null
  refreshExpenses: () => Promise<void>
  // Applies a change to one movement in the loaded list, without reloading it.
  // Ids are only unique within an account, so the movement is found by both.
  patchExpense: (target: Pick<Expense, 'account' | 'id'>, patch: Partial<Expense>) => void
}

const ExpensesContext = createContext<ExpensesContextValue | null>(null)

export function ExpensesProvider({ children }: { children: ReactNode }) {
  const { data, setData, isLoading, error, refresh } = useRefreshableResource<Expense[]>(() => api.getExpenses(), [])

  const patchExpense = useCallback(
    (target: Pick<Expense, 'account' | 'id'>, patch: Partial<Expense>) =>
      setData((previous) =>
        previous.map((e) => (e.account === target.account && e.id === target.id ? { ...e, ...patch } : e)),
      ),
    [setData],
  )

  const value = useMemo(
    () => ({ expenses: data, isLoading, error, refreshExpenses: refresh, patchExpense }),
    [data, isLoading, error, refresh, patchExpense],
  )

  return <ExpensesContext.Provider value={value}>{children}</ExpensesContext.Provider>
}

export function useExpenses(): ExpensesContextValue {
  const context = useContext(ExpensesContext)
  if (!context) throw new Error('useExpenses doit être utilisé dans un ExpensesProvider')
  return context
}
