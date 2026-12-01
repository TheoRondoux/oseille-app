import { useDismiss } from '../../hooks/useDismiss'
import { DialogHeader, type DialogProps } from './dialog'

// Desktop dialog: centred over a dimmed backdrop.
export default function Modal({ open, title, onClose, children }: DialogProps) {
  useDismiss(open, onClose)

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-nav/50 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div role="dialog" aria-modal="true" aria-label={title} className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
        <DialogHeader title={title} onClose={onClose} />
        {children}
      </div>
    </div>
  )
}
