// Hooks TanStack Query : toute la couche données passe par ici.
// Les pages et composants ne connaissent que ces hooks, jamais la source (mock ou n8n).
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { AccountId, NewExpense } from '../types'
import { mockApi } from './mock'

export const queryKeys = {
  accounts: ['accounts'] as const,
  expenses: (account?: AccountId) => ['expenses', account ?? 'all'] as const,
  workflows: ['workflows'] as const,
}

export function useAccounts() {
  return useQuery({ queryKey: queryKeys.accounts, queryFn: () => mockApi.getAccounts() })
}

export function useExpenses(account?: AccountId) {
  return useQuery({ queryKey: queryKeys.expenses(account), queryFn: () => mockApi.getExpenses(account) })
}

export function useCreateExpense() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: NewExpense) => mockApi.createExpense(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['expenses'] }),
  })
}

export function useSetExpenseReconciled() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, reconciled }: { id: number; reconciled: boolean }) => mockApi.updateExpense(id, { reconciled }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['expenses'] }),
  })
}

export function useWorkflows() {
  return useQuery({ queryKey: queryKeys.workflows, queryFn: () => mockApi.getWorkflows() })
}

export function useSetWorkflowActive() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) => mockApi.setWorkflowActive(id, active),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.workflows }),
  })
}
