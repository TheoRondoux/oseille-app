// TanStack Query hooks for mutations and workflows. Accounts and the movements list live in
// src/context: they load once and reload only when a movement is added.
// Components never know whether data comes from mocks or from n8n.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAccounts } from '../context/AccountsContext'
import { useExpenses } from '../context/ExpensesContext'
import type { NewExpense } from '../types'
import { api } from './n8n'

export const queryKeys = {
  workflows: ['workflows'] as const,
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
