import { IconPencil, IconTrash } from '@tabler/icons-react'
import type { ApiConfig, ConfigErrors } from '../../../api/apiConfig'
import { ENDPOINTS, type EndpointKey } from '../../../api/endpoints'
import Button from '../../../components/ui/Button'
import Card from '../../../components/ui/Card'
import { inputClass } from '../../../components/ui/Field'
import { isTestable, type TestResults } from '../useEndpointTests'
import { FieldError } from './ConnectionSection'
import MethodBadge from './MethodBadge'
import TestChip from './TestChip'

interface Props {
  config: ApiConfig
  errors: ConfigErrors
  showErrors: boolean
  results: TestResults
  onPathChange: (key: EndpointKey, path: string) => void
  onEdit: (key: EndpointKey) => void
  onAdd: () => void
  onRemove: (key: EndpointKey) => void
}

// Step 2: one row per action of the app. Required ones are always listed; optional ones once added.
// Desktop: a table-like grid. Mobile: each row stacks its path under the name, as in the mockups.
export default function EndpointSection({ config, errors, showErrors, results, onPathChange, onEdit, onAdd, onRemove }: Props) {
  const rows = ENDPOINTS.filter((e) => e.required || config.endpoints[e.key])
  const canAdd = ENDPOINTS.some((e) => !config.endpoints[e.key])

  return (
    <Card id="setup-endpoints" className="flex scroll-mt-6 flex-col gap-4 md:p-6" aria-labelledby="setup-endpoints-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="setup-endpoints-title" className="font-display text-lg font-semibold">
            2. Endpoints
          </h2>
          <p className="mt-1 text-xs text-ink-soft">
            Chemins relatifs à l'URL de base. Ceux qui lisent sont testés ; ceux qui écrivent ne le sont pas, pour ne
            pas modifier vos données.
          </p>
        </div>
        <Button variant="ghost" onClick={onAdd} disabled={!canAdd} className="max-md:w-full">
          Ajouter un endpoint
        </Button>
      </div>

      <div role="table" aria-label="Endpoints" className="flex flex-col text-sm">
        <div role="rowgroup" className="max-md:hidden">
          <div role="row" className="grid grid-cols-[minmax(0,1.1fr)_4.5rem_minmax(0,1.6fr)_10rem] gap-3 border-b border-line px-2 pb-2 text-xs font-semibold text-ink-soft">
            <span role="columnheader">Action</span>
            <span role="columnheader">Méthode</span>
            <span role="columnheader">Chemin</span>
            <span role="columnheader">Statut</span>
          </div>
        </div>
        <div role="rowgroup">
          {rows.map((definition) => {
            const endpoint = config.endpoints[definition.key]
            const result = results[definition.key]
            const error = showErrors ? errors.endpoints?.[definition.key] : undefined
            const testError = result?.status === 'error' ? result.message : undefined
            return (
              <div
                role="row"
                key={definition.key}
                className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1.5 border-b border-mint py-2.5 md:grid-cols-[minmax(0,1.1fr)_4.5rem_minmax(0,1.6fr)_10rem] md:gap-x-3 md:px-2"
              >
                <span role="cell" className="order-2 min-w-0 font-medium break-words md:order-1">
                  {definition.label}
                  {!definition.required && <span className="block text-xs font-normal text-ink-soft">optionnel</span>}
                </span>
                <span role="cell" className="order-1 md:order-2">
                  <MethodBadge method={endpoint?.method ?? definition.method} />
                </span>
                <span role="cell" className="order-4 col-span-3 flex flex-col gap-1 md:order-3 md:col-span-1">
                  <input
                    className={`${inputClass} py-2 font-mono text-[13px]`}
                    value={endpoint?.path ?? ''}
                    onChange={(e) => onPathChange(definition.key, e.target.value)}
                    aria-label={`Chemin : ${definition.label}`}
                    aria-invalid={Boolean(error)}
                    spellCheck={false}
                  />
                  <FieldError>{error}</FieldError>
                  {testError && <span className="text-xs text-err-ink">{testError}</span>}
                </span>
                <span role="cell" className="order-3 flex items-center justify-end gap-1 md:order-4 md:justify-between">
                  <TestChip result={result} testable={isTestable(definition.key)} />
                  <span className="flex">
                    <button
                      type="button"
                      onClick={() => onEdit(definition.key)}
                      aria-label={`Modifier : ${definition.label}`}
                      className="cursor-pointer rounded-lg p-1.5 text-ink-soft hover:bg-mint"
                    >
                      <IconPencil size={18} aria-hidden="true" />
                    </button>
                    {!definition.required && (
                      <button
                        type="button"
                        onClick={() => onRemove(definition.key)}
                        aria-label={`Retirer : ${definition.label}`}
                        className="cursor-pointer rounded-lg p-1.5 text-ink-soft hover:bg-mint"
                      >
                        <IconTrash size={18} aria-hidden="true" />
                      </button>
                    )}
                  </span>
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </Card>
  )
}
