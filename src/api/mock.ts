// Mocked API calls. Data lives in memory for the session.
// These functions will be replaced by real calls to the n8n webhooks later.
import type { Account, AccountId, Expense, NewExpense } from '../types'

const latency = (ms = 350) => new Promise<void>((resolve) => setTimeout(resolve, ms))
const clone = <T>(value: T): T => structuredClone(value)

let accounts: Account[] = [
  { id: 'main', name: 'Compte principal', balance: 2480.35 },
  { id: 'savings', name: 'Épargne', balance: 6120.0 },
]

let expenses: Expense[] = [
  { id: 1, date: '2026-12-01', label: 'Loyer', category: '🏠Logement', account: 'main', subAccount: null, amount: -820.0, reconciled: true, automated: false },
  { id: 2, date: '2026-11-30', label: 'Carrefour', category: '🍽️Alimentation', account: 'main', subAccount: null, amount: -74.3, reconciled: true, automated: false },
  { id: 3, date: '2026-11-29', label: 'Total énergies', category: '🚗Voiture', account: 'main', subAccount: null, amount: -62.1, reconciled: false, automated: false },
  { id: 4, date: '2026-11-28', label: 'Netflix', category: '📺Abonnement', account: 'main', subAccount: null, amount: -13.49, reconciled: false, automated: true },
  { id: 5, date: '2026-11-27', label: 'Boulangerie', category: '🍽️Alimentation', account: 'main', subAccount: null, amount: -4.2, reconciled: true, automated: false },
]

export const mockApi = {
  async getAccounts(): Promise<Account[]> {
    await latency()
    return clone(accounts)
  },

  async getExpenses(account?: AccountId): Promise<Expense[]> {
    await latency()
    return clone(expenses.filter((e) => !account || e.account === account))
  },

  async createExpense(input: NewExpense): Promise<Expense> {
    await latency()
    const created: Expense = { ...input, id: Math.max(0, ...expenses.map((e) => e.id)) + 1 }
    expenses = [created, ...expenses]
    return clone(created)
  },
}
