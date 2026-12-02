import { Link } from 'react-router-dom'
import { getServerApiConfig, isDemoMode, loadApiConfig, matchesServerConfig, toFile } from '../../../api/apiConfig'
import Button from '../../../components/ui/Button'
import SettingsSection from './SettingsSection'

// Downloads the config as a file, to set up another device from the welcome page ("J'ai déjà une configuration").
function exportConfig() {
  const config = loadApiConfig()
  if (!config) return
  const blob = new Blob([JSON.stringify(toFile(config), null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'oseille-config.json'
  link.click()
  URL.revokeObjectURL(url)
}

export default function ApiSection() {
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

  const config = loadApiConfig()
  const endpointCount = Object.keys(config?.endpoints ?? {}).length

  return (
    <SettingsSection title="API" description="URL de base, endpoints et identifiants (clé d'API ou Basic).">
      {config && (
        <div className="text-sm text-ink-soft">
          <code className="block truncate font-mono text-[13px] text-ink" title={config.baseUrl}>
            {config.baseUrl}
          </code>
          {endpointCount} endpoint{endpointCount > 1 ? 's' : ''} configuré{endpointCount > 1 ? 's' : ''}
          {getServerApiConfig() &&
            (matchesServerConfig(config) ? ' · configuration du serveur' : ' · modifiée sur cet appareil')}
        </div>
      )}
      <div className="flex flex-wrap gap-2.5">
        <Link
          to="/setup"
          className="rounded-[10px] border border-line bg-white px-4 py-2.5 font-semibold text-ink hover:opacity-90"
        >
          Modifier la configuration
        </Link>
        <Button variant="ghost" onClick={exportConfig}>
          Exporter
        </Button>
      </div>
      <p className="text-xs text-ink-soft">Le fichier exporté contient vos identifiants : gardez-le pour vous.</p>
    </SettingsSection>
  )
}
