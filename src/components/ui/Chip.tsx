import type { ReactNode } from 'react'

type Tone = 'default' | 'warn' | 'error' | 'muted'

const TONES: Record<Tone, string> = {
  default: 'bg-[#dcfce7] text-brand',
  warn: 'bg-warn-bg text-warn-ink',
  error: 'bg-err-bg text-err-ink',
  muted: 'bg-mint text-ink-soft',
}

export default function Chip({ tone = 'default', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${TONES[tone]}`}>
      {children}
    </span>
  )
}
