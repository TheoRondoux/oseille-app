import { useState, type InputHTMLAttributes } from 'react'
import Button from '../../../components/ui/Button'
import { inputClass } from '../../../components/ui/Field'

// Password-like field with a show / hide button.
export default function SecretInput(props: Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'className'>) {
  const [visible, setVisible] = useState(false)
  return (
    <span className="flex items-center gap-2">
      <input
        {...props}
        type={visible ? 'text' : 'password'}
        autoComplete="off"
        spellCheck={false}
        className={`${inputClass} min-w-0 flex-1`}
      />
      <Button variant="ghost" className="shrink-0" onClick={() => setVisible((v) => !v)} aria-pressed={visible}>
        {visible ? 'Masquer' : 'Afficher'}
      </Button>
    </span>
  )
}
