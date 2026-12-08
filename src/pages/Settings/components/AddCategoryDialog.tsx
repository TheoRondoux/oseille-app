import { useState } from 'react'
import Button from '../../../components/ui/Button'
import Field, { inputClass } from '../../../components/ui/Field'
import ResponsiveDialog from '../../../components/ui/ResponsiveDialog'

const EMOJIS = [
  '🛒', '🍽️', '☕', '🚗', '🚆', '⛽', '🏠', '💡', '📱', '🎬', '🎮', '👕',
  '💊', '🏥', '🎁', '✈️', '🏖️', '📚', '🐶', '💼', '💰', '🔎', '🏋️', '🧾',
]

interface Props {
  open: boolean
  onClose: () => void
}

// "Add a category" dialog: a name and an emoji. Not wired to the API yet (no endpoint exists for it).
export default function AddCategoryDialog({ open, onClose }: Props) {
  const [name, setName] = useState('')
  const [emoji, setEmoji] = useState(EMOJIS[0])

  function close() {
    setName('')
    setEmoji(EMOJIS[0])
    onClose()
  }

  return (
    <ResponsiveDialog open={open} title="Ajouter une catégorie" onClose={close}>
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          close()
        }}
      >
        <Field label="Nom" required>
          <input
            className={inputClass}
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-required="true"
            required
            autoFocus
          />
        </Field>
        <div className="flex flex-col gap-1.5">
          <span className="text-[13px] font-medium text-ink">Emoji</span>
          <div role="radiogroup" aria-label="Emoji" className="grid grid-cols-6 gap-2 sm:grid-cols-8">
            {EMOJIS.map((item) => (
              <button
                key={item}
                type="button"
                role="radio"
                aria-checked={emoji === item}
                onClick={() => setEmoji(item)}
                className={`cursor-pointer rounded-[10px] border py-2 text-xl ${
                  emoji === item ? 'border-brand bg-mint' : 'border-line bg-white hover:bg-mint/50'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={close}>Annuler</Button>
          <Button type="submit" disabled={!name.trim()}>Ajouter</Button>
        </div>
      </form>
    </ResponsiveDialog>
  )
}
