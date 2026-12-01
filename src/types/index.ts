export type AccountId = 'main' | 'savings'

export interface Account {
  id: AccountId
  name: string
  balance: number
}

export type CategoryId = 'housing' | 'food' | 'transport' | 'leisure' | 'other'

export interface Category {
  id: CategoryId
  name: string
  color: string
}

export interface Expense {
  id: number
  date: string // ISO yyyy-mm-dd
  label: string
  category: CategoryId | null // null = automatic selection, not chosen by the user
  account: AccountId
  amount: number // negative = expense
  reconciled: boolean // matches the bank statement
  automated: boolean // created by an n8n workflow
}

export type NewExpense = Omit<Expense, 'id'>

export type WorkflowStatus = 'ok' | 'error' | 'paused'

export interface Workflow {
  id: string
  name: string
  description: string
  active: boolean
  trigger: string
  lastRun: string
  status: WorkflowStatus
}
