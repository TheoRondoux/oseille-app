import { useEffect, useState } from 'react'
import type { Expense } from '../../types'
import ResponsiveDialog from '../ui/ResponsiveDialog'
import ExpenseForm from './ExpenseForm'

interface Props {
  expense: Expense | null // the movement to edit; null closes the dialog
  onClose: () => void
}

// "Edit a movement" flow, opened by clicking a movement: bottom sheet on mobile, modal on desktop.
export default function EditExpenseDialog({ expense, onClose }: Props) {
  // The last movement stays shown while the dialog plays its closing animation.
  const [shown, setShown] = useState(expense)
  useEffect(() => {
    if (expense) setShown(expense)
  }, [expense])

  return (
    <ResponsiveDialog open={expense !== null} title="Modifier le mouvement" onClose={onClose}>
      {/* Keyed by movement, so opening another one starts from its own values. */}
      {shown && (
        <ExpenseForm
          key={`${shown.account}-${shown.id}`}
          defaultAccount={shown.account}
          expense={shown}
          onSuccess={onClose}
          onCancel={onClose}
        />
      )}
    </ResponsiveDialog>
  )
}
