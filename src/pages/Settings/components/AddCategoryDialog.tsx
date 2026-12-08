import { useState } from 'react'
import Button from '../../../components/ui/Button'
import Field, { inputClass } from '../../../components/ui/Field'
import { useCreateCategory } from '../../../api/queries'
import ResponsiveDialog from '../../../components/ui/ResponsiveDialog'

// Keeps only the first character the user typed (an emoji is one grapheme, but several code points).
function firstGrapheme(value: string): string {
  const { Segmenter } = Intl as unknown as {
    Segmenter: new (locale?: string, options?: { granularity: 'grapheme' }) => {
      segment: (text: string) => Iterable<{ segment: string }>
    }
  }
  const [first] = new Segmenter(undefined, { granularity: 'grapheme' }).segment(value.trim())
  return first?.segment ?? ''
}

interface Props {
  open: boolean
  onClose: () => void
}

// "Add a category" dialog: a name and an optional emoji (typed with the device emoji keyboard).
export default function AddCategoryDialog({ open, onClose }: Props) {
  const [name, setName] = useState('')
  const [emoji, setEmoji] = useState('')

  const { mutate, isPending, error, reset } = useCreateCategory()

  function close() {
    reset()
    setName('')
    setEmoji('')
    onClose()
  }

  return (
    <ResponsiveDialog open={open} title="Ajouter une catégorie" onClose={close}>
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          mutate({ name: name.trim(), emoji: emoji || undefined }, { onSuccess: close })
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
        <Field label="Emoji">
          <input
            className={`${inputClass} text-center text-2xl`}
            value={emoji}
            onChange={(event) => setEmoji(firstGrapheme(event.target.value))}
            placeholder="🙂"
            aria-describedby="emoji-hint"
          />
        </Field>
        <p id="emoji-hint" className="-mt-2 text-[13px] text-ink-soft">
          Touchez le champ puis choisissez un emoji sur votre clavier emoji.
        </p>
        {error && <p role="alert" className="text-[13px] text-err-ink">{error.message}</p>}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={close}>Annuler</Button>
          <Button type="submit" disabled={!name.trim() || isPending}>{isPending ? 'Ajout…' : 'Ajouter'}</Button>
        </div>
      </form>
    </ResponsiveDialog>
  )
}
