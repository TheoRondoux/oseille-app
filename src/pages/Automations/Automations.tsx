import PageHeader from '../../components/PageHeader'
import { useAutomations, useSetAutomationEnabled } from '../../api/queries'
import AutomationCard, { AutomationCardSkeleton } from './components/AutomationCard'

// Automations are managed in n8n: the app only lists them and switches them on or off.
export default function Automations() {
  const { data: automations = [], isLoading, error } = useAutomations()
  const setEnabled = useSetAutomationEnabled()

  const pendingId = setEnabled.isPending ? setEnabled.variables?.id : undefined
  const errorMessage = error?.message ?? setEnabled.error?.message

  return (
    <>
      <PageHeader title="Automatisations" subtitle="Les workflows n8n qui agissent sur votre Google Sheet." />

      {errorMessage && <p role="alert" className="text-[13px] text-err-ink">{errorMessage}</p>}

      <section className="grid grid-cols-2 gap-4 max-md:grid-cols-1">
        {isLoading && <AutomationCardSkeleton />}
        {isLoading && <AutomationCardSkeleton />}
        {automations.map((automation) => (
          <AutomationCard
            key={automation.id}
            automation={automation}
            disabled={pendingId === automation.id}
            onToggle={() => setEnabled.mutate({ id: automation.id, enabled: !automation.enabled })}
          />
        ))}
        {!isLoading && !error && automations.length === 0 && (
          <p className="text-sm text-ink-soft">Aucune automatisation pour le moment.</p>
        )}
      </section>
    </>
  )
}
