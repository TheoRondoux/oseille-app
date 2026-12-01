// Real API calls to the n8n webhooks, same surface as mock.ts.
// The browser only calls /api on its own domain: nginx forwards to n8n and adds the Basic auth header,
// so no credentials ever reach the front.
// Endpoints that do not exist yet are still served by the mock; each one is marked TODO.
import { config } from '../config'
import type { Account, AccountId, CategoryId, Expense, NewExpense, Workflow } from '../types'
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

// One line of GET /spendings, as the n8n workflow returns it.
interface SpendingLine {
  date: string // French long date, e.g. "1 février 2027"
  libelle: string
  category: string // may carry an emoji, e.g. "🔎Divers"
  debit: number
  credit: number
  checked: boolean // matches the bank statement
}

interface SpendingsResponse {
  lines: SpendingLine[]
}

const MONTHS: Record<string, string> = {
  janvier: '01',
  fevrier: '02',
  mars: '03',
  avril: '04',
  mai: '05',
  juin: '06',
  juillet: '07',
  aout: '08',
  septembre: '09',
  octobre: '10',
  novembre: '11',
  decembre: '12',
}

const CATEGORY_BY_LABEL: Record<string, CategoryId> = {
  logement: 'housing',
  alimentation: 'food',
  transport: 'transport',
  loisirs: 'leisure',
  divers: 'other',
}

// "1 février 2027" or "1er février 2027" -> "2027-02-01"
function parseFrenchDate(raw: string): string {
  const normalized = raw.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
  const match = normalized.match(/^(\d{1,2})(?:er)?\s+([a-z]+)\s+(\d{4})$/)
  const month = match ? MONTHS[match[2]] : undefined
  if (!match || !month) throw new Error(`Date non reconnue : ${raw}`)
  return `${match[3]}-${month}-${match[1].padStart(2, '0')}`
}

// "🔎Divers" -> "other". Unknown labels fall back to "other" so they still show up in the app.
function parseCategory(raw: string): CategoryId {
  const label = raw.replace(/[^\p{L}\s]/gu, '').normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase()
  return CATEGORY_BY_LABEL[label] ?? 'other'
}

// The API has no account and no id per line: every line is treated as the main account, and its
// position in the list is used as id. Both are temporary, until the endpoint returns them.
function toExpense(line: SpendingLine, index: number): Expense {
  return {
    id: index + 1,
    date: parseFrenchDate(line.date),
    label: line.libelle,
    category: parseCategory(line.category),
    account: 'main',
    amount: line.credit - line.debit,
    reconciled: line.checked,
    automated: false,
  }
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

  async getExpenses(account?: AccountId): Promise<Expense[]> {
    const data = await request<SpendingsResponse>('/spendings')
    return data.lines.map(toExpense).filter((expense) => !account || expense.account === account)
  },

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
