// "Lister les automatisations" and "Activer une automatisation" (default GET and PATCH /automatisations):
// the backend's automations, which can only be read and switched on or off.
import type { Automation, AutomationStatus } from '../../types'
import type { ApiConfig } from '../apiConfig'
import { request } from './client'

// One row of GET /automatisations, as the n8n workflow returns it.
interface AutomationLine {
  id: number
  name: string
  label: string
  description: string
  enabled: boolean
  execution_status?: 'SUCCESS' | 'ERROR' | null
  createdAt: string
  updatedAt: string
}

const STATUS: Record<string, AutomationStatus> = { SUCCESS: 'success', ERROR: 'error' }

function toAutomation({ execution_status, ...line }: AutomationLine): Automation {
  return { ...line, status: (execution_status && STATUS[execution_status]) || null }
}

// n8n returns a bare object when there is a single row and an array otherwise: accept both.
type AutomationsResponse = AutomationLine | AutomationLine[] | { automatisations: AutomationLine[] }

function toLines(data: AutomationsResponse | null): AutomationLine[] {
  if (!data) return []
  if (Array.isArray(data)) return data
  if ('automatisations' in data) return data.automatisations
  return [data]
}

export async function fetchAutomations(config?: ApiConfig): Promise<Automation[]> {
  return toLines(await request<AutomationsResponse | null>('listAutomations', {}, config)).map(toAutomation)
}

export async function postAutomationEnabled(id: number, enabled: boolean): Promise<void> {
  await request<unknown>('toggleAutomation', { params: { id }, body: { automId: id, enabled } })
}
