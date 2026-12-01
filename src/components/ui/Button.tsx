import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'ghost' | 'danger'

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-origin-border bg-[linear-gradient(135deg,#15803D_0%,#15803D_45%,#A3E635_100%)] text-white border-transparent',
  ghost: 'bg-white text-ink border-line',
  danger: 'bg-white text-err-ink border-[#d9a891]',
}

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
}

export default function Button({ variant = 'primary', className = '', type = 'button', ...props }: Props) {
  return (
    <button
      type={type}
      className={`cursor-pointer rounded-[10px] border px-4 py-2.5 font-semibold transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  )
}
