// TanStack Query hooks: the only data entry point for pages and components.
// Components never know whether data comes from mocks or from n8n.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { AccountId, NewExpense } from '../types'
import { api } from './n8n'

export const queryKeys = {
  accounts: ['accounts'] as const,
  expenses: (account?: AccountId) => ['expenses', account ?? 'all'] as const,
  workflows: ['workflows'] as const,
}

export function useAccounts() {
  return useQuery({ queryKey: queryKeys.accounts, queryFn: () => api.getAccounts() })
}

export function useExpenses(account?: AccountId) {
  return useQuery({ queryKey: queryKeys.expenses(account), queryFn: () => api.getExpenses(account) })
}

export function useCreateExpense() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: NewExpense) => api.createExpense(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['expenses'] }),
  })
}

export function useSetExpenseReconciled() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, reconciled }: { id: number; reconciled: boolean }) => api.updateExpense(id, { reconciled }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['expenses'] }),
  })
}

export function useWorkflows() {
  return useQuery({ queryKey: queryKeys.workflows, queryFn: () => api.getWorkflows() })
}

export function useSetWorkflowActive() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) => api.setWorkflowActive(id, active),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.workflows }),
  })
}
