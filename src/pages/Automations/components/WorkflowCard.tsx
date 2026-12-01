import Card from '../../../components/ui/Card'
import Chip from '../../../components/ui/Chip'
import Skeleton from '../../../components/ui/Skeleton'
import Switch from '../../../components/ui/Switch'
import type { Workflow, WorkflowStatus } from '../../../types'

const STATUS: Record<WorkflowStatus, { label: string; tone: 'default' | 'error' | 'muted' }> = {
  ok: { label: 'Fonctionne', tone: 'default' },
  error: { label: 'Échec', tone: 'error' },
  paused: { label: 'En pause', tone: 'muted' },
}

interface Props {
  workflow: Workflow
  onToggle: () => void
}

export default function WorkflowCard({ workflow, onToggle }: Props) {
  const status = STATUS[workflow.status]

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[17px] font-semibold">{workflow.name}</h2>
          <p className="mt-1 text-[13px] text-ink-soft">{workflow.description}</p>
        </div>
        <Switch checked={workflow.active} onChange={onToggle} labelOn="Active" labelOff="Désactivée" />
      </div>

      <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-3.5 gap-y-1 text-sm">
        <dt className="text-ink-soft">Déclencheur</dt>
        <dd className="m-0">{workflow.trigger}</dd>
        <dt className="text-ink-soft">Dernière exécution</dt>
        <dd className="m-0">{workflow.lastRun}</dd>
        <dt className="text-ink-soft">Source</dt>
        <dd className="m-0">Workflow n8n</dd>
      </dl>

      <div>
        <Chip tone={status.tone}>{status.label}</Chip>
      </div>
    </Card>
  )
}

// Placeholder with the same layout as a workflow card, shown while the workflows load.
export function WorkflowCardSkeleton() {
  return (
    <Card className="flex flex-col gap-3" aria-busy="true">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-5 w-44" />
          <Skeleton className="h-3.5 w-64 max-w-full" />
        </div>
        <Skeleton className="h-6 w-11 shrink-0 rounded-full" />
      </div>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-56 max-w-full" />
        <Skeleton className="h-4 w-48 max-w-full" />
        <Skeleton className="h-4 w-36 max-w-full" />
      </div>
      <Skeleton className="h-5 w-24 rounded-full" />
    </Card>
  )
}
