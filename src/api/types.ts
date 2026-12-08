import type { Account, AccountId, Automation, Category, Expense, NewCategory, NewExpense } from '../types'

// What the app needs from a backend. Implemented by the user's API (http/) and by the demo data (mock.ts).
export interface Api {
  getAccounts(): Promise<Account[]>
  getExpenses(account?: AccountId): Promise<Expense[]> // every account when none is given
  createExpense(input: NewExpense): Promise<Expense>
  updateExpense(expense: Expense): Promise<Expense> // same account and id; the reconciled state is kept
  setExpenseReconciled(id: number, reconciled: boolean): Promise<boolean> // main account only
  getCategories(): Promise<Category[]>
  createCategory(input: NewCategory): Promise<void>
  getAutomations(): Promise<Automation[]>
  setAutomationEnabled(id: number, enabled: boolean): Promise<void>
}
