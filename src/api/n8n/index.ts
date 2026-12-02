// Real API surface, same shape as mock.ts. Import from here: queries.ts uses `api`.
// Endpoints that do not exist yet are still served by the mock; each one is marked TODO.
import type { Account, AccountId, Automation, Category, Expense, NewExpense } from '../../types'
import { mockApi } from '../mock'
import { fetchAutomations, postAutomationEnabled } from './automations'
import { fetchMainBalance } from './balance'
import { fetchCategories } from './categories'
import { fetchSpendings, patchSpendingChecked, postSpending } from './spendings'

export const api = {
  async getAccounts(): Promise<Account[]> {
    const accounts = await mockApi.getAccounts()
    const mainBalance = await fetchMainBalance()
    // TODO: the savings balance has no endpoint yet, it is 0 until there is one.
    return accounts.map((account) => ({ ...account, balance: account.id === 'main' ? mainBalance : 0 }))
  },

  getExpenses: (account?: AccountId): Promise<Expense[]> => fetchSpendings(account),

  createExpense: (input: NewExpense): Promise<Expense> => postSpending(input),

  // Resolves with the reconciled state the backend stored.
  setExpenseReconciled: (id: number, reconciled: boolean): Promise<boolean> => patchSpendingChecked(id, reconciled),

  getCategories: (): Promise<Category[]> => fetchCategories(),

  getAutomations: (): Promise<Automation[]> => fetchAutomations(),
  setAutomationEnabled: (id: number, enabled: boolean): Promise<void> => postAutomationEnabled(id, enabled),
}
