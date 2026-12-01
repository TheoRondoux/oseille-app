import Button from '../../../components/ui/Button'

// Dashed placeholder card shown at the end of the grid to add a workflow.
export default function NewWorkflowCard() {
  return (
    <div className="flex min-h-45 flex-col items-center justify-center gap-2.5 rounded-2xl border-2 border-dashed border-[#86efac] p-6 text-ink-soft">
      <div className="font-semibold text-ink">Ajouter une automatisation</div>
      <div className="text-center text-sm">Déclencheur, action et fréquence, à partir d'un modèle.</div>
      <Button variant="ghost">Choisir un modèle</Button>
    </div>
  )
}
