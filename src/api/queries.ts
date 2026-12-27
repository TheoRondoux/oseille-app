// TanStack Query hooks for mutations, categories and automations. Accounts and the movements list live in
// src/context: they load once and reload only when a movement is added or edited.
// Components never know whether data comes from the demo or from the user's API.
import { useMutation, useMutationState, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAccounts } from '../context/AccountsContext'
import { useExpenses } from '../context/ExpensesContext'
import type { Automation, Expense, NewCategory, NewExpense } from '../types'
import { ADJUSTMENT_LABEL } from '../utils/bankGap'
import { localIso } from '../utils/format'
import { api } from '.'

export const queryKeys = {
  categories: ['categories'] as const,
  automations: ['automations'] as const,
}

// Adding a movement changes both the list and the balance: it is the one place that reloads them.
export function useCreateExpense() {
  const { refreshAccounts } = useAccounts()
  const { refreshExpenses } = useExpenses()
  return useMutation({
    mutationFn: (input: NewExpense) => api.createExpense(input),
    onSuccess: () => Promise.all([refreshExpenses(), refreshAccounts()]),
  })
}

// Editing a movement can change its amount, so the balance is reloaded too.
export function useUpdateExpense() {
  const { refreshAccounts } = useAccounts()
  const { refreshExpenses } = useExpenses()
  return useMutation({
    mutationFn: (expense: Expense) => api.updateExpense(expense),
    onSuccess: () => Promise.all([refreshExpenses(), refreshAccounts()]),
  })
}

// Closes the gap with the bank with one line on the main account. The line must be reconciled to count in the
// gap, and adding never stores that state: it takes a second call.
export function useAdjustBankGap() {
  const { refreshAccounts } = useAccounts()
  const { refreshExpenses } = useExpenses()
  return useMutation({
    mutationFn: async (amount: number) => {
      const created = await api.createExpense({
        date: localIso(new Date()),
        label: ADJUSTMENT_LABEL,
        category: null,
        account: 'main',
        subAccount: null,
        amount,
        reconciled: false,
        automated: false,
      })
      try {
        await api.setExpenseReconciled(created.id, true)
      } catch (e) {
        const reason = e instanceof Error ? ` (${e.message})` : ''
        throw new Error(`La ligne d’ajustement a été créée mais n’a pas pu être pointée${reason}.`)
      }
    },
    // Also after a failure: the line may exist by then.
    onSettled: () => Promise.all([refreshExpenses(), refreshAccounts()]),
  })
}

const setReconciledKey = ['setExpenseReconciled'] as const

export function useSetExpenseReconciled() {
  const { patchExpense } = useExpenses()
  return useMutation({
    mutationKey: setReconciledKey,
    mutationFn: ({ id, reconciled }: { id: number; reconciled: boolean }) => api.setExpenseReconciled(id, reconciled),
    // Only the main account can be reconciled (see api.setExpenseReconciled).
    onSuccess: (reconciled, { id }) => patchExpense({ account: 'main', id }, { reconciled }),
  })
}

export interface ReconcileState {
  pending: Set<number> // movements whose reconciled state is being saved
  failed: Map<number, string> // movements whose last attempt failed, with the error message
  lastError: { id: number; message: string } | null // most recent failure, for a page-level alert
}

// Only the latest attempt of each movement counts: a success after a failure clears it.
export function useReconcileState(): ReconcileState {
  const attempts = useMutationState({
    filters: { mutationKey: setReconciledKey },
    select: (mutation) => ({
      id: (mutation.state.variables as { id: number }).id,
      status: mutation.state.status,
      message: mutation.state.error?.message ?? '',
      submittedAt: mutation.state.submittedAt,
    }),
  })
  const latest = new Map<number, (typeof attempts)[number]>()
  for (const attempt of [...attempts].sort((a, b) => a.submittedAt - b.submittedAt)) latest.set(attempt.id, attempt)

  const pending = new Set<number>()
  const failed = new Map<number, string>()
  let lastError: ReconcileState['lastError'] = null
  for (const attempt of [...latest.values()].sort((a, b) => a.submittedAt - b.submittedAt)) {
    if (attempt.status === 'pending') pending.add(attempt.id)
    if (attempt.status === 'error') {
      failed.set(attempt.id, attempt.message)
      lastError = { id: attempt.id, message: attempt.message }
    }
  }
  return { pending, failed, lastError }
}

// The categories only change in the sheet: loaded once per session.
export function useCategories() {
  return useQuery({ queryKey: queryKeys.categories, queryFn: () => api.getCategories(), staleTime: Infinity })
}

// The new category only exists on the backend: the list is reloaded once it is saved.
export function useCreateCategory() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: NewCategory) => api.createCategory(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.categories }),
  })
}

export function useAutomations() {
  return useQuery({ queryKey: queryKeys.automations, queryFn: () => api.getAutomations() })
}

// The switch flips at once; it goes back if the request fails, and the list is reloaded either way.
export function useSetAutomationEnabled() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, enabled }: { id: number; enabled: boolean }) => api.setAutomationEnabled(id, enabled),
    onMutate: async ({ id, enabled }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.automations })
      const previous = queryClient.getQueryData<Automation[]>(queryKeys.automations)
      queryClient.setQueryData<Automation[]>(queryKeys.automations, (list) =>
        list?.map((a) => (a.id === id ? { ...a, enabled } : a)),
      )
      return { previous }
    },
    onError: (_error, _input, context) => queryClient.setQueryData(queryKeys.automations, context?.previous),
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.automations }),
  })
}
