import { useEffect, useState } from 'react'
import Card from '../../../components/ui/Card'
import Field, { inputClass } from '../../../components/ui/Field'
import { useAccounts } from '../../../context/AccountsContext'
import { useExpenses } from '../../../context/ExpensesContext'
import { computeBankGap, parseAmount } from '../../../utils/bankGap'
import { formatMoney } from '../../../utils/format'

const STORAGE_KEY = 'oseille.bankGap'

interface SavedInputs {
  bankBalance: string
  currentOutstanding: string
  nextOutstanding: string
}

// The typed amounts stay on this device; unreadable or missing data gives empty fields.
function readSavedInputs(): SavedInputs {
  const empty = { bankBalance: '', currentOutstanding: '', nextOutstanding: '' }
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
    if (typeof raw !== 'object' || raw === null) return empty
    const source = raw as Record<string, unknown>
    const read = (key: keyof SavedInputs) => (typeof source[key] === 'string' ? (source[key] as string) : '')
    return { bankBalance: read('bankBalance'), currentOutstanding: read('currentOutstanding'), nextOutstanding: read('nextOutstanding') }
  } catch {
    return empty
  }
}

const monthName = new Intl.DateTimeFormat('fr-FR', { month: 'long' })

function MoneyInput({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <input
      className={inputClass}
      type="text"
      inputMode="decimal"
      placeholder="0,00"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  )
}

// Compares the app with the bank: the bank balance minus the card outstanding is what the app should show.
export default function BankGapCard() {
  const { accounts, isLoading: accountsLoading } = useAccounts()
  const { expenses } = useExpenses()
  const appBalance = accounts.find((a) => a.id === 'main')?.balance
  // Movements not reconciled yet (main account only): their opposite is applied to the app balance.
  const unreconciledTotal = expenses.filter((e) => e.account === 'main' && !e.reconciled).reduce((sum, e) => sum + e.amount, 0)

  const [saved] = useState(readSavedInputs)
  const [bankBalance, setBankBalance] = useState(saved.bankBalance)
  const [currentOutstanding, setCurrentOutstanding] = useState(saved.currentOutstanding)
  const [nextOutstanding, setNextOutstanding] = useState(saved.nextOutstanding)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ bankBalance, currentOutstanding, nextOutstanding }))
    } catch {
      // Storage unavailable (private mode, quota): the fields just work without being remembered.
    }
  }, [bankBalance, currentOutstanding, nextOutstanding])

  const now = new Date()
  const currentMonth = monthName.format(now)
  const nextMonth = monthName.format(new Date(now.getFullYear(), now.getMonth() + 1, 1))

  const bank = parseAmount(bankBalance)
  const current = parseAmount(currentOutstanding)
  const next = parseAmount(nextOutstanding)
  const gap =
    bank !== null && current !== null && next !== null && appBalance !== undefined
      ? computeBankGap(appBalance, unreconciledTotal, bank, current, next)
      : null

  if (accountsLoading) return null

  return (
    <Card className="flex flex-col gap-4">
      <div>
        <h2 className="font-display text-lg font-semibold">Écart avec la banque</h2>
        <p className="text-[13px] text-ink-soft">
          Saisissez les chiffres de votre application bancaire pour vérifier que l’app est à jour.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="Solde du compte">
          <MoneyInput value={bankBalance} onChange={setBankBalance} />
        </Field>
        <Field label={`Encours carte ${currentMonth} (mois en cours)`}>
          <MoneyInput value={currentOutstanding} onChange={setCurrentOutstanding} />
        </Field>
        <Field label={`Encours carte ${nextMonth} (mois prochain)`}>
          <MoneyInput value={nextOutstanding} onChange={setNextOutstanding} />
        </Field>
      </div>
      {gap && appBalance !== undefined && (
        <div
          role="status"
          className={`rounded-xl px-4 py-3 text-[14px] ${
            gap.status === 'upToDate' ? 'bg-tint text-ink' : gap.status === 'surplus' ? 'bg-warn-bg text-warn-ink' : 'bg-err-bg text-err-ink'
          }`}
        >
          <div className="font-semibold">
            {gap.status === 'upToDate' && 'L’application est à jour.'}
            {gap.status === 'surplus' && `Trop-plein : l’application affiche ${formatMoney(gap.difference)} de trop.`}
            {gap.status === 'missing' && `Il manque ${formatMoney(gap.difference)} dans l’application.`}
          </div>
          {gap.status !== 'upToDate' && (
            <div className="mt-1 text-[13px]">
              Écart : {formatMoney(gap.status === 'missing' ? -gap.difference : gap.difference)} · Solde attendu{' '}
              {formatMoney(gap.expectedBalance)} (banque − encours) · Solde de l’app {formatMoney(appBalance)}
              {unreconciledTotal !== 0 && (
                <>
                  {' '}
                  · Non pointé {formatMoney(unreconciledTotal)} → solde de l’app corrigé {formatMoney(gap.adjustedAppBalance)}
                </>
              )}
            </div>
          )}
        </div>
      )}
    </Card>
  )
}
