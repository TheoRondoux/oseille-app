import { Link } from 'react-router-dom'
import { isDemoMode, toFile, type ApiConfig } from '../../../api/apiConfig'
import Button from '../../../components/ui/Button'
import { useServerState } from '../../../context/ServerStateContext'
import SettingsSection from './SettingsSection'

const AUTH_LABEL = { basic: 'auth Basic', apiKey: "clé d'API", none: 'sans authentification' } as const

// Downloads the config as a file, e.g. to set up another Oseille server ("J'ai déjà une configuration").
// It holds no credentials: they only live in the server's environment.
function exportConfig(config: ApiConfig) {
  const blob = new Blob([JSON.stringify(toFile(config), null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'oseille-config.json'
  link.click()
  URL.revokeObjectURL(url)
}

export default function ApiSection() {
  const { config, auth, baseUrl } = useServerState()

  if (isDemoMode()) {
    return (
      <SettingsSection title="API" description="Mode démo : l'app affiche des données fictives.">
        <p className="text-sm text-ink-soft">
          Pour connecter votre API, réinstallez l'app (ou effacez les données du site dans le navigateur), puis suivez la
          configuration initiale.
        </p>
      </SettingsSection>
    )
  }

  const endpointCount = Object.keys(config?.endpoints ?? {}).length

  return (
    <SettingsSection title="API" description="Endpoints enregistrés sur le serveur pour tous vos appareils. URL de base et authentification : .env du serveur.">
      {config && (
        <div className="text-sm text-ink-soft">
          <code className="block truncate font-mono text-[13px] text-ink" title={baseUrl ?? undefined}>
            {baseUrl ?? 'URL de base non définie'}
          </code>
          {endpointCount} endpoint{endpointCount > 1 ? 's' : ''} configuré{endpointCount > 1 ? 's' : ''} ·{' '}
          {AUTH_LABEL[auth.type]}
        </div>
      )}
      <div className="flex flex-wrap gap-2.5">
        <Link
          to="/setup"
          className="rounded-[10px] border border-line bg-surface px-4 py-2.5 font-semibold text-ink hover:opacity-90"
        >
          Modifier la configuration
        </Link>
        {config && (
          <Button variant="ghost" onClick={() => exportConfig(config)}>
            Exporter
          </Button>
        )}
      </div>
    </SettingsSection>
  )
}
