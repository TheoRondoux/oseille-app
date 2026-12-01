import Card from '../../../components/ui/Card'
import Chip from '../../../components/ui/Chip'
import Skeleton from '../../../components/ui/Skeleton'
import Switch from '../../../components/ui/Switch'
import type { Automation, AutomationStatus } from '../../../types'
import { formatDay } from '../../../utils/format'

const STATUS: Record<AutomationStatus, { label: string; tone: 'default' | 'error' }> = {
  success: { label: 'Dernière exécution réussie', tone: 'default' },
  error: { label: 'Dernière exécution en échec', tone: 'error' },
}

interface Props {
  automation: Automation
  onToggle: () => void
  disabled?: boolean
}

export default function AutomationCard({ automation, onToggle, disabled = false }: Props) {
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[17px] font-semibold">{automation.label}</h2>
          <p className="mt-1 text-[13px] text-ink-soft">{automation.description}</p>
        </div>
        <Switch
          checked={automation.enabled}
          onChange={onToggle}
          disabled={disabled}
          labelOn="Active"
          labelOff="Désactivée"
        />
      </div>

      <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-3.5 gap-y-1 text-sm">
        <dt className="text-ink-soft">Dernière modification</dt>
        <dd className="m-0">{formatDay(automation.updatedAt)}</dd>
        <dt className="text-ink-soft">Source</dt>
        <dd className="m-0">Workflow n8n · {automation.name}</dd>
      </dl>

      {automation.status && (
        <div>
          <Chip tone={STATUS[automation.status].tone}>{STATUS[automation.status].label}</Chip>
        </div>
      )}
    </Card>
  )
}

// Placeholder with the same layout as an automation card, shown while the automations load.
export function AutomationCardSkeleton() {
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
      </div>
      <Skeleton className="h-5 w-44 rounded-full" />
    </Card>
  )
}
