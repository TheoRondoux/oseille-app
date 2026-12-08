import { useDismiss } from '../../hooks/useDismiss'
import { usePresence } from '../../hooks/usePresence'
import { DialogHeader, type DialogProps } from './dialog'

// Desktop dialog: centred over a dimmed backdrop, with fade and scale transitions.
export default function Modal({ open, title, onClose, children }: DialogProps) {
  useDismiss(open, onClose)
  const { mounted, closing } = usePresence(open, 180)

  if (!mounted) return null

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-nav/50 p-4 ${
        closing ? 'animate-overlay-out' : 'animate-overlay-in'
      }`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`w-full max-w-lg rounded-2xl bg-surface p-6 shadow-xl ${closing ? 'animate-modal-out' : 'animate-modal-in'}`}
      >
        <DialogHeader title={title} onClose={onClose} />
        {children}
      </div>
    </div>
  )
}
