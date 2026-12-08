import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { IconFilter, IconFilterFilled } from '@tabler/icons-react'
import Checkbox from '../../../components/ui/Checkbox'

export interface CategoryFilter {
  options: { value: string; label: string }[]
  selected: string[] // empty = no filtering
  onChange: (selected: string[]) => void
}

const MENU_WIDTH = 256

// Filter button for the category column header, opening a menu of checkboxes.
// The menu is fixed-positioned in a portal: the table card scrolls, and would clip it.
export default function CategoryColumnFilter({ options, selected, onChange }: CategoryFilter) {
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState({ top: 0, left: 0 })
  const buttonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const active = selected.length > 0

  const toggleMenu = () => {
    if (!open && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect()
      const left = Math.max(8, Math.min(rect.left, window.innerWidth - MENU_WIDTH - 8))
      setPosition({ top: rect.bottom + 6, left })
    }
    setOpen((value) => !value)
  }

  useEffect(() => {
    if (!open) return
    const close = () => setOpen(false)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        close()
        buttonRef.current?.focus()
      }
    }
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node
      if (!menuRef.current?.contains(target) && !buttonRef.current?.contains(target)) close()
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    window.addEventListener('resize', close)
    // Capture phase catches any scroll; ignore the ones happening inside the menu itself.
    const onScroll = (e: Event) => {
      if (!menuRef.current?.contains(e.target as Node)) close()
    }
    window.addEventListener('scroll', onScroll, true)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('resize', close)
      window.removeEventListener('scroll', onScroll, true)
    }
  }, [open])

  const toggleValue = (value: string, checked: boolean) =>
    onChange(checked ? [...selected, value] : selected.filter((v) => v !== value))

  const Icon = active ? IconFilterFilled : IconFilter

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-label={active ? `Filtrer par catégorie (${selected.length} sélectionnée${selected.length > 1 ? 's' : ''})` : 'Filtrer par catégorie'}
        aria-haspopup="true"
        aria-expanded={open}
        onClick={toggleMenu}
        className={`rounded-md p-1 hover:bg-mint ${active ? 'text-brand' : 'text-ink-soft'}`}
      >
        <Icon size={16} aria-hidden="true" />
      </button>
      {open &&
        createPortal(
          <div
            ref={menuRef}
            role="group"
            aria-label="Catégories"
            style={{ top: position.top, left: position.left, width: MENU_WIDTH }}
            className="fixed z-50 max-h-80 overflow-y-auto rounded-xl border border-line bg-surface p-3 shadow-lg"
          >
            <div className="flex flex-col gap-2.5 font-normal text-ink">
              {options.map((option) => (
                <Checkbox
                  key={option.value}
                  checked={selected.includes(option.value)}
                  onChange={(checked) => toggleValue(option.value, checked)}
                >
                  {option.label}
                </Checkbox>
              ))}
            </div>
            {active && (
              <button
                type="button"
                className="mt-3 text-[13px] font-medium text-brand hover:underline"
                onClick={() => onChange([])}
              >
                Tout afficher
              </button>
            )}
          </div>,
          document.body,
        )}
    </>
  )
}
