import { useDismiss } from '../../hooks/useDismiss'
import { usePresence } from '../../hooks/usePresence'
import { DialogHeader, type DialogProps } from './dialog'

// Mobile dialog: a panel sliding up from the bottom of the screen, above the bottom navigation.
export default function BottomSheet({ open, title, onClose, children }: DialogProps) {
  useDismiss(open, onClose)
  const { mounted, closing } = usePresence(open, 200)

  if (!mounted) return null

  return (
    <div
      className={`fixed inset-0 z-50 bg-nav/50 ${closing ? 'animate-overlay-out' : 'animate-overlay-in'}`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`fixed inset-x-0 bottom-0 max-h-[90vh] overflow-y-auto rounded-t-2xl bg-white px-5 pt-3 pb-8 shadow-xl ${
          closing ? 'animate-sheet-out' : 'animate-sheet-in'
        }`}
      >
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line" aria-hidden="true" />
        <DialogHeader title={title} onClose={onClose} />
        {children}
      </div>
    </div>
  )
}
