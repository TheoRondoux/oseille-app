import type { ApiConfig, ConfigErrors, ServerAuth } from '../../../api/apiConfig'
import Card from '../../../components/ui/Card'
import Field, { inputClass } from '../../../components/ui/Field'

export function Hint({ children }: { children: string }) {
  return <span className="text-xs font-normal text-ink-soft">{children}</span>
}

export function FieldError({ children }: { children?: string }) {
  return children ? <span className="text-xs font-normal text-err-ink">{children}</span> : null
}

const AUTH_LABEL: Record<ServerAuth['type'], string> = {
  basic: 'Basic (identifiant et mot de passe)',
  apiKey: "Clé d'API",
  none: 'Aucune',
}

interface Props {
  config: ApiConfig
  auth: ServerAuth
  errors: ConfigErrors
  showErrors: boolean
  onBaseUrlChange: (baseUrl: string) => void
}

// Step 1: where the API lives. The authentication is shown, not edited: the credentials only live in the
// server's environment (.env), never in the browser nor in the saved config.
export default function ConnectionSection({ config, auth, errors, showErrors, onBaseUrlChange }: Props) {
  return (
    <Card id="setup-api" className="flex scroll-mt-6 flex-col gap-4 md:p-6" aria-labelledby="setup-api-title">
      <h2 id="setup-api-title" className="font-display text-lg font-semibold">
        1. API : URL et authentification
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
        <Hint>Racine de l'API : les chemins des endpoints sont ajoutés après. Le serveur Oseille l'appelle pour vous.</Hint>
      </Field>

      <div className="flex flex-col gap-1.5 text-[13px] font-medium text-ink">
        <span>Authentification</span>
        <div className="rounded-xl bg-mint px-3.5 py-3 text-sm font-normal">
          <b className="font-semibold">{AUTH_LABEL[auth.type]}</b>
          {auth.type === 'apiKey' && auth.header && (
            <>
              {' · en-tête '}
              <code className="font-mono text-[13px]">{auth.header}</code>
            </>
          )}
          <p className="mt-1 text-[13px] text-ink-soft">
            {auth.type === 'none'
              ? "Aucun identifiant n'est envoyé. Si votre API en demande, renseignez OSEILLE_API_AUTH (Basic) ou OSEILLE_API_KEY dans le .env du serveur, puis redémarrez-le."
              : 'Les identifiants sont définis dans le .env du serveur et ajoutés par lui à chaque appel : ils ne passent jamais par le navigateur.'}
          </p>
        </div>
      </div>
    </Card>
  )
}
