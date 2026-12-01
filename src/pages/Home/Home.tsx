import { useMemo, useState } from 'react'
import AddExpenseDialog from '../../components/ExpenseForm/AddExpenseDialog'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import ToggleGroup from '../../components/ui/ToggleGroup'
import PageHeader from '../../components/PageHeader'
import { useAccounts, useExpenses } from '../../api/queries'
import { CATEGORIES } from '../../constants/categories'
import { formatEur } from '../../utils/format'
import CategoryLegend from './components/CategoryLegend'
import DonutChart from './components/DonutChart'
import ExpenseList from './components/ExpenseList'
import KpiCard from './components/KpiCard'

const PERIODS = ['7 jours', '30 jours', 'Ce mois', 'Cette année'] as const
type Period = (typeof PERIODS)[number]

export default function Home() {
  const [period, setPeriod] = useState<Period>('30 jours')
  const [addOpen, setAddOpen] = useState(false)
  const { data: accounts = [] } = useAccounts()
  const { data: expenses = [] } = useExpenses()

  const mainAccount = accounts.find((a) => a.id === 'main')
  const savingsAccount = accounts.find((a) => a.id === 'savings')
  const toReconcileCount = expenses.filter((e) => !e.reconciled).length

  // Total spent per category, for the donut chart and legend.
  const breakdown = useMemo(() => {
    const totals = new Map<string, number>()
    for (const e of expenses) {
      // Expenses not yet classified count as "other" so the chart total stays correct.
      const key = e.category ?? 'other'
      if (e.amount < 0) totals.set(key, (totals.get(key) ?? 0) + Math.abs(e.amount))
    }
    const total = [...totals.values()].reduce((sum, v) => sum + v, 0)
    const parts = CATEGORIES.map((c) => ({ ...c, value: totals.get(c.id) ?? 0 }))
    return { total, parts }
  }, [expenses])

  return (
    <>
      <PageHeader
        eyebrow="1 décembre 2026"
        title="Bonjour"
        actions={<Button onClick={() => setAddOpen(true)}>Ajouter une dépense</Button>}
      />

      <Card className="flex">
        <ToggleGroup
          variant="pill"
          label="Raccourcis de période"
          options={PERIODS.map((p) => ({ value: p, label: p }))}
          value={period}
          onChange={setPeriod}
        />
      </Card>

      <section className="grid grid-cols-3 gap-4 max-md:grid-cols-1">
        <KpiCard
          label="Compte principal · au 1 déc."
          value={mainAccount ? formatEur(mainAccount.balance) : '—'}
          note={toReconcileCount > 0 ? `${toReconcileCount} dépenses à pointer` : undefined}
          noteTone="warn"
        />
        <KpiCard
          label="Épargne · au 1 déc."
          value={savingsAccount ? formatEur(savingsAccount.balance) : '—'}
          note="+150,00 € sur la période"
        />
        <KpiCard
          label="Solde total · au 1 déc."
          value={mainAccount && savingsAccount ? formatEur(mainAccount.balance + savingsAccount.balance) : '—'}
          note="Dernier pointage : 28 nov."
          noteTone="muted"
        />
      </section>

      <section className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-4 max-md:grid-cols-1">
        <ExpenseList expenses={expenses.slice(0, 5)} />

        <Card>
          <h2 className="mb-3 text-lg font-semibold">Répartition du 1 nov. au 1 déc.</h2>
          <DonutChart parts={breakdown.parts} total={breakdown.total} />
          <CategoryLegend parts={breakdown.parts} total={breakdown.total} />
        </Card>
      </section>

      <AddExpenseDialog open={addOpen} onClose={() => setAddOpen(false)} defaultAccount="main" />
    </>
  )
}
