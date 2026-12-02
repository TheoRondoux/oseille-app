// GET, POST and PATCH /spendings: the movements of the sheet.
// GET takes the account; POST and PATCH only work on the main account so far.
import type { AccountId, Expense, NewExpense } from '../../types'
import { request } from './client'
import { type SpendingLine, toExpense } from './spendingMappers'

interface SpendingsResponse {
  lines: SpendingLine[]
}

export async function fetchSpendings(account: AccountId): Promise<Expense[]> {
  const data = await request<SpendingsResponse>(`/spendings?account=${account}`)
  return data.lines.map((line, index) => toExpense(line, index, account))
}

// Account and reconciled are not stored yet. A null category lets the backend pick one from the label.
export async function postSpending(input: NewExpense): Promise<Expense> {
  const response = await request<{ id?: number }>('/spendings', {
    method: 'POST',
    body: JSON.stringify({
      libelle: input.label,
      amount: String(Math.abs(input.amount)),
      type: input.amount < 0 ? 'DEBIT' : 'CREDIT',
      date: input.date,
      category: input.category,
    }),
  })
  return { ...input, id: response.id ?? Date.now() }
}

// PATCH /spendings: marks a movement as matching (or not) the bank statement.
export async function patchSpendingChecked(id: number, checked: boolean): Promise<boolean> {
  const response = await request<{ checked: boolean }>('/spendings', {
    method: 'PATCH',
    body: JSON.stringify({ id, checked }),
  })
  return response.checked
}
