// Mocks des appels API. Les données vivent en mémoire pendant la session ;
// on remplacera ces fonctions par les vrais appels aux webhooks n8n plus tard.
import type { Account, AccountId, Expense, NewExpense, Workflow } from '../types'

const latency = (ms = 350) => new Promise<void>((resolve) => setTimeout(resolve, ms))
const clone = <T>(value: T): T => structuredClone(value)

let accounts: Account[] = [
  { id: 'principal', name: 'Compte principal', balance: 2480.35 },
  { id: 'epargne', name: 'Épargne', balance: 6120.0 },
]

let expenses: Expense[] = [
  { id: 1, date: '2026-12-01', label: 'Loyer', category: 'logement', account: 'principal', amount: -820.0, reconciled: true, automated: false },
  { id: 2, date: '2026-11-30', label: 'Carrefour', category: 'alimentation', account: 'principal', amount: -74.3, reconciled: true, automated: false },
  { id: 3, date: '2026-11-29', label: 'Total énergies', category: 'transport', account: 'principal', amount: -62.1, reconciled: false, automated: false },
  { id: 4, date: '2026-11-28', label: 'Netflix', category: 'loisirs', account: 'principal', amount: -13.49, reconciled: false, automated: true },
  { id: 5, date: '2026-11-27', label: 'Boulangerie', category: 'alimentation', account: 'principal', amount: -4.2, reconciled: true, automated: false },
]

let workflows: Workflow[] = [
  { id: 'monthly', name: 'Dépenses mensuelles', description: 'Ajoute automatiquement les dépenses récurrentes.', active: true, trigger: 'Le 1er de chaque mois, 06:00', lastRun: '1 déc. 2026 · 4 dépenses ajoutées', status: 'ok' },
  { id: 'reminder', name: 'Rappel des dépenses à pointer', description: 'Notifie les dépenses non pointées dans la banque.', active: true, trigger: 'Chaque dimanche, 18:00', lastRun: '30 nov. 2026 · 3 dépenses signalées', status: 'ok' },
  { id: 'backup', name: 'Sauvegarde du Google Sheet', description: 'Copie quotidienne de la feuille de comptes.', active: true, trigger: 'Tous les jours, 02:00', lastRun: '1 déc. 2026 · Erreur de quota', status: 'error' },
  { id: 'lowbalance', name: 'Alerte de solde bas', description: 'Prévient si le compte principal passe sous le seuil.', active: false, trigger: 'Seuil : 200,00 €', lastRun: 'Jamais', status: 'paused' },
]

export const mockApi = {
  async getAccounts(): Promise<Account[]> {
    await latency()
    return clone(accounts)
  },

  async getExpenses(account?: AccountId): Promise<Expense[]> {
    await latency()
    return clone(expenses.filter((e) => !account || e.account === account))
  },

  async createExpense(input: NewExpense): Promise<Expense> {
    await latency()
    const created: Expense = { ...input, id: Math.max(0, ...expenses.map((e) => e.id)) + 1 }
    expenses = [created, ...expenses]
    return clone(created)
  },

  async updateExpense(id: number, patch: Partial<NewExpense>): Promise<Expense> {
    await latency(200)
    const index = expenses.findIndex((e) => e.id === id)
    if (index === -1) throw new Error(`Dépense ${id} introuvable`)
    expenses[index] = { ...expenses[index], ...patch }
    return clone(expenses[index])
  },

  async getWorkflows(): Promise<Workflow[]> {
    await latency()
    return clone(workflows)
  },

  async setWorkflowActive(id: string, active: boolean): Promise<Workflow> {
    await latency(200)
    const index = workflows.findIndex((w) => w.id === id)
    if (index === -1) throw new Error(`Workflow ${id} introuvable`)
    workflows[index] = { ...workflows[index], active }
    return clone(workflows[index])
  },
}
