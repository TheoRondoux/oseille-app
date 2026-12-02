import { useEffect, useState } from 'react'
import { validateEndpoint, type ApiConfig, type EndpointConfig } from '../../../api/apiConfig'
import { ENDPOINTS, HTTP_METHODS, getEndpoint, type EndpointKey, type HttpMethod } from '../../../api/endpoints'
import Button from '../../../components/ui/Button'
import Field, { inputClass } from '../../../components/ui/Field'
import ResponsiveDialog from '../../../components/ui/ResponsiveDialog'
import ToggleGroup from '../../../components/ui/ToggleGroup'
import { isTestable, testEndpoint, type TestResult } from '../useEndpointTests'
import { FieldError, Hint } from './ConnectionSection'
import TestChip from './TestChip'

export type EndpointDialogState = { mode: 'add' } | { mode: 'edit'; key: EndpointKey } | null

interface Props {
  state: EndpointDialogState
  config: ApiConfig // the config being edited, used to test with the current URL and credentials
  onClose: () => void
  onConfirm: (key: EndpointKey, endpoint: EndpointConfig, result: TestResult | undefined) => void
}

const METHOD_OPTIONS = HTTP_METHODS.map((m) => ({ value: m, label: <span className="font-mono text-[13px]">{m}</span> }))

// "Ajouter un endpoint" / edit one: which action, method and path, with a test for read-only actions.
export default function EndpointDialog({ state, config, onClose, onConfirm }: Props) {
  const available = ENDPOINTS.filter((e) => !config.endpoints[e.key])
  const [key, setKey] = useState<EndpointKey | null>(null)
  const [method, setMethod] = useState<HttpMethod>('GET')
  const [path, setPath] = useState('')
  const [result, setResult] = useState<TestResult | undefined>()
  const [showError, setShowError] = useState(false)

  // Reset the form each time the dialog opens.
  useEffect(() => {
    if (!state) return
    const initialKey = state.mode === 'edit' ? state.key : available[0]?.key ?? null
    const current = initialKey ? config.endpoints[initialKey] : undefined
    const definition = initialKey ? getEndpoint(initialKey) : null
    setKey(initialKey)
    setMethod(current?.method ?? definition?.method ?? 'GET')
    setPath(current?.path ?? definition?.path ?? '')
    setResult(undefined)
    setShowError(false)
    // Only on open: later config changes must not wipe what the user is typing.
  }, [state])

  const chooseAction = (next: EndpointKey) => {
    const definition = getEndpoint(next)
    setKey(next)
    setMethod(definition.method)
    setPath(definition.path)
    setResult(undefined)
  }

  const definition = key ? getEndpoint(key) : null
  const endpoint: EndpointConfig = { method, path }
  const error = key ? validateEndpoint(key, endpoint) ?? (path.trim() ? undefined : 'Chemin obligatoire.') : undefined
  const testable = key ? isTestable(key) : false

  const runTest = async () => {
    if (!key || error) return setShowError(true)
    setResult({ status: 'pending' })
    setResult(await testEndpoint(key, { ...config, endpoints: { ...config.endpoints, [key]: endpoint } }))
  }

  const confirm = () => {
    if (!key || error) return setShowError(true)
    onConfirm(key, { method, path: path.trim() }, result?.status === 'pending' ? undefined : result)
  }

  const title = state?.mode === 'edit' ? 'Modifier un endpoint' : 'Ajouter un endpoint'

  return (
    <ResponsiveDialog open={state !== null} title={title} onClose={onClose}>
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault()
          confirm()
        }}
      >
        <p className="-mt-2 text-[13px] text-ink-soft">Le chemin est ajouté après l'URL de base de l'API.</p>

        {state?.mode === 'add' ? (
          <Field label="Action">
            <select className={inputClass} value={key ?? ''} onChange={(e) => chooseAction(e.target.value as EndpointKey)}>
              {available.map((e) => (
                <option key={e.key} value={e.key}>
                  {e.label}
                  {e.required ? '' : ' (optionnel)'}
                </option>
              ))}
            </select>
          </Field>
        ) : (
          <div className="text-[13px] font-medium">
            Action
            <div className="mt-1 text-[15px] font-semibold">{definition?.label}</div>
          </div>
        )}

        <div className="flex flex-col gap-1.5 text-[13px] font-medium">
          <span>Méthode</span>
          <ToggleGroup
            label="Méthode HTTP"
            options={METHOD_OPTIONS}
            value={method}
            onChange={(m) => {
              setMethod(m)
              setResult(undefined)
            }}
          />
        </div>

        <Field label="Chemin" required>
          <input
            className={`${inputClass} font-mono text-sm`}
            value={path}
            onChange={(e) => {
              setPath(e.target.value)
              setResult(undefined)
            }}
            spellCheck={false}
            aria-required
            aria-invalid={showError && Boolean(error)}
          />
          {showError && <FieldError>{error}</FieldError>}
          {definition && definition.params.length > 0 && (
            <Hint>{`Paramètres disponibles : ${definition.params.map((p) => `{${p.name}} = ${p.description}`).join(' ; ')}.`}</Hint>
          )}
        </Field>

        <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-line px-3.5 py-3">
          <div>
            <div className="text-sm font-semibold">Test de l'endpoint</div>
            <div className="text-[13px] text-ink-soft">
              {testable
                ? 'Envoie une requête de lecture sur le compte principal.'
                : "Cet endpoint écrit dans vos données : il n'est pas testé."}
            </div>
            {result?.status === 'error' && <div className="mt-1 text-xs text-err-ink">{result.message}</div>}
          </div>
          {testable && (
            <div className="flex items-center gap-2.5">
              {result && <TestChip result={result} testable />}
              <Button variant="ghost" onClick={runTest} disabled={result?.status === 'pending'}>
                Tester
              </Button>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2.5 max-md:flex-col-reverse">
          <Button variant="ghost" onClick={onClose}>
            Annuler
          </Button>
          <Button type="submit" disabled={!key}>
            {state?.mode === 'edit' ? 'Enregistrer' : "Ajouter l'endpoint"}
          </Button>
        </div>
      </form>
    </ResponsiveDialog>
  )
}
