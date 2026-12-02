// Setup page: base URL, authentication and endpoints of the user's API. Shown on first run (and as long as
// the saved config is incomplete), and from Settings › API to change it. Saving tests the read-only endpoints
// first, then stores the config in this browser and restarts the app on it.
import { IconArrowLeft } from '@tabler/icons-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  getServerApiConfig,
  hasErrors,
  matchesServerConfig,
  saveApiConfig,
  validateConfig,
  type ApiConfig,
  type AuthConfig,
  type EndpointConfig,
} from '../../api/apiConfig'
import { getEndpoint, type EndpointKey } from '../../api/endpoints'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import ConnectionSection from './components/ConnectionSection'
import EndpointDialog, { type EndpointDialogState } from './components/EndpointDialog'
import EndpointSection from './components/EndpointSection'
import { isTestable, useEndpointTests, type TestResult } from './useEndpointTests'

const STEPS = [
  { id: 'setup-api', label: 'API : URL et identifiants' },
  { id: 'setup-endpoints', label: 'Endpoints' },
  { id: 'setup-save', label: 'Test et enregistrement' },
]

interface Props {
  initial: ApiConfig
  editing?: boolean // opened from Settings: the app already works with a saved config
}

export default function Setup({ initial, editing = false }: Props) {
  const [config, setConfig] = useState<ApiConfig>(initial)
  const [showErrors, setShowErrors] = useState(false)
  const [saving, setSaving] = useState(false)
  const [dialog, setDialog] = useState<EndpointDialogState>(null)
  const tests = useEndpointTests()

  const errors = useMemo(() => validateConfig(config), [config])
  const invalid = hasErrors(errors)
  const currentStep = errors.baseUrl || errors.auth ? 0 : errors.endpoints ? 1 : 2

  // Any change to the URL or the credentials makes every test result stale.
  const setBaseUrl = (baseUrl: string) => {
    setConfig((c) => ({ ...c, baseUrl }))
    tests.reset()
  }
  const setAuth = (patch: Partial<AuthConfig>) => {
    setConfig((c) => ({ ...c, auth: { ...c.auth, ...patch } }))
    tests.reset()
  }
  const setEndpoint = (key: EndpointKey, endpoint: EndpointConfig | undefined) => {
    setConfig((c) => {
      const endpoints = { ...c.endpoints }
      if (endpoint) endpoints[key] = endpoint
      else delete endpoints[key]
      return { ...c, endpoints }
    })
    tests.reset(key)
  }
  const setPath = (key: EndpointKey, path: string) =>
    setEndpoint(key, { method: config.endpoints[key]?.method ?? getEndpoint(key).method, path })

  const confirmDialog = (key: EndpointKey, endpoint: EndpointConfig, result: TestResult | undefined) => {
    setEndpoint(key, endpoint)
    if (result) tests.set(key, result)
    setDialog(null)
  }

  const testAll = async () => {
    setShowErrors(true)
    if (errors.baseUrl || errors.auth) return
    // Endpoints with an invalid path are skipped: their row already shows why.
    const valid = Object.fromEntries(Object.entries(config.endpoints).filter(([key]) => !errors.endpoints?.[key as EndpointKey]))
    await tests.runAll({ ...config, endpoints: valid })
  }

  const save = async () => {
    setShowErrors(true)
    if (invalid) return
    setSaving(true)
    const results = await tests.runAll(config)
    if (Object.values(results).some((r) => r.status === 'error')) {
      setSaving(false)
      return
    }
    saveApiConfig({ ...config, baseUrl: config.baseUrl.trim() })
    // A full reload starts every provider and cache on the new API.
    window.location.replace('/')
  }

  const serverConfig = getServerApiConfig()
  const resetToServer = () => {
    if (!serverConfig) return
    setConfig(serverConfig)
    tests.reset()
  }

  const banner = getBanner(config, errors, showErrors, tests.results)

  return (
    <div className="mx-auto flex w-full max-w-[1200px] gap-8 px-10 py-10 max-md:flex-col max-md:gap-4 max-md:px-4 max-md:pt-5 max-md:pb-[calc(9.5rem+env(safe-area-inset-bottom))]">
      <aside className="flex w-60 shrink-0 flex-col gap-1.5 max-md:w-auto" aria-label="Étapes de configuration">
        <div className="mb-5 flex items-center gap-2.5 px-2 max-md:mb-1">
          <img src="/favicon.svg" alt="" className="size-8" />
          <span className="font-display text-2xl font-semibold">Oseille</span>
        </div>
        {editing && (
          <Link to="/settings" className="mb-3 flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-semibold text-brand hover:bg-mint">
            <IconArrowLeft size={18} aria-hidden="true" />
            Retour aux paramètres
          </Link>
        )}
        <ol className="flex flex-col gap-1.5 max-md:hidden">
          {STEPS.map((step, index) => {
            const active = index === currentStep
            return (
              <li key={step.id}>
                <button
                  type="button"
                  onClick={() => document.getElementById(step.id)?.scrollIntoView({ behavior: 'smooth' })}
                  aria-current={active ? 'step' : undefined}
                  className={`flex w-full cursor-pointer items-center gap-3 rounded-xl border p-2.5 text-left font-medium ${
                    active ? 'border-[#bbf7d0] bg-white text-ink' : 'border-transparent text-ink-soft'
                  }`}
                >
                  <span
                    className={`grid size-7 shrink-0 place-items-center rounded-full text-[13px] font-bold ${
                      active ? 'bg-brand text-white' : index < currentStep ? 'bg-[#dcfce7] text-brand' : 'bg-mint text-ink-soft'
                    }`}
                  >
                    {index + 1}
                  </span>
                  {step.label}
                </button>
              </li>
            )
          })}
        </ol>
        <div className="flex flex-col gap-2 md:hidden">
          <div className="text-xs text-ink-soft">
            Étape {currentStep + 1} sur {STEPS.length} · {STEPS[currentStep].label}
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-[#dcfce7]" aria-hidden="true">
            <div className="h-full bg-brand transition-[width]" style={{ width: `${((currentStep + 1) / STEPS.length) * 100}%` }} />
          </div>
        </div>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col gap-5">
        <header>
          <h1 className="font-display text-[32px] font-bold max-md:text-2xl">
            {editing ? "Configuration de l'API" : 'Configuration initiale'}
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            Renseignez l'URL de l'API, les identifiants et les endpoints. Ces réglages restent modifiables dans
            Paramètres.
          </p>
        </header>

        {serverConfig && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#dcfce7] px-3.5 py-3 text-sm">
            <span>
              {matchesServerConfig(config)
                ? 'Ce serveur fournit une configuration : vérifiez-la, testez-la puis enregistrez-la.'
                : 'Ce serveur fournit une configuration. Vous pouvez y revenir à tout moment.'}
            </span>
            {!matchesServerConfig(config) && (
              <Button variant="ghost" className="py-1.5 text-[13px]" onClick={resetToServer}>
                Reprendre la configuration du serveur
              </Button>
            )}
          </div>
        )}

        <ConnectionSection
          config={config}
          errors={errors}
          showErrors={showErrors}
          onBaseUrlChange={setBaseUrl}
          onAuthChange={setAuth}
        />

        <EndpointSection
          config={config}
          errors={errors}
          showErrors={showErrors}
          results={tests.results}
          onPathChange={setPath}
          onEdit={(key) => setDialog({ mode: 'edit', key })}
          onAdd={() => setDialog({ mode: 'add' })}
          onRemove={(key) => setEndpoint(key, undefined)}
        />

        {/* Desktop: step 3 is a card. Mobile: its buttons sit in a bar fixed at the bottom of the screen. */}
        <Card id="setup-save" className="flex scroll-mt-6 flex-col gap-4 md:p-6 max-md:hidden" aria-labelledby="setup-save-title">
          <h2 id="setup-save-title" className="font-display text-lg font-semibold">
            3. Test et enregistrement
          </h2>
          <Banner banner={banner} />
          <SaveActions onTest={testAll} onSave={save} saving={saving} />
        </Card>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-10 flex flex-col gap-2 border-t border-line bg-white px-4 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:hidden">
        <Banner banner={banner} />
        <SaveActions onTest={testAll} onSave={save} saving={saving} />
      </div>

      <EndpointDialog state={dialog} config={config} onClose={() => setDialog(null)} onConfirm={confirmDialog} />
    </div>
  )
}

function SaveActions({ onTest, onSave, saving }: { onTest: () => void; onSave: () => void; saving: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 max-md:flex-col max-md:items-stretch max-md:gap-2">
      <Button variant="ghost" onClick={onTest} disabled={saving}>
        Tester toute la configuration
      </Button>
      <Button onClick={onSave} disabled={saving}>
        {saving ? 'Test en cours…' : 'Enregistrer la configuration'}
      </Button>
    </div>
  )
}

type BannerInfo = { tone: 'warn' | 'error' | 'ok'; text: string } | null

function Banner({ banner }: { banner: BannerInfo }) {
  if (!banner) return null
  const tone = { warn: 'bg-warn-bg text-warn-ink', error: 'bg-err-bg text-err-ink', ok: 'bg-[#dcfce7] text-brand' }[banner.tone]
  return (
    <div role="status" className={`rounded-xl px-3.5 py-3 text-sm max-md:py-2 max-md:text-[13px] ${tone}`}>
      {banner.text}
    </div>
  )
}

function getBanner(
  config: ApiConfig,
  errors: ReturnType<typeof validateConfig>,
  showErrors: boolean,
  results: ReturnType<typeof useEndpointTests>['results'],
): BannerInfo {
  if (showErrors && hasErrors(errors)) return { tone: 'error', text: 'Complétez les champs signalés avant de tester ou d’enregistrer.' }

  const testable = (Object.keys(config.endpoints) as EndpointKey[]).filter(isTestable)
  const done = testable.filter((key) => results[key] && results[key]?.status !== 'pending')
  if (done.length === 0) return null
  const failed = testable.filter((key) => results[key]?.status === 'error')
  const ok = testable.filter((key) => results[key]?.status === 'ok')
  if (failed.length) {
    const names = failed.map((key) => `« ${getEndpoint(key).label} »`).join(', ')
    return {
      tone: 'warn',
      text: `${ok.length} endpoint${ok.length > 1 ? 's' : ''} sur ${testable.length} répond${ok.length > 1 ? 'ent' : ''}. Corrigez ${names} avant d'enregistrer.`,
    }
  }
  if (ok.length === testable.length) return { tone: 'ok', text: 'Tous les endpoints testés répondent.' }
  return null
}
