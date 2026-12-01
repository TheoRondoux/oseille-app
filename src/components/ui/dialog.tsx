import { IconX } from '@tabler/icons-react'
import type { ReactNode } from 'react'

// Props shared by the desktop modal and the mobile bottom sheet.
export interface DialogProps {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
}

export function DialogHeader({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      <button
        type="button"
        onClick={onClose}
        aria-label="Fermer"
        className="cursor-pointer rounded-lg px-2 py-1 text-ink-soft hover:bg-mint"
      >
        <IconX size={20} aria-hidden="true" />
      </button>
    </div>
  )
}
