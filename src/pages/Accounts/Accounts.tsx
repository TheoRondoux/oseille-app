import { useMemo, useState } from 'react'
import AddExpenseDialog from '../../components/ExpenseForm/AddExpenseDialog'
import EditExpenseDialog from '../../components/ExpenseForm/EditExpenseDialog'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Field, { inputClass } from '../../components/ui/Field'
import Pagination from '../../components/ui/Pagination'
import Stat from '../../components/ui/Stat'
import ToggleGroup from '../../components/ui/ToggleGroup'
import PageHeader from '../../components/PageHeader'
import { canUse } from '../../api'
import { useCategories, useReconcileState, useSetExpenseReconciled } from '../../api/queries'
import { useExpenses } from '../../context/ExpensesContext'
import { useAccounts } from '../../context/AccountsContext'
import { getCategoryName } from '../../constants/categories'
import type { AccountId, CategoryId, Expense } from '../../types'
import { currentMonthIso, formatEur } from '../../utils/format'
import Skeleton from '../../components/ui/Skeleton'
import ExpenseTable, { ExpenseTableSkeleton } from './components/ExpenseTable'

type Filter = 'all' | 'toReconcile' | 'reconciled'

// Value of the category filter for movements without a category (automatic selection).
const NO_CATEGORY = '__none__'

const PAGE_SIZES = [10, 20, 50, 100]
const DEFAULT_PAGE_SIZE = 20

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'Toutes' },
  { value: 'toReconcile', label: 'À pointer' },
  { value: 'reconciled', label: 'Pointées' },
]

// Lowercase without accents, so "cheque" finds "Chèques".
function normalizeText(value: string): string {
  return value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
}

export default function Accounts() {
  const [accountId, setAccountId] = useState<AccountId>('main')
  const [filter, setFilter] = useState<Filter>('all')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)
  const [search, setSearch] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<CategoryId | typeof NO_CATEGORY | ''>('')
  const [addOpen, setAddOpen] = useState(false)
  const [editing, setEditing] = useState<Expense | null>(null)

  const { data: categories = [] } = useCategories()
  const { accounts, isLoading: accountsLoading } = useAccounts()
  const { expenses: allExpenses, isLoading } = useExpenses()
  const expenses = useMemo(() => allExpenses.filter((e) => e.account === accountId), [allExpenses, accountId])
  const setReconciled = useSetExpenseReconciled()
  const reconcile = useReconcileState()
  const failedExpense =
    reconcile.lastError && allExpenses.find((e) => e.account === 'main' && e.id === reconcile.lastError?.id)

  const account = accounts.find((a) => a.id === accountId)
  // Savings have no categories and no reconciliation: those columns, stats and filters are main-only.
  const isMain = accountId === 'main'
  const thisMonth = currentMonthIso()
  const spentThisMonth = expenses
    .filter((e) => e.amount < 0 && e.date.startsWith(thisMonth))
    .reduce((sum, e) => sum + Math.abs(e.amount), 0)
  const toReconcileCount = expenses.filter((e) => !e.reconciled).length

  const visibleExpenses = useMemo(() => {
    const query = normalizeText(search)
    const amountQuery = query.replace(',', '.')
    return expenses.filter((e) => {
      if (filter === 'toReconcile' && e.reconciled) return false
      if (filter === 'reconciled' && !e.reconciled) return false
      if (from && e.date < from) return false
      if (to && e.date > to) return false
      if (isMain && categoryFilter === NO_CATEGORY && e.category !== null) return false
      if (isMain && categoryFilter && categoryFilter !== NO_CATEGORY && e.category !== categoryFilter) return false
      if (!query) return true
      const abs = Math.abs(e.amount)
      return (
        normalizeText(e.label).includes(query) ||
        String(abs).includes(amountQuery) ||
        abs.toFixed(2).includes(amountQuery)
      )
    })
  }, [expenses, filter, search, from, to, categoryFilter, isMain])

  // Changing the account or the filter starts again from the first page.
  // The reconciliation filter only exists on the main account: switching account clears it.
  const changeAccount = (id: AccountId) => {
    setAccountId(id)
    setFilter('all')
    setPage(1)
  }
  const changeFilter = (value: Filter) => {
    setFilter(value)
    setPage(1)
  }

  const changeSearch = (value: string) => {
    setSearch(value)
    setPage(1)
  }
  const changeFrom = (value: string) => {
    setFrom(value)
    setPage(1)
  }
  const changeTo = (value: string) => {
    setTo(value)
    setPage(1)
  }
  const changeCategory = (value: string) => {
    setCategoryFilter(value)
    setPage(1)
  }
  const hasSearchFilters = search !== '' || from !== '' || to !== '' || (isMain && categoryFilter !== '')
  const resetSearchFilters = () => {
    setSearch('')
    setFrom('')
    setTo('')
    setCategoryFilter('')
    setPage(1)
  }

  const changePageSize = (size: number) => {
    setPageSize(size)
    setPage(1)
  }

  const pageCount = Math.max(1, Math.ceil(visibleExpenses.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const pageExpenses = visibleExpenses.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  const handleToggleReconciled = (expense: Expense) =>
    setReconciled.mutate({ id: expense.id, reconciled: !expense.reconciled })

  return (
    <>
      <PageHeader
        title="Comptes"
        actions={
          <div className="flex flex-wrap items-center gap-3">
            {accountsLoading ? (
              <Skeleton className="h-10 w-56 rounded-xl" />
            ) : (
              <ToggleGroup
                label="Choisir le compte"
                options={accounts.map((a) => ({ value: a.id, label: a.name }))}
                value={accountId}
                onChange={changeAccount}
              />
            )}
            <Button onClick={() => setAddOpen(true)}>Ajouter un mouvement</Button>
          </div>
        }
      />

      <Card className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-6">
          <Stat label="Solde" value={account ? formatEur(account.balance) : '—'} loading={accountsLoading} />
          <Stat label="Dépensé ce mois" value={formatEur(spentThisMonth)} loading={isLoading} />
          {isMain && <Stat label="À pointer" value={toReconcileCount} loading={isLoading} />}
        </div>
        {isMain && <ToggleGroup variant="pill" label="Filtrer" options={FILTERS} value={filter} onChange={changeFilter} />}
        <div className="flex w-full flex-wrap items-end gap-3 border-t border-line pt-4">
          <div className="w-full sm:min-w-48 sm:w-auto sm:flex-1">
            <Field label="Recherche">
              <input
                className={inputClass}
                type="search"
                placeholder="Libellé ou montant"
                value={search}
                onChange={(e) => changeSearch(e.target.value)}
              />
            </Field>
          </div>
          {isMain && (
            <div className="w-full sm:w-auto">
              <Field label="Catégorie">
                <select className={inputClass} value={categoryFilter} onChange={(e) => changeCategory(e.target.value)}>
                  <option value="">Toutes</option>
                  <option value={NO_CATEGORY}>Sans catégorie</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {getCategoryName(c.id)}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          )}
          <div className="grid w-full grid-cols-2 gap-3 sm:flex sm:w-auto">
            <div className="min-w-0 overflow-hidden sm:overflow-visible">
              <Field label="Du">
                <input className={`${inputClass} min-w-0 appearance-none`} type="date" value={from} max={to || undefined} onChange={(e) => changeFrom(e.target.value)} />
              </Field>
            </div>
            <div className="min-w-0 overflow-hidden sm:overflow-visible">
              <Field label="Au">
                <input className={`${inputClass} min-w-0 appearance-none`} type="date" value={to} min={from || undefined} onChange={(e) => changeTo(e.target.value)} />
              </Field>
            </div>
          </div>
          {hasSearchFilters && (
            <Button variant="ghost" className="max-sm:w-full" onClick={resetSearchFilters}>
              Effacer
            </Button>
          )}
        </div>
      </Card>

      <section>
        {isLoading ? (
          <ExpenseTableSkeleton rows={pageSize} />
        ) : (
          <>
            {isMain && reconcile.lastError && (
              <p role="alert" className="mb-3 text-[13px] text-err-ink">
                Le pointage {failedExpense ? `de « ${failedExpense.label} » ` : ''}a échoué : {reconcile.lastError.message}
              </p>
            )}
            <ExpenseTable
              expenses={pageExpenses}
              onToggleReconciled={canUse('reconcileSpending') ? handleToggleReconciled : undefined}
              onEdit={canUse('updateSpending') ? setEditing : undefined}
              reconcilingIds={reconcile.pending}
              failedIds={reconcile.failed}
              showCategory={isMain}
              showSubAccount={!isMain}
              reconcilable={isMain}
              emptyMessage={
                hasSearchFilters || filter !== 'all'
                  ? 'Aucun mouvement ne correspond à vos filtres.'
                  : 'Aucun mouvement pour le moment.'
              }
            />
            <Pagination
              page={currentPage}
              pageCount={pageCount}
              onPageChange={setPage}
              pageSize={pageSize}
              pageSizes={PAGE_SIZES}
              onPageSizeChange={changePageSize}
            />
          </>
        )}
      </section>

      <AddExpenseDialog open={addOpen} onClose={() => setAddOpen(false)} defaultAccount={accountId} />
      <EditExpenseDialog expense={editing} onClose={() => setEditing(null)} />
    </>
  )
}
