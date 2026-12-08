export type AccountId = 'main' | 'savings'

export interface Account {
  id: AccountId
  name: string
  balance: number
}

// A category is identified by its raw label in the sheet, emoji included (e.g. "🔎Divers").
export type CategoryId = string

export interface Category {
  id: CategoryId
  name: string // label without the emoji, e.g. "Divers"
  emoji: string // may be empty
  color: string
}

export interface NewCategory {
  name: string
  emoji?: string // optional
}

export interface Expense {
  id: number
  date: string // ISO yyyy-mm-dd
  label: string
  category: CategoryId | null // null = automatic selection, not chosen by the user
  account: AccountId
  subAccount: string | null // savings book, e.g. "Livret A"; null on the main account
  amount: number // negative = expense
  reconciled: boolean // matches the bank statement
  automated: boolean // created by an n8n workflow
}

export type NewExpense = Omit<Expense, 'id'>

// Result of the automation's last run; null if the API gives none (e.g. never run).
export type AutomationStatus = 'success' | 'error'

// An n8n automation: it can only be read and switched on or off from the app.
export interface Automation {
  id: number
  name: string // technical name, e.g. "monthly-expenses"
  label: string // display name
  description: string
  enabled: boolean
  status: AutomationStatus | null
  createdAt: string // ISO date-time
  updatedAt: string // ISO date-time
}
