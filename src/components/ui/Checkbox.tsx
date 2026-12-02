import type { ReactNode } from 'react'

interface Props {
  checked: boolean
  onChange: (checked: boolean) => void
  children?: ReactNode
  disabled?: boolean
  'aria-label'?: string
}

export default function Checkbox({ checked, onChange, children, disabled = false, ...rest }: Props) {
  return (
    <label className={`flex items-center gap-2.5 text-sm ${disabled ? 'cursor-wait' : ''}`}>
      <input
        type="checkbox"
        className="size-[18px] accent-brand disabled:cursor-wait disabled:opacity-50"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        {...rest}
      />
      {children}
    </label>
  )
}
