import Button from '../../components/ui/Button'
import PageHeader from '../../components/PageHeader'
import { useSetWorkflowActive, useWorkflows } from '../../api/queries'
import type { Workflow } from '../../types'
import NewWorkflowCard from './components/NewWorkflowCard'
import WorkflowCard from './components/WorkflowCard'

export default function Automatisations() {
  const { data: workflows = [], isLoading, error } = useWorkflows()
  const setActive = useSetWorkflowActive()

  const handleToggle = (workflow: Workflow) =>
    setActive.mutate({ id: workflow.id, active: !workflow.active })

  return (
    <>
      <PageHeader
        title="Automatisations"
        subtitle="Les workflows n8n qui agissent sur votre Google Sheet."
        actions={<Button>Nouvelle automatisation</Button>}
      />

      {error && <p role="alert" className="text-[13px] text-err-ink">{error.message}</p>}

      <section className="grid grid-cols-2 gap-4 max-md:grid-cols-1">
        {isLoading && <p className="text-ink-soft">Chargement…</p>}
        {workflows.map((wf) => (
          <WorkflowCard key={wf.id} workflow={wf} onToggle={() => handleToggle(wf)} />
        ))}
        <NewWorkflowCard />
      </section>
    </>
  )
}
