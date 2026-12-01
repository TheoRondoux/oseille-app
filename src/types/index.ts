export type AccountId = 'principal' | 'epargne'

export interface Account {
  id: AccountId
  name: string
  balance: number
}

export type CategoryId = 'logement' | 'alimentation' | 'transport' | 'loisirs' | 'autres'

export interface Category {
  id: CategoryId
  name: string
  color: string
}

export interface Expense {
  id: number
  date: string // ISO yyyy-mm-dd
  label: string
  category: CategoryId
  account: AccountId
  amount: number // négatif = dépense
  reconciled: boolean
  automated: boolean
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
