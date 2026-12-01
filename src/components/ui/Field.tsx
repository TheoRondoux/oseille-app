import type { ReactNode } from 'react'

// Classe commune à tous les champs de saisie, pour garder le même rendu partout.
export const inputClass =
  'w-full rounded-[10px] border border-line bg-white px-3 py-2.5 text-[15px] text-ink outline-none focus:border-brand'

interface Props {
  label: ReactNode
  children: ReactNode
}

export default function Field({ label, children }: Props) {
  return (
    <label className="flex flex-col gap-1.5 text-[13px] font-medium text-[#1f3324]">
      {label}
      {children}
    </label>
  )
}
