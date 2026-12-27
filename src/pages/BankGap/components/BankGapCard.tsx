import { useEffect, useState } from 'react'
import { canUse } from '../../../api'
import { useAdjustBankGap } from '../../../api/queries'
import Button from '../../../components/ui/Button'
import Card from '../../../components/ui/Card'
import Field, { inputClass } from '../../../components/ui/Field'
import { useAccounts } from '../../../context/AccountsContext'
import { useExpenses } from '../../../context/ExpensesContext'
import {
  ADJUSTMENT_LABEL,
  adjustmentAmount,
  computeBankGap,
  parseAmount,
  type BankGap,
  type BankGapStatus,
} from '../../../utils/bankGap'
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

const STATUS_STYLES: Record<BankGapStatus, string> = {
  upToDate: 'bg-tint text-ink',
  surplus: 'bg-warn-bg text-warn-ink',
  missing: 'bg-err-bg text-err-ink',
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

// Adds the line that closes the gap, after a confirmation: a movement cannot be deleted from the app.
function AdjustAction({ gap }: { gap: BankGap }) {
  const { expenses } = useExpenses()
  const adjust = useAdjustBankGap()
  const [confirming, setConfirming] = useState(false)
  const amount = adjustmentAmount(gap)
  // Until it is reconciled, an adjustment does not reduce the gap: adding another one would count it twice.
  const isAwaitingReconciliation = expenses.some(
    (e) => e.account === 'main' && !e.reconciled && e.label === ADJUSTMENT_LABEL,
  )

  const confirm = () => adjust.mutate(amount, { onSettled: () => setConfirming(false) })

  return (
    <div className="flex flex-col gap-2">
      {adjust.error && (
        <p role="alert" className="text-[13px] text-err-ink">
          {adjust.error.message}
        </p>
      )}
      {adjust.isPending ? (
        <Button className="self-start max-sm:w-full" disabled>
          Ajustement…
        </Button>
      ) : isAwaitingReconciliation ? (
        <p className="text-[13px] text-ink-soft">
          Une ligne « {ADJUSTMENT_LABEL} » n’est pas pointée : pointe-la dans Comptes avant d’ajuster à nouveau.
        </p>
      ) : confirming ? (
        <>
          <p className="text-[13px]">
            Ajouter une ligne « {ADJUSTMENT_LABEL} » pointée de {amount > 0 && '+'}
            {formatMoney(amount)} sur le compte principal, à la date du jour ?
          </p>
          <div className="flex flex-wrap gap-3">
            <Button className="max-sm:w-full" onClick={confirm}>
              Confirmer
            </Button>
            <Button variant="ghost" className="max-sm:w-full" onClick={() => setConfirming(false)}>
              Annuler
            </Button>
          </div>
        </>
      ) : (
        <Button className="self-start max-sm:w-full" onClick={() => setConfirming(true)}>
          Ajuster les comptes
        </Button>
      )}
    </div>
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
          className={`rounded-xl px-4 py-3 text-[14px] ${STATUS_STYLES[gap.status]}`}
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
      {/* The adjustment has to be reconciled, so it needs that action to be configured. */}
      {gap && gap.status !== 'upToDate' && canUse('reconcileSpending') && <AdjustAction gap={gap} />}
    </Card>
  )
}
