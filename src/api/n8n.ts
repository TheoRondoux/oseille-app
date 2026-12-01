// Real API calls to the n8n webhooks, same surface as mock.ts.
// The browser only calls /api on its own domain: nginx forwards to n8n and adds the Basic auth header,
// so no credentials ever reach the front.
// Endpoints that do not exist yet are still served by the mock; each one is marked TODO.
import { config } from '../config'
import type { Account, AccountId, Expense, NewExpense, Workflow } from '../types'
import { mockApi } from './mock'

const API_BASE = config.apiBaseUrl || '/api'

interface BalanceResponse {
  status?: string
  body?: { balance: number }
  balance?: number
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  })
  const data = await response.json().catch(() => null)
  if (!response.ok) throw new Error(data?.message ?? `Erreur ${response.status}`)
  return data as T
}

// The balance endpoint wraps its payload in { status, body }: unwrap it when present.
function readBalance(data: BalanceResponse): number {
  const balance = data.body?.balance ?? data.balance
  if (typeof balance !== 'number') throw new Error('Solde introuvable dans la réponse')
  return balance
}

export const api = {
  async getAccounts(): Promise<Account[]> {
    const accounts = await mockApi.getAccounts()
    // TODO: the savings balance has no endpoint yet, it stays on the mock.
    const mainBalance = await request<BalanceResponse>('/balance')
    return accounts.map((account) => (account.id === 'main' ? { ...account, balance: readBalance(mainBalance) } : account))
  },

  // TODO: no list endpoint yet, movements come from the mock.
  getExpenses: (account?: AccountId): Promise<Expense[]> => mockApi.getExpenses(account),

  async createExpense(input: NewExpense): Promise<Expense> {
    // The endpoint only takes label, amount and type: account, date, category and reconciled are not stored yet.
    const response = await request<{ id?: number }>('/spendings', {
      method: 'POST',
      body: JSON.stringify({
        libelle: input.label,
        amount: String(Math.abs(input.amount)),
        type: input.amount < 0 ? 'DEBIT' : 'CREDIT',
      }),
    })
    return { ...input, id: response.id ?? Date.now() }
  },

  // TODO: no update endpoint yet, reconciliation stays on the mock.
  updateExpense: (id: number, patch: Partial<NewExpense>): Promise<Expense> => mockApi.updateExpense(id, patch),

  // TODO: no workflow endpoints yet, workflows stay on the mock.
  getWorkflows: (): Promise<Workflow[]> => mockApi.getWorkflows(),
  setWorkflowActive: (id: string, active: boolean): Promise<Workflow> => mockApi.setWorkflowActive(id, active),
}
