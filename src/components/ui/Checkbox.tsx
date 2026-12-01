import type { ReactNode } from 'react'

interface Props {
  checked: boolean
  onChange: (checked: boolean) => void
  children?: ReactNode
  'aria-label'?: string
}

export default function Checkbox({ checked, onChange, children, ...rest }: Props) {
  return (
    <label className="flex items-center gap-2.5 text-sm">
      <input
        type="checkbox"
        className="size-[18px] accent-brand"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        {...rest}
      />
      {children}
    </label>
  )
}
