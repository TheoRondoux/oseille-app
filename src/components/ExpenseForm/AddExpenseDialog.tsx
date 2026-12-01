import type { AccountId } from '../../types'
import ResponsiveDialog from '../ui/ResponsiveDialog'
import ExpenseForm from './ExpenseForm'

interface Props {
  open: boolean
  onClose: () => void
  defaultAccount: AccountId
}

// "Add expense" flow: bottom sheet on mobile, modal on desktop.
export default function AddExpenseDialog({ open, onClose, defaultAccount }: Props) {
  return (
    <ResponsiveDialog open={open} title="Nouveau mouvement" onClose={onClose}>
      <ExpenseForm defaultAccount={defaultAccount} onSuccess={onClose} onCancel={onClose} />
    </ResponsiveDialog>
  )
}
