// Conversion helpers between the GET /spendings format and the app's Expense model.
import type { CategoryId, Expense } from '../../types'

// One line of GET /spendings, as the n8n workflow returns it.
export interface SpendingLine {
  id?: number // stable id from the sheet; position is used only if it is missing
  date: string // French long date, e.g. "1 février 2027"
  libelle: string
  category: string // may carry an emoji, e.g. "🔎Divers"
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

const CATEGORY_BY_LABEL: Record<string, CategoryId> = {
  logement: 'housing',
  alimentation: 'food',
  transport: 'transport',
  loisirs: 'leisure',
  divers: 'other',
}

// "1 février 2027" or "1er février 2027" -> "2027-02-01"
export function parseFrenchDate(raw: string): string {
  const normalized = raw.normalize('NFD').replace(COMBINING_MARKS, '').toLowerCase().trim()
  const match = normalized.match(/^(\d{1,2})(?:er)?\s+([a-z]+)\s+(\d{4})$/)
  const month = match ? MONTHS[match[2]] : undefined
  if (!match || !month) throw new Error(`Date non reconnue : ${raw}`)
  return `${match[3]}-${month}-${match[1].padStart(2, '0')}`
}

// "🔎Divers" -> "other". Unknown labels fall back to "other" so they still show up in the app.
export function parseCategory(raw: string): CategoryId {
  const label = raw.replace(/[^\p{L}\s]/gu, '').normalize('NFD').replace(COMBINING_MARKS, '').trim().toLowerCase()
  return CATEGORY_BY_LABEL[label] ?? 'other'
}

// The API has no account per line yet: every line is treated as the main account (temporary).
export function toExpense(line: SpendingLine, index: number): Expense {
  return {
    id: line.id ?? index + 1,
    date: parseFrenchDate(line.date),
    label: line.libelle,
    category: parseCategory(line.category),
    account: 'main',
    amount: line.credit - line.debit,
    reconciled: line.checked,
    automated: false,
  }
}
