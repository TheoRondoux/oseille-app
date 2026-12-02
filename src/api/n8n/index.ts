// Real API surface, same shape as mock.ts. Import from here: queries.ts uses `api`.
// Endpoints that do not exist yet are still served by the mock; each one is marked TODO.
import type { Account, AccountId, Automation, Category, Expense, NewExpense } from '../../types'
import { mockApi } from '../mock'
import { fetchAutomations, postAutomationEnabled } from './automations'
import { fetchBalance } from './balance'
import { fetchCategories } from './categories'
import { fetchSpendings, patchSpendingChecked, postSpending } from './spendings'

export const api = {
  // Account names come from the mock; each balance comes from the API.
  async getAccounts(): Promise<Account[]> {
    const accounts = await mockApi.getAccounts()
    const balances = await Promise.all(accounts.map((account) => fetchBalance(account.id)))
    return accounts.map((account, i) => ({ ...account, balance: balances[i] }))
  },

  // Movements of every account, or of one account when given.
  async getExpenses(account?: AccountId): Promise<Expense[]> {
    const accounts: AccountId[] = account ? [account] : ['main', 'savings']
    const lists = await Promise.all(accounts.map((id) => fetchSpendings(id)))
    return lists.flat()
  },

  createExpense: (input: NewExpense): Promise<Expense> => postSpending(input),

  // Main account only: savings movements have no reconciliation. Resolves with the state the backend stored.
  setExpenseReconciled: (id: number, reconciled: boolean): Promise<boolean> => patchSpendingChecked(id, reconciled),

  getCategories: (): Promise<Category[]> => fetchCategories(),

  getAutomations: (): Promise<Automation[]> => fetchAutomations(),
  setAutomationEnabled: (id: number, enabled: boolean): Promise<void> => postAutomationEnabled(id, enabled),
}
