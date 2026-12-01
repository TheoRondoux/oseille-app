import { useState } from 'react'
import AddExpenseDialog from '../../../components/ExpenseForm/AddExpenseDialog'
import Card from '../../../components/ui/Card'
import Field, { inputClass } from '../../../components/ui/Field'
import { useAccounts, useExpenses } from '../../../api/queries'
import { formatEur } from '../../../utils/format'
import { useCategoryBreakdown } from '../useCategoryBreakdown'
import DonutChart from './DonutChart'
import ExpenseList from './ExpenseList'

// Mobile home, following the mobile mockup: main account balance only, compact breakdown,
// recent expenses, and a floating button to add an expense.
export default function MobileHome() {
  const [addOpen, setAddOpen] = useState(false)
  const [from, setFrom] = useState('2026-11-01')
  const [to, setTo] = useState('2026-12-01')
  const { data: accounts = [] } = useAccounts()
  const { data: expenses = [] } = useExpenses()
  const breakdown = useCategoryBreakdown(expenses)

  const mainAccount = accounts.find((a) => a.id === 'main')

  return (
    <div className="flex flex-col gap-4">
      <header>
        <div className="text-[13px] text-ink-soft">1 décembre 2026</div>
        <h1 className="font-display text-[28px] font-semibold">Bonjour</h1>
      </header>

      <div className="flex gap-2">
        <div className="flex-1">
          <Field label="Du">
            <input className={`${inputClass} text-sm`} type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </Field>
        </div>
        <div className="flex-1">
          <Field label="Au">
            <input className={`${inputClass} text-sm`} type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </Field>
        </div>
      </div>

      <div className="rounded-[18px] bg-brand p-[18px] text-white">
        <div className="text-[13px] text-[#dcfce7]">Compte principal · au 1 déc.</div>
        <div className="my-1 font-display text-[34px] font-semibold">{mainAccount ? formatEur(mainAccount.balance) : '—'}</div>
      </div>

      <Card className="flex flex-col gap-3">
        <h2 className="text-base font-semibold">Répartition du 1 nov. au 1 déc.</h2>
        <div className="flex items-center gap-3.5">
          <DonutChart parts={breakdown.parts} total={breakdown.total} size={120} />
          <div className="grid flex-1 gap-1.5">
            {breakdown.parts.map((p) => (
              <div key={p.id} className="flex items-center gap-2 text-[13px]">
                <span className="size-2.5 shrink-0 rounded-[3px]" style={{ background: p.color }} />
                {p.name} {breakdown.total ? Math.round((p.value / breakdown.total) * 100) : 0} %
              </div>
            ))}
          </div>
        </div>
      </Card>

      <ExpenseList expenses={expenses.slice(0, 3)} />

      <button
        type="button"
        onClick={() => setAddOpen(true)}
        className="fixed right-5 bottom-[100px] z-20 cursor-pointer rounded-full bg-brand px-5 py-3.5 font-semibold text-white shadow-lg"
      >
        + Dépense
      </button>

      <AddExpenseDialog open={addOpen} onClose={() => setAddOpen(false)} defaultAccount="main" />
    </div>
  )
}
