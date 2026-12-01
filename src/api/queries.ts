// TanStack Query hooks for mutations, categories and automations. Accounts and the movements list live in
// src/context: they load once and reload only when a movement is added.
// Components never know whether data comes from mocks or from n8n.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAccounts } from '../context/AccountsContext'
import { useExpenses } from '../context/ExpensesContext'
import type { Automation, NewExpense } from '../types'
import { api } from './n8n'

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

export function useSetExpenseReconciled() {
  const { patchExpense } = useExpenses()
  return useMutation({
    mutationFn: ({ id, reconciled }: { id: number; reconciled: boolean }) => api.updateExpense(id, { reconciled }),
    onSuccess: (_updated, { id, reconciled }) => patchExpense(id, { reconciled }),
  })
}

// The categories only change in the sheet: loaded once per session.
export function useCategories() {
  return useQuery({ queryKey: queryKeys.categories, queryFn: () => api.getCategories(), staleTime: Infinity })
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
