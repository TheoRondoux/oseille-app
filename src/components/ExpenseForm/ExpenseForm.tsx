import { useMemo, useState, type FormEvent } from 'react'
import Button from '../ui/Button'
import Field, { inputClass } from '../ui/Field'
import ToggleGroup from '../ui/ToggleGroup'
import { useCategories, useCreateExpense, useUpdateExpense } from '../../api/queries'
import { useAccounts } from '../../context/AccountsContext'
import { useExpenses } from '../../context/ExpensesContext'
import { AUTO_CATEGORY_LABEL, getCategoryName } from '../../constants/categories'
import type { AccountId, CategoryId, Expense, NewExpense } from '../../types'
import { todayIso } from '../../utils/format'

// The savings books already used in the sheet (Livret A, LDD…), most used first.
// There is no endpoint listing them: they are read from the savings movements.
function savingsBooks(expenses: Expense[]): string[] {
  const counts = new Map<string, number>()
  for (const e of expenses) {
    if (e.account === 'savings' && e.subAccount) counts.set(e.subAccount, (counts.get(e.subAccount) ?? 0) + 1)
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([name]) => name)
}

interface Props {
  defaultAccount: AccountId
  expense?: Expense // the movement being edited; a new one is added when absent
  onSuccess?: () => void
  onCancel?: () => void
}

// 'auto' means the user did not pick a category: it is saved as null (adding only).
// '' means none is chosen yet (editing a movement that has no category).
type CategoryChoice = CategoryId | 'auto' | ''

// A movement is either a debit (money out) or a credit (money in).
type Direction = 'debit' | 'credit'

interface FormState {
  label: string
  direction: Direction
  amount: string
  category: CategoryChoice
  date: string
  account: AccountId
  subAccount: string // savings book, e.g. "Livret A"; '' until chosen
}

const emptyForm = (account: AccountId): FormState => ({
  label: '',
  direction: 'debit',
  amount: '',
  category: 'auto',
  date: todayIso(),
  account,
  subAccount: '',
})

// The amount is shown the way it is typed: positive, with a decimal comma.
const fromExpense = (expense: Expense): FormState => ({
  label: expense.label,
  direction: expense.amount < 0 ? 'debit' : 'credit',
  amount: String(Math.abs(expense.amount)).replace('.', ','),
  category: expense.category ?? '',
  date: expense.date,
  account: expense.account,
  subAccount: expense.subAccount ?? '',
})

// Keeps the current value in a list of options even when it is no longer offered (an old category or book).
const withCurrent = (options: string[], current: string) =>
  current && !options.includes(current) ? [current, ...options] : options

export default function ExpenseForm({ defaultAccount, expense, onSuccess, onCancel }: Props) {
  const isEditing = expense !== undefined
  const { accounts } = useAccounts()
  const { expenses } = useExpenses()
  const { data: categories = [] } = useCategories()
  const [form, setForm] = useState<FormState>(() => (expense ? fromExpense(expense) : emptyForm(defaultAccount)))
  const [validationError, setValidationError] = useState<string | null>(null)
  const createExpense = useCreateExpense()
  const updateExpense = useUpdateExpense()
  const mutation = isEditing ? updateExpense : createExpense
  const isSavings = form.account === 'savings'
  const subAccounts = useMemo(() => withCurrent(savingsBooks(expenses), expense?.subAccount ?? ''), [expenses, expense])
  const categoryIds = useMemo(
    () => withCurrent(categories.map((c) => c.id), expense?.category ?? ''),
    [categories, expense],
  )

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const amount = Number.parseFloat(form.amount.replace(',', '.'))
    if (!form.label.trim() || Number.isNaN(amount)) {
      setValidationError('Libellé et montant sont requis.')
      return
    }
    if (isSavings && !form.subAccount) {
      setValidationError("Choisis le livret de l'épargne.")
      return
    }
    // The automatic choice only exists when adding: an edited movement keeps an explicit category.
    if (isEditing && !isSavings && !form.category) {
      setValidationError('Choisis une catégorie.')
      return
    }
    if (isEditing && !form.date) {
      setValidationError('Choisis une date.')
      return
    }
    setValidationError(null)

    const fields = {
      label: form.label.trim(),
      // Debits are stored as negative amounts, credits as positive ones.
      amount: form.direction === 'debit' ? -Math.abs(amount) : Math.abs(amount),
      // Savings have no categories; on the main account, null lets the backend pick one.
      category: isSavings || form.category === 'auto' || form.category === '' ? null : form.category,
      date: form.date,
      subAccount: isSavings ? form.subAccount : null,
    }

    if (expense) {
      updateExpense.mutate({ ...expense, ...fields }, { onSuccess: () => onSuccess?.() })
      return
    }

    const payload: NewExpense = {
      ...fields,
      account: form.account,
      // A new movement always starts unreconciled: it is ticked later from the movements table.
      reconciled: false,
      automated: false,
    }
    createExpense.mutate(payload, {
      onSuccess: () => {
        setForm(emptyForm(defaultAccount))
        onSuccess?.()
      },
    })
  }

  const errorMessage = validationError ?? (mutation.error ? mutation.error.message : null)

  return (
    <form className="flex flex-col gap-3.5" onSubmit={handleSubmit}>
      <p className="text-[12px] text-ink-soft">
        Les champs marqués d'un <span className="text-err-ink">*</span> sont obligatoires.
      </p>
      <Field label="Libellé" required>
        <input className={inputClass} type="text" aria-required placeholder="Ex. Pharmacie" value={form.label} onChange={(e) => update('label', e.target.value)} />
      </Field>
      <ToggleGroup
        label="Sens du mouvement"
        value={form.direction}
        onChange={(value) => update('direction', value)}
        options={[
          { value: 'debit', label: 'Débit' },
          { value: 'credit', label: 'Crédit' },
        ]}
      />
      <Field label="Montant" required>
        <input className={inputClass} type="text" inputMode="decimal" aria-required placeholder="0,00 €" value={form.amount} onChange={(e) => update('amount', e.target.value)} />
      </Field>
      {/* A movement cannot move to the other account: its id only exists in its own account. */}
      <Field label="Compte">
        <select className={inputClass} value={form.account} disabled={isEditing} onChange={(e) => update('account', e.target.value as AccountId)}>
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>{a.name}</option>
          ))}
        </select>
      </Field>
      {isSavings ? (
        <Field label="Livret" required>
          <select className={inputClass} aria-required value={form.subAccount} onChange={(e) => update('subAccount', e.target.value)}>
            <option value="" disabled>
              Choisir un livret
            </option>
            {subAccounts.map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
        </Field>
      ) : (
        <Field label="Catégorie" required={isEditing}>
          <select className={inputClass} aria-required={isEditing} value={form.category} onChange={(e) => update('category', e.target.value as CategoryChoice)}>
            {isEditing ? (
              <option value="" disabled>
                Choisir une catégorie
              </option>
            ) : (
              <option value="auto">{AUTO_CATEGORY_LABEL}</option>
            )}
            {categoryIds.map((id) => (
              <option key={id} value={id}>{getCategoryName(id)}</option>
            ))}
          </select>
        </Field>
      )}
      <Field label="Date">
        <input className={`${inputClass} h-11 appearance-none`} type="date" value={form.date} onChange={(e) => update('date', e.target.value)} />
      </Field>

      {errorMessage && <p role="alert" className="text-[13px] text-err-ink">{errorMessage}</p>}

      <Button type="submit" disabled={mutation.isPending}>
        {mutation.isPending ? 'Enregistrement…' : isEditing ? 'Enregistrer les modifications' : 'Enregistrer le mouvement'}
      </Button>
      {onCancel && (
        <Button variant="ghost" onClick={onCancel}>
          Annuler
        </Button>
      )}
    </form>
  )
}
