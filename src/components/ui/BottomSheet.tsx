import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { useDismiss } from '../../hooks/useDismiss'
import { usePresence } from '../../hooks/usePresence'
import { DialogHeader, type DialogProps } from './dialog'

// Distance (px) past which releasing the sheet closes it; below it, the sheet snaps back.
const CLOSE_THRESHOLD_PX = 100

// Mobile dialog: a panel sliding up from the bottom of the screen, above the bottom navigation.
// The handle and header can be dragged down to dismiss it; the panel follows the pointer.
export default function BottomSheet({ open, title, onClose, children }: DialogProps) {
  useDismiss(open, onClose)
  const { mounted, closing } = usePresence(open, 200)

  const sheetRef = useRef<HTMLDivElement>(null)
  const dragStartY = useRef<number | null>(null)
  const [dragY, setDragY] = useState(0)
  const [dragging, setDragging] = useState(false)

  // Start every opening from the resting position.
  useEffect(() => {
    if (open) setDragY(0)
  }, [open])

  const onDragStart = (e: PointerEvent<HTMLDivElement>) => {
    dragStartY.current = e.clientY
    setDragging(true)
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const onDragMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragStartY.current === null) return
    setDragY(Math.max(0, e.clientY - dragStartY.current))
  }

  const onDragEnd = () => {
    if (dragStartY.current === null) return
    dragStartY.current = null
    setDragging(false)

    const height = sheetRef.current?.offsetHeight ?? 0
    if (dragY > Math.min(CLOSE_THRESHOLD_PX, height * 0.3)) {
      // The exit animation starts from the current position (see --sheet-offset).
      onClose()
    } else {
      setDragY(0)
    }
  }

  if (!mounted) return null

  const sheetStyle = {
    transform: `translateY(${dragY}px)`,
    transition: dragging ? 'none' : 'transform 200ms ease-out',
    '--sheet-offset': `${dragY}px`,
  } as CSSProperties

  return (
    <div
      className={`fixed inset-0 z-50 bg-nav/50 ${closing ? 'animate-overlay-out' : 'animate-overlay-in'}`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        style={sheetStyle}
        className={`fixed inset-x-0 bottom-0 max-h-[90vh] overflow-y-auto rounded-t-2xl bg-surface px-5 pt-3 pb-[max(2rem,env(safe-area-inset-bottom))] shadow-xl ${
          closing ? 'animate-sheet-out' : 'animate-sheet-in'
        }`}
      >
        <div
          className="touch-none select-none"
          onPointerDown={onDragStart}
          onPointerMove={onDragMove}
          onPointerUp={onDragEnd}
          onPointerCancel={onDragEnd}
        >
          <div className="mx-auto mb-3 h-1.5 w-10 cursor-grab rounded-full bg-line" aria-hidden="true" />
          <DialogHeader title={title} onClose={onClose} />
        </div>
        {children}
      </div>
    </div>
  )
}
