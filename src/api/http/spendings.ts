// The movements: "Lister les mouvements", "Ajouter un mouvement", "Pointer un mouvement" and
// "Modifier un mouvement" (by default GET, POST, PATCH and PUT /spendings). Listing and adding take the account; reconciliation only
// exists on the main account.
import type { AccountId, Expense, NewExpense } from '../../types'
import type { ApiConfig } from '../apiConfig'
import { request } from './client'
import { type SpendingLine, toExpense } from './spendingMappers'

interface SpendingsResponse {
  lines: SpendingLine[]
}

export async function fetchSpendings(account: AccountId, config?: ApiConfig): Promise<Expense[]> {
  const data = await request<SpendingsResponse | null>('listSpendings', { params: { account } }, config)
  if (!Array.isArray(data?.lines)) throw new Error('Champ « lines » introuvable dans la réponse')
  return data.lines.map((line, index) => toExpense(line, index, account))
}

// The amount is sent as a JSON number rounded to the cent, never a string: a sheet in a French locale reads a
// string such as "12.3" as a date (12 March). Reconciled is not stored yet. On the main account, a null category lets the backend pick one from the label;
// on savings, the book (subAccount) is required and there is no category.
export async function postSpending(input: NewExpense): Promise<Expense> {
  const response = await request<{ id?: number } | null>('createSpending', {
    body: {
      libelle: input.label,
      amount: Math.round(Math.abs(input.amount) * 100) / 100,
      type: input.amount < 0 ? 'DEBIT' : 'CREDIT',
      date: input.date,
      account: input.account,
      ...(input.account === 'savings' ? { subAccount: input.subAccount } : { category: input.category }),
    },
  })
  return { ...input, id: response?.id ?? Date.now() }
}

// Rewrites a movement in place: same fields as when adding it, plus its id. The account cannot change (the id
// is only unique within its account), and the category is required on the main account: there is no automatic
// choice when editing. The reconciled state is left as it is.
export async function putSpending(expense: Expense): Promise<Expense> {
  await request<unknown>('updateSpending', {
    params: { id: expense.id },
    body: {
      id: expense.id,
      libelle: expense.label,
      amount: Math.round(Math.abs(expense.amount) * 100) / 100,
      type: expense.amount < 0 ? 'DEBIT' : 'CREDIT',
      date: expense.date,
      account: expense.account,
      ...(expense.account === 'savings' ? { subAccount: expense.subAccount } : { category: expense.category }),
    },
  })
  return expense
}

// Marks a movement as matching (or not) the bank statement.
export async function patchSpendingChecked(id: number, checked: boolean): Promise<boolean> {
  const response = await request<{ checked: boolean }>('reconcileSpending', {
    params: { id },
    body: { id, checked },
  })
  return response.checked
}
