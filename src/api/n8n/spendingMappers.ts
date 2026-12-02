// Conversion helpers between the GET /spendings format and the app's Expense model.
import type { AccountId, CategoryId, Expense } from '../../types'

// One line of GET /spendings, as the n8n workflow returns it.
export interface SpendingLine {
  id?: number // stable id from the sheet; position is used only if it is missing
  date: string // ISO "2027-02-01"
  libelle: string
  category: string | null // may carry an emoji, e.g. "🔎Divers"
  debit: number
  credit: number
  checked: boolean // matches the bank statement
  subAccount?: string | null // savings only: the book of the line, e.g. "Livret A"
}

// Only ISO "yyyy-mm-dd" is accepted: any other form is a backend bug worth surfacing.
export function parseSpendingDate(raw: string): string {
  const date = raw.trim()
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`Date non reconnue : ${raw}`)
  return date
}

// The raw label is the category id (same format as GET /categories). An empty cell means no category.
export function parseCategory(raw: string | null | undefined): CategoryId | null {
  const label = raw?.trim()
  return label ? label : null
}

// Each account is fetched on its own (GET /spendings?account=…), so the account comes from the request.
// Ids are only unique within one account: an Expense is identified by its account and its id.
export function toExpense(line: SpendingLine, index: number, account: AccountId): Expense {
  return {
    id: line.id ?? index + 1,
    date: parseSpendingDate(line.date),
    label: line.libelle,
    category: parseCategory(line.category),
    account,
    subAccount: line.subAccount?.trim() || null,
    amount: line.credit - line.debit,
    reconciled: line.checked,
    automated: false,
  }
}
