import type { ReactNode } from 'react'

interface Option<T extends string> {
  value: T
  label: ReactNode
}

interface Props<T extends string> {
  label: string // group aria-label
  options: Option<T>[]
  value: T | null // null = no option selected
  onChange: (value: T) => void
  variant?: 'segment' | 'pill'
}

export default function ToggleGroup<T extends string>({ label, options, value, onChange, variant = 'segment' }: Props<T>) {
  const isSegment = variant === 'segment'

  return (
    <div
      role="group"
      aria-label={label}
      className={isSegment ? 'inline-flex flex-wrap gap-1 rounded-xl bg-mint p-1' : 'flex flex-wrap gap-2'}
    >
      {options.map((option) => {
        const active = option.value === value
        const look = isSegment
          ? `rounded-lg px-3.5 py-2 font-semibold text-ink ${active ? 'bg-selected shadow-sm' : ''}`
          : `rounded-full border px-3 py-1.5 text-[13px] ${active ? 'border-ink bg-ink text-canvas' : 'border-line bg-surface text-ink'}`

        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`cursor-pointer ${look}`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
