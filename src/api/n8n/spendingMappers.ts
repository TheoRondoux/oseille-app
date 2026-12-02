// Conversion helpers between the GET /spendings format and the app's Expense model.
import type { CategoryId, Expense } from '../../types'

// One line of GET /spendings, as the n8n workflow returns it.
export interface SpendingLine {
  id?: number // stable id from the sheet; position is used only if it is missing
  date: string // ISO "2027-02-01"; the French long form "1 février 2027" is still accepted
  libelle: string
  category: string | null // may carry an emoji, e.g. "🔎Divers"
  debit: number
  credit: number
  checked: boolean // matches the bank statement
}

const COMBINING_MARKS = /[̀-ͯ]/g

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

// "2027-02-01" is kept as is; "1 février 2027" or "1er février 2027" -> "2027-02-01".
// The French form was the first backend's format: it stays accepted so an older workflow still works.
export function parseSpendingDate(raw: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw.trim())) return raw.trim()
  const normalized = raw.normalize('NFD').replace(COMBINING_MARKS, '').toLowerCase().trim()
  const match = normalized.match(/^(\d{1,2})(?:er)?\s+([a-z]+)\s+(\d{4})$/)
  const month = match ? MONTHS[match[2]] : undefined
  if (!match || !month) throw new Error(`Date non reconnue : ${raw}`)
  return `${match[3]}-${month}-${match[1].padStart(2, '0')}`
}

// The raw label is the category id (same format as GET /categories). An empty cell means no category.
export function parseCategory(raw: string | null | undefined): CategoryId | null {
  const label = raw?.trim()
  return label ? label : null
}

// The API has no account per line yet: every line is treated as the main account (temporary).
export function toExpense(line: SpendingLine, index: number): Expense {
  return {
    id: line.id ?? index + 1,
    date: parseSpendingDate(line.date),
    label: line.libelle,
    category: parseCategory(line.category),
    account: 'main',
    amount: line.credit - line.debit,
    reconciled: line.checked,
    automated: false,
  }
}
