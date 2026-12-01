import { useMemo, useState } from 'react'
import AddExpenseDialog from '../../components/ExpenseForm/AddExpenseDialog'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Stat from '../../components/ui/Stat'
import ToggleGroup from '../../components/ui/ToggleGroup'
import PageHeader from '../../components/PageHeader'
import { useAccounts, useExpenses, useSetExpenseReconciled } from '../../api/queries'
import type { AccountId, Expense } from '../../types'
import { formatEur } from '../../utils/format'
import ExpenseTable from './components/ExpenseTable'

type Filter = 'all' | 'toReconcile' | 'reconciled'

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'Toutes' },
  { value: 'toReconcile', label: 'À pointer' },
  { value: 'reconciled', label: 'Pointées' },
]

export default function Accounts() {
  const [accountId, setAccountId] = useState<AccountId>('main')
  const [filter, setFilter] = useState<Filter>('all')
  const [addOpen, setAddOpen] = useState(false)

  const { data: accounts = [] } = useAccounts()
  const { data: expenses = [], isLoading } = useExpenses(accountId)
  const setReconciled = useSetExpenseReconciled()

  const account = accounts.find((a) => a.id === accountId)
  const spentThisMonth = expenses.filter((e) => e.amount < 0).reduce((sum, e) => sum + Math.abs(e.amount), 0)
  const toReconcileCount = expenses.filter((e) => !e.reconciled).length

  const visibleExpenses = useMemo(() => {
    if (filter === 'toReconcile') return expenses.filter((e) => !e.reconciled)
    if (filter === 'reconciled') return expenses.filter((e) => e.reconciled)
    return expenses
  }, [expenses, filter])

  const handleToggleReconciled = (expense: Expense) =>
    setReconciled.mutate({ id: expense.id, reconciled: !expense.reconciled })

  return (
    <>
      <PageHeader
        title="Comptes"
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <ToggleGroup
              label="Choisir le compte"
              options={accounts.map((a) => ({ value: a.id, label: a.name }))}
              value={accountId}
              onChange={setAccountId}
            />
            <Button onClick={() => setAddOpen(true)}>Ajouter un mouvement</Button>
          </div>
        }
      />

      <Card className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-6">
          <Stat label="Solde" value={account ? formatEur(account.balance) : '—'} />
          <Stat label="Dépensé ce mois" value={formatEur(spentThisMonth)} />
          <Stat label="À pointer" value={toReconcileCount} />
        </div>
        <ToggleGroup variant="pill" label="Filtrer" options={FILTERS} value={filter} onChange={setFilter} />
      </Card>

      <section>
        {isLoading ? (
          <Card>Chargement…</Card>
        ) : (
          <ExpenseTable expenses={visibleExpenses} onToggleReconciled={handleToggleReconciled} />
        )}
      </section>

      <AddExpenseDialog open={addOpen} onClose={() => setAddOpen(false)} defaultAccount={accountId} />
    </>
  )
}
