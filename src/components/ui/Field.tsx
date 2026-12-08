import type { ReactNode } from 'react'

// Shared class for every input so they all render the same.
export const inputClass =
  'w-full rounded-[10px] border border-line bg-surface px-3 py-2.5 text-[15px] text-ink outline-none focus:border-brand disabled:cursor-not-allowed disabled:bg-mint/40 disabled:text-ink-soft'

interface Props {
  label: ReactNode
  children: ReactNode
  required?: boolean // shows an asterisk; the input itself should carry aria-required
}

export default function Field({ label, children, required = false }: Props) {
  return (
    <label className="flex flex-col gap-1.5 text-[13px] font-medium text-ink">
      <span>
        {label}
        {required && (
          <span className="text-err-ink" aria-hidden>
            {' '}*
          </span>
        )}
      </span>
      {children}
    </label>
  )
}
