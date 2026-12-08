// Demo mode: fictitious data kept in memory for the session, so the app can be tried without an API.
import { ACCOUNTS } from '../constants/accounts'
import { toCategory } from '../constants/categories'
import type { AccountId, Automation, Expense, NewCategory, NewExpense } from '../types'
import type { Api } from './types'

const latency = (ms = 350) => new Promise<void>((resolve) => setTimeout(resolve, ms))
const clone = <T>(value: T): T => structuredClone(value)

const OPENING_BALANCE: Record<AccountId, number> = { main: 3500, savings: 5800 }

let categories = ['🏠Logement', '🍽️Alimentation', '🚗Voiture', '📺Abonnement', '🎬Loisirs', '🔎Divers']

// Dates relative to today, so the home page always has recent movements to chart.
function daysAgo(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() - days)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

const line = (
  id: number,
  days: number,
  label: string,
  amount: number,
  category: string | null,
  reconciled = true,
): Expense => ({ id, date: daysAgo(days), label, category, account: 'main', subAccount: null, amount, reconciled, automated: false })

let expenses: Expense[] = [
  line(1, 0, 'Boulangerie', -4.2, '🍽️Alimentation', false),
  line(2, 1, 'Netflix', -13.49, '📺Abonnement', false),
  line(3, 2, 'Total énergies', -62.1, '🚗Voiture', false),
  line(4, 3, 'Carrefour', -74.3, '🍽️Alimentation'),
  line(5, 5, 'Cinéma', -23, '🎬Loisirs'),
  line(6, 8, 'Loyer', -820, '🏠Logement'),
  line(7, 9, 'Salaire', 2100, null),
  line(8, 12, 'Pharmacie', -18.6, '🔎Divers'),
  line(9, 15, 'Marché', -31.8, '🍽️Alimentation'),
  { id: 1, date: daysAgo(9), label: 'Virement mensuel', category: null, account: 'savings', subAccount: 'Livret A', amount: 200, reconciled: true, automated: true },
  { id: 2, date: daysAgo(40), label: 'Virement mensuel', category: null, account: 'savings', subAccount: 'Livret A', amount: 200, reconciled: true, automated: true },
  { id: 3, date: daysAgo(60), label: 'Placement', category: null, account: 'savings', subAccount: 'LDDS', amount: 500, reconciled: true, automated: false },
]

let automations: Automation[] = [
  {
    id: 1,
    name: 'monthly-expenses',
    label: 'Dépenses mensuelles',
    description: 'Ajoute automatiquement les dépenses récurrentes (loyer, abonnements).',
    enabled: true,
    status: 'success',
    createdAt: '2026-10-02T08:15:00.000Z',
    updatedAt: '2026-12-01T06:00:12.000Z',
  },
  {
    id: 2,
    name: 'monthly-savings',
    label: 'Épargne mensuelle',
    description: 'Vire 200 € sur le Livret A chaque début de mois.',
    enabled: false,
    status: null,
    createdAt: '2026-10-02T08:15:00.000Z',
    updatedAt: '2026-10-02T08:15:00.000Z',
  },
]

export const mockApi: Api = {
  async getAccounts() {
    await latency()
    return ACCOUNTS.map((account) => ({
      ...account,
      balance: expenses.filter((e) => e.account === account.id).reduce((sum, e) => sum + e.amount, OPENING_BALANCE[account.id]),
    }))
  },

  async getExpenses(account?: AccountId) {
    await latency()
    return clone(expenses.filter((e) => !account || e.account === account))
  },

  async createExpense(input: NewExpense) {
    await latency()
    const id = Math.max(0, ...expenses.filter((e) => e.account === input.account).map((e) => e.id)) + 1
    const created: Expense = { ...input, id }
    expenses = [created, ...expenses]
    return clone(created)
  },

  async updateExpense(expense: Expense) {
    await latency()
    const same = (e: Expense) => e.account === expense.account && e.id === expense.id
    const { label, amount, category, date, subAccount } = expense
    expenses = expenses.map((e) => (same(e) ? { ...e, label, amount, category, date, subAccount } : e))
    return clone(expenses.find(same) ?? expense)
  },

  async setExpenseReconciled(id: number, reconciled: boolean) {
    await latency(200)
    expenses = expenses.map((e) => (e.account === 'main' && e.id === id ? { ...e, reconciled } : e))
    return reconciled
  },

  async getCategories() {
    await latency()
    return categories.map(toCategory)
  },

  async createCategory({ name, emoji }: NewCategory) {
    await latency(200)
    categories = [...categories, `${emoji ?? ''}${name}`]
  },

  async getAutomations() {
    await latency()
    return clone(automations)
  },

  async setAutomationEnabled(id: number, enabled: boolean) {
    await latency(200)
    automations = automations.map((a) => (a.id === id ? { ...a, enabled } : a))
  },
}
