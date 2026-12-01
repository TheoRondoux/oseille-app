import { useMemo, useState } from 'react'
import Card from '../../components/ui/Card'
import Stat from '../../components/ui/Stat'
import ToggleGroup from '../../components/ui/ToggleGroup'
import PageHeader from '../../components/PageHeader'
import { useAccounts, useExpenses, useSetExpenseReconciled } from '../../api/queries'
import type { AccountId, Expense } from '../../types'
import { formatEur } from '../../utils/format'
import ExpenseForm from './components/ExpenseForm'
import ExpenseTable from './components/ExpenseTable'

type Filter = 'all' | 'todo' | 'done'

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'Toutes' },
  { value: 'todo', label: 'À pointer' },
  { value: 'done', label: 'Pointées' },
]

export default function Comptes() {
  const [accountId, setAccountId] = useState<AccountId>('principal')
  const [filter, setFilter] = useState<Filter>('all')

  const { data: accounts = [] } = useAccounts()
  const { data: expenses = [], isLoading } = useExpenses(accountId)
  const toggleReconciled = useSetExpenseReconciled()

  const account = accounts.find((a) => a.id === accountId)
  const spent = expenses.filter((e) => e.amount < 0).reduce((sum, e) => sum + Math.abs(e.amount), 0)
  const toReconcile = expenses.filter((e) => !e.reconciled).length

  const visible = useMemo(() => {
    if (filter === 'todo') return expenses.filter((e) => !e.reconciled)
    if (filter === 'done') return expenses.filter((e) => e.reconciled)
    return expenses
  }, [expenses, filter])

  const handleToggle = (expense: Expense) =>
    toggleReconciled.mutate({ id: expense.id, reconciled: !expense.reconciled })

  return (
    <>
      <PageHeader
        title="Comptes"
        actions={
          <ToggleGroup
            label="Choisir le compte"
            options={accounts.map((a) => ({ value: a.id, label: a.name }))}
            value={accountId}
            onChange={setAccountId}
          />
        }
      />

      <Card className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-6">
          <Stat label="Solde" value={account ? formatEur(account.balance) : '—'} />
          <Stat label="Dépensé ce mois" value={formatEur(spent)} />
          <Stat label="À pointer" value={toReconcile} />
        </div>
        <ToggleGroup variant="pill" label="Filtrer" options={FILTERS} value={filter} onChange={setFilter} />
      </Card>

      <section className="grid grid-cols-[minmax(0,1fr)_340px] items-start gap-4 max-md:grid-cols-1">
        {isLoading ? (
          <Card>Chargement…</Card>
        ) : (
          <ExpenseTable expenses={visible} onToggle={handleToggle} />
        )}

        <Card>
          <h2 className="mb-4 text-lg font-semibold">Nouvelle dépense</h2>
          <ExpenseForm accounts={accounts} defaultAccount={accountId} />
        </Card>
      </section>
    </>
  )
}
