import { useMemo, useState } from 'react'
import AddExpenseDialog from '../../../components/ExpenseForm/AddExpenseDialog'
import Button from '../../../components/ui/Button'
import Card from '../../../components/ui/Card'
import ToggleGroup from '../../../components/ui/ToggleGroup'
import { inputClass } from '../../../components/ui/Field'
import PageHeader from '../../../components/PageHeader'
import { useExpenses } from '../../../context/ExpensesContext'
import { useAccounts } from '../../../context/AccountsContext'
import { asOfLabel, formatDay, formatMoney, formatToday, greeting, latestDate, localIso } from '../../../utils/format'
import { useCategoryBreakdown } from '../useCategoryBreakdown'
import BankGapCard from './BankGapCard'
import CategoryLegend from './CategoryLegend'
import DonutChart from './DonutChart'
import ExpenseList from './ExpenseList'
import KpiCard from './KpiCard'

const PERIODS = ['7 jours', '30 jours', 'Ce mois', 'Cette année'] as const
type Period = (typeof PERIODS)[number]

// Date range [from, to] (ISO, local time) covered by a period shortcut.
// The rolling periods end today; "Ce mois" covers the whole month, first to last day.
function periodRange(period: Period): { from: string; to: string } {
  const today = new Date()
  if (period === 'Ce mois') {
    const first = new Date(today.getFullYear(), today.getMonth(), 1)
    const last = new Date(today.getFullYear(), today.getMonth() + 1, 0)
    return { from: localIso(first), to: localIso(last) }
  }
  const start = new Date(today)
  if (period === '7 jours') start.setDate(today.getDate() - 6)
  else if (period === '30 jours') start.setDate(today.getDate() - 29)
  else start.setMonth(0, 1)
  return { from: localIso(start), to: localIso(today) }
}

export default function DesktopHome() {
  // A shortcut fills the range; editing a date by hand makes it a custom range (period = null).
  const [period, setPeriod] = useState<Period | null>('30 jours')
  const [range, setRange] = useState(() => periodRange('30 jours'))
  const [addOpen, setAddOpen] = useState(false)
  const { accounts, isLoading: accountsLoading } = useAccounts()
  const { expenses: allExpenses, isLoading: expensesLoading } = useExpenses()
  // The dashboard is about day-to-day spending: savings movements stay on the Comptes page.
  const expenses = useMemo(() => allExpenses.filter((e) => e.account === 'main'), [allExpenses])
  const { from, to } = range

  const selectPeriod = (next: Period) => {
    setPeriod(next)
    setRange(periodRange(next))
  }
  const setDate = (key: 'from' | 'to', value: string) => {
    if (!value) return // cleared field: keep the previous date
    setPeriod(null)
    setRange((previous) => ({ ...previous, [key]: value }))
  }
  const breakdown = useCategoryBreakdown(expenses, from, to)
  const breakdownLoading = expensesLoading || breakdown.isLoading

  const mainAccount = accounts.find((a) => a.id === 'main')
  const savingsAccount = accounts.find((a) => a.id === 'savings')
  // Balances are as of the most recent movement, per account (and overall for the total).
  const latestMain = latestDate(allExpenses.filter((e) => e.account === 'main'))
  const latestSavings = latestDate(allExpenses.filter((e) => e.account === 'savings'))
  const latestTotal = [latestMain, latestSavings].filter(Boolean).sort().pop() ?? null
  const toReconcileCount = expenses.filter((e) => !e.reconciled).length

  return (
    <>
      <PageHeader
        eyebrow={formatToday()}
        title={greeting()}
        actions={<Button onClick={() => setAddOpen(true)}>Ajouter un mouvement</Button>}
      />

      <Card className="flex flex-wrap items-center justify-between gap-3">
        <ToggleGroup
          variant="pill"
          label="Raccourcis de période"
          options={PERIODS.map((p) => ({ value: p, label: p }))}
          value={period}
          onChange={selectPeriod}
        />
        <div className="flex items-center gap-2 text-[13px] font-medium text-ink">
          <label className="flex items-center gap-2">
            Du
            <input
              className={`${inputClass} w-auto py-1.5 text-sm`}
              type="date"
              value={from}
              max={to}
              onChange={(e) => setDate('from', e.target.value)}
            />
          </label>
          <label className="flex items-center gap-2">
            au
            <input
              className={`${inputClass} w-auto py-1.5 text-sm`}
              type="date"
              value={to}
              min={from}
              onChange={(e) => setDate('to', e.target.value)}
            />
          </label>
        </div>
      </Card>

      {/* Next to the 232px sidebar, three cards only fit from lg up: below, they stack. */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <KpiCard
          label={asOfLabel('Compte principal', latestMain)}
          value={mainAccount ? formatMoney(mainAccount.balance) : '—'}
          note={toReconcileCount > 0 ? `${toReconcileCount} mouvements à pointer` : undefined}
          noteTone="warn"
          loading={accountsLoading}
        />
        <KpiCard
          label={asOfLabel('Épargne', latestSavings)}
          value={savingsAccount ? formatMoney(savingsAccount.balance) : '—'}
          loading={accountsLoading}
        />
        <KpiCard
          label={asOfLabel('Solde total', latestTotal)}
          value={mainAccount && savingsAccount ? formatMoney(mainAccount.balance + savingsAccount.balance) : '—'}
          note="Dernier pointage : 28 nov."
          noteTone="muted"
          loading={accountsLoading}
        />
      </section>

      {/* The donut is 280px wide: list and chart sit side by side only from xl up. */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-4">
          <BankGapCard />
          <ExpenseList expenses={expenses.slice(0, 5)} loading={expensesLoading} />
        </div>

        <Card>
          <h2 className="mb-3 text-lg font-semibold">Répartition du {formatDay(from)} au {formatDay(to)}</h2>
          <DonutChart parts={breakdown.parts} total={breakdown.total} size={280} loading={breakdownLoading} />
          {(breakdownLoading || breakdown.total > 0) && (
            <CategoryLegend parts={breakdown.parts} total={breakdown.total} loading={breakdownLoading} />
          )}
        </Card>
      </section>

      <AddExpenseDialog open={addOpen} onClose={() => setAddOpen(false)} defaultAccount="main" />
    </>
  )
}
