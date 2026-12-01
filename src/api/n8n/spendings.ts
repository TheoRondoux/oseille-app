// GET and POST /spendings: the movements of the sheet.
// TODO: no account filter, no update endpoint yet (see index.ts for what still uses the mock).
import type { AccountId, Expense, NewExpense } from '../../types'
import { request } from './client'
import { type SpendingLine, toExpense } from './spendingMappers'

interface SpendingsResponse {
  lines: SpendingLine[]
}

export async function fetchSpendings(account?: AccountId): Promise<Expense[]> {
  const data = await request<SpendingsResponse>('/spendings')
  return data.lines.map(toExpense).filter((expense) => !account || expense.account === account)
}

// The endpoint only takes label, amount and type: account, date, category and reconciled are not stored yet.
export async function postSpending(input: NewExpense): Promise<Expense> {
  const response = await request<{ id?: number }>('/spendings', {
    method: 'POST',
    body: JSON.stringify({
      libelle: input.label,
      amount: String(Math.abs(input.amount)),
      type: input.amount < 0 ? 'DEBIT' : 'CREDIT',
    }),
  })
  return { ...input, id: response.id ?? Date.now() }
}
