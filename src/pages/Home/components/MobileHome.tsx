import { useMemo, useState } from 'react'
import AddExpenseDialog from '../../../components/ExpenseForm/AddExpenseDialog'
import Card from '../../../components/ui/Card'
import Field, { inputClass } from '../../../components/ui/Field'
import Skeleton from '../../../components/ui/Skeleton'
import { useExpenses } from '../../../context/ExpensesContext'
import { useAccounts } from '../../../context/AccountsContext'
import { asOfLabel, formatDay, formatMoney, formatToday, greeting, latestDate, localIso } from '../../../utils/format'
import { useCategoryBreakdown } from '../useCategoryBreakdown'
import BankGapCard from './BankGapCard'
import DonutChart from './DonutChart'
import ExpenseList from './ExpenseList'

// Mobile home, following the mobile mockup: main account balance only, compact breakdown,
// recent expenses, and a floating button to add an expense.
export default function MobileHome() {
  const [addOpen, setAddOpen] = useState(false)
  // Defaults to the whole current month, first to last day (local time).
  const [from, setFrom] = useState(() => {
    const today = new Date()
    return localIso(new Date(today.getFullYear(), today.getMonth(), 1))
  })
  const [to, setTo] = useState(() => {
    const today = new Date()
    return localIso(new Date(today.getFullYear(), today.getMonth() + 1, 0))
  })
  const { accounts, isLoading: accountsLoading } = useAccounts()
  const { expenses: allExpenses, isLoading: expensesLoading } = useExpenses()
  // The home screen is about day-to-day spending: savings movements stay on the Comptes page.
  const expenses = useMemo(() => allExpenses.filter((e) => e.account === 'main'), [allExpenses])
  const breakdown = useCategoryBreakdown(expenses, from, to)
  const breakdownLoading = expensesLoading || breakdown.isLoading

  const mainAccount = accounts.find((a) => a.id === 'main')
  const latestMain = latestDate(expenses)

  return (
    <div className="flex flex-col gap-4">
      <header>
        <div className="text-[13px] text-ink-soft">{formatToday()}</div>
        <h1 className="font-display text-[28px] font-semibold">{greeting()}</h1>
      </header>

      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2">
        <div className="min-w-0 overflow-hidden">
          <Field label="Du">
            <input className={`${inputClass} h-11 w-full min-w-0 appearance-none px-2.5 text-sm`} type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </Field>
        </div>
        <div className="min-w-0 overflow-hidden">
          <Field label="Au">
            <input className={`${inputClass} h-11 w-full min-w-0 appearance-none px-2.5 text-sm`} type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </Field>
        </div>
      </div>

      <div className="rounded-[18px] bg-brand-gradient p-[18px] text-white">
        <div className="text-[13px] text-white">{asOfLabel('Compte principal', latestMain)}</div>
        {accountsLoading ? (
          <div aria-hidden="true" className="my-2.5 h-8 w-40 rounded-md bg-white/30 motion-safe:animate-pulse" />
        ) : (
          <div className="my-1 font-display text-[34px] font-semibold">{mainAccount ? formatMoney(mainAccount.balance) : '—'}</div>
        )}
      </div>

      <Card className="flex flex-col gap-3">
        <h2 className="text-base font-semibold">Répartition du {formatDay(from)} au {formatDay(to)}</h2>
        <div className="flex flex-col items-center gap-4">
          <DonutChart parts={breakdown.parts} total={breakdown.total} size={220} loading={breakdownLoading} />
          <div className="grid w-full gap-1.5">
            {breakdownLoading &&
              [0, 1, 2, 3, 4].map((row) => (
                <div key={row} className="flex items-center gap-2.5 border-t border-mint py-1.5">
                  <Skeleton className="size-3 shrink-0" />
                  <Skeleton className="h-3.5 w-24" />
                  <Skeleton className="ml-auto h-3.5 w-20" />
                </div>
              ))}
            {!breakdownLoading && breakdown.total > 0 && breakdown.parts.map((p) => (
              <div key={p.id} className="flex items-center gap-2.5 border-t border-mint py-1.5 text-[13px]">
                <span className="size-3 shrink-0 rounded" style={{ background: p.color }} />
                {p.name}
                <span className="ml-auto text-ink-soft">{breakdown.total ? Math.round((p.value / breakdown.total) * 100) : 0} %</span>
                <b className="min-w-20 text-right">{formatMoney(p.value)}</b>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <BankGapCard />

      <ExpenseList expenses={expenses.slice(0, 3)} loading={expensesLoading} skeletonRows={3} />

      <button
        type="button"
        onClick={() => setAddOpen(true)}
        className="fixed right-5 bottom-[calc(100px+env(safe-area-inset-bottom))] z-20 cursor-pointer rounded-full bg-brand-gradient px-5 py-3.5 font-semibold text-white shadow-lg"
      >
        + Mouvement
      </button>

      <AddExpenseDialog open={addOpen} onClose={() => setAddOpen(false)} defaultAccount="main" />
    </div>
  )
}
