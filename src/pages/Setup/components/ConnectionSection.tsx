import type { ReactNode } from 'react'
import type { ServerAuth } from '../../../api/apiConfig'
import Card from '../../../components/ui/Card'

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
  baseUrl: string | null
  auth: ServerAuth
}

// Step 1: where the API lives and how the server authenticates to it. Shown, not edited: both only live in the
// server's environment (.env), so the credentials can only be sent to the API the server was started with.
export default function ConnectionSection({ baseUrl, auth }: Props) {
  return (
    <Card id="setup-api" className="flex scroll-mt-6 flex-col gap-4 md:p-6" aria-labelledby="setup-api-title">
      <h2 id="setup-api-title" className="font-display text-lg font-semibold">
        1. API : URL et authentification
      </h2>

      <ServerValue label="URL de base">
        {baseUrl ? (
          <code className="block font-mono text-[13px] break-all">{baseUrl}</code>
        ) : (
          <b className="font-semibold text-err-ink">Non définie</b>
        )}
        <p className="mt-1 text-[13px] text-ink-soft">
          {baseUrl
            ? 'Définie par OSEILLE_API_BASE_URL dans le .env du serveur. Les chemins des endpoints sont ajoutés après.'
            : 'Renseignez OSEILLE_API_BASE_URL (par exemple https://api.votre-domaine.fr/oseille) dans le .env du serveur, puis redémarrez-le.'}
        </p>
      </ServerValue>

      <ServerValue label="Authentification">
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
      </ServerValue>
    </Card>
  )
}

// A value read from the server's environment, shown read-only.
function ServerValue({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5 text-[13px] font-medium text-ink">
      <span>{label}</span>
      <div className="rounded-xl bg-mint px-3.5 py-3 text-sm font-normal">{children}</div>
    </div>
  )
}
