import type { ApiConfig, AuthConfig, AuthType, ConfigErrors } from '../../../api/apiConfig'
import Card from '../../../components/ui/Card'
import Field, { inputClass } from '../../../components/ui/Field'
import ToggleGroup from '../../../components/ui/ToggleGroup'
import SecretInput from './SecretInput'

const AUTH_TYPES: { value: AuthType; label: string }[] = [
  { value: 'basic', label: 'Basic' },
  { value: 'apiKey', label: "Clé d'API" },
  { value: 'none', label: 'Aucune' },
]

export function Hint({ children }: { children: string }) {
  return <span className="text-xs font-normal text-ink-soft">{children}</span>
}

export function FieldError({ children }: { children?: string }) {
  return children ? <span className="text-xs font-normal text-err-ink">{children}</span> : null
}

interface Props {
  config: ApiConfig
  errors: ConfigErrors
  showErrors: boolean
  onBaseUrlChange: (baseUrl: string) => void
  onAuthChange: (patch: Partial<AuthConfig>) => void
}

// Step 1: where the API lives and how to authenticate.
export default function ConnectionSection({ config, errors, showErrors, onBaseUrlChange, onAuthChange }: Props) {
  const { auth } = config
  const authErrors = showErrors ? errors.auth ?? {} : {}

  return (
    <Card id="setup-api" className="flex scroll-mt-6 flex-col gap-4 md:p-6" aria-labelledby="setup-api-title">
      <h2 id="setup-api-title" className="font-display text-lg font-semibold">
        1. API : URL et identifiants
      </h2>

      <Field label="URL de base" required>
        <input
          type="url"
          inputMode="url"
          className={`${inputClass} font-mono text-sm`}
          value={config.baseUrl}
          onChange={(e) => onBaseUrlChange(e.target.value)}
          placeholder="https://api.votre-domaine.fr/oseille"
          aria-required
          aria-invalid={showErrors && Boolean(errors.baseUrl)}
          spellCheck={false}
        />
        {showErrors && <FieldError>{errors.baseUrl}</FieldError>}
        <Hint>
          Racine de l'API : les chemins des endpoints sont ajoutés après. Une URL qui commence par / passe par le proxy
          de ce serveur.
        </Hint>
      </Field>

      <div className="flex flex-col gap-1.5 text-[13px] font-medium text-ink">
        <span id="setup-auth-label">Authentification</span>
        <div>
          <ToggleGroup label="Type d'authentification" options={AUTH_TYPES} value={auth.type} onChange={(type) => onAuthChange({ type })} />
        </div>
      </div>

      {auth.type === 'basic' && (
        <div className="grid grid-cols-2 gap-3.5 max-md:grid-cols-1">
          <Field label="Identifiant" required>
            <input
              className={inputClass}
              value={auth.username}
              onChange={(e) => onAuthChange({ username: e.target.value })}
              autoComplete="off"
              aria-required
              aria-invalid={Boolean(authErrors.username)}
            />
            <FieldError>{authErrors.username}</FieldError>
          </Field>
          <Field label="Mot de passe" required>
            <SecretInput
              value={auth.password}
              onChange={(e) => onAuthChange({ password: e.target.value })}
              aria-required
              aria-invalid={Boolean(authErrors.password)}
            />
            <FieldError>{authErrors.password}</FieldError>
          </Field>
        </div>
      )}

      {auth.type === 'apiKey' && (
        <>
          <div className="grid grid-cols-2 gap-3.5 max-md:grid-cols-1">
            <Field label={auth.keyLocation === 'header' ? "Nom de l'en-tête" : 'Nom du paramètre'} required>
              <input
                className={`${inputClass} font-mono text-sm`}
                value={auth.keyName}
                onChange={(e) => onAuthChange({ keyName: e.target.value })}
                spellCheck={false}
                aria-required
                aria-invalid={Boolean(authErrors.keyName)}
              />
              <FieldError>{authErrors.keyName}</FieldError>
            </Field>
            <Field label="Emplacement de la clé">
              <select
                className={inputClass}
                value={auth.keyLocation}
                onChange={(e) => onAuthChange({ keyLocation: e.target.value === 'query' ? 'query' : 'header' })}
              >
                <option value="header">En-tête</option>
                <option value="query">Paramètre d'URL</option>
              </select>
            </Field>
          </div>
          <Field label="Clé d'API" required>
            <SecretInput
              value={auth.key}
              onChange={(e) => onAuthChange({ key: e.target.value })}
              aria-required
              aria-invalid={Boolean(authErrors.key)}
            />
            <FieldError>{authErrors.key}</FieldError>
          </Field>
        </>
      )}

      {auth.type === 'none' ? (
        <p className="rounded-xl bg-mint px-3.5 py-3 text-[13px] text-ink-soft">
          Aucun identifiant n'est envoyé. Choisissez-le si l'API est ouverte, ou si un proxy ajoute l'authentification
          côté serveur (c'est le cas de <code className="font-mono">/api</code> sur ce serveur).
        </p>
      ) : (
        <p className="rounded-xl bg-warn-bg px-3.5 py-3 text-[13px] text-warn-ink">
          Les identifiants sont enregistrés dans ce navigateur et envoyés directement à l'API, qui doit autoriser cette
          origine (CORS).
        </p>
      )}
    </Card>
  )
}
