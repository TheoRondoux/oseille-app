// The user's API, reached through the endpoints saved on the setup page.
import { ACCOUNTS } from '../../constants/accounts'
import type { AccountId } from '../../types'
import type { ApiConfig } from '../apiConfig'
import type { EndpointKey } from '../endpoints'
import type { Api } from '../types'
import { fetchAutomations, postAutomationEnabled } from './automations'
import { fetchBalance } from './balance'
import { addCategory, fetchCategories } from './categories'
import { fetchSpendings, patchSpendingChecked, postSpending, putSpending } from './spendings'

export const httpApi: Api = {
  async getAccounts() {
    const balances = await Promise.all(ACCOUNTS.map((account) => fetchBalance(account.id)))
    return ACCOUNTS.map((account, i) => ({ ...account, balance: balances[i] }))
  },

  async getExpenses(account?: AccountId) {
    const accounts: AccountId[] = account ? [account] : ['main', 'savings']
    const lists = await Promise.all(accounts.map((id) => fetchSpendings(id)))
    return lists.flat()
  },

  createExpense: postSpending,
  updateExpense: putSpending,
  setExpenseReconciled: patchSpendingChecked,
  getCategories: () => fetchCategories(),
  createCategory: addCategory,
  getAutomations: () => fetchAutomations(),
  setAutomationEnabled: postAutomationEnabled,
}

// Read-only checks run by the setup page against the config being edited: each one calls the endpoint and
// parses the answer the way the app will, so a wrong response format fails the test too.
// Endpoints that write (add, edit, reconcile, toggle) have none: testing them would change the user's data.
export const endpointTests: Partial<Record<EndpointKey, (config: ApiConfig) => Promise<unknown>>> = {
  listSpendings: (config) => fetchSpendings('main', config),
  balance: (config) => fetchBalance('main', config),
  categories: (config) => fetchCategories(config),
  listAutomations: (config) => fetchAutomations(config),
}
