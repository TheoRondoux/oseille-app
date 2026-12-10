import { useState } from 'react'
import Card from '../../../components/ui/Card'
import Field, { inputClass } from '../../../components/ui/Field'
import { computeBankGap, parseAmount } from '../../../utils/bankGap'
import { formatMoney } from '../../../utils/format'

interface Props {
  appBalance: number | undefined // main account balance in the app; undefined while loading
  unreconciledTotal: number // sum of the signed amounts of the main account movements not reconciled yet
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
export default function BankGapCard({ appBalance, unreconciledTotal }: Props) {
  const [bankBalance, setBankBalance] = useState('')
  const [currentOutstanding, setCurrentOutstanding] = useState('')
  const [nextOutstanding, setNextOutstanding] = useState('')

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
        </div>
      )}
    </Card>
  )
}
